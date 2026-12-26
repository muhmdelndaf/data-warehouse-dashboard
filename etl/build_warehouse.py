"""Rebuild Mohamed's Medallion warehouse in SQLite from the six source extracts.

Faithful port of scripts/bronze, scripts/silver and scripts/gold from
muhmdelndaf/data-warehouse-sql-server (T-SQL -> SQLite), so the dashboard
numbers come from his own model logic. The raw CSVs are not in his repo
(.gitignore excludes datasets/**/*.csv); the extracts used here are the same
six files his docs/data_profile.md profiles, row for row.
"""
import csv, os, sqlite3, datetime

SRC = "/tmp/src"
DB = "/tmp/dw.db"

def load_csv(con, table, path, cols):
    with open(path, newline='', encoding='utf-8-sig') as f:
        rd = csv.DictReader(f)
        # headers differ in case between CRM and ERP extracts (CID vs cid)
        rd.fieldnames = [h.strip().lower() for h in rd.fieldnames]
        rows = [{(k or '').strip().lower(): v for k, v in r.items()} for r in rd]
    con.executemany(
        f"INSERT INTO bronze_{table} ({','.join(cols)}) VALUES ({','.join('?'*len(cols))})",
        [[r.get(c) for c in cols] for r in rows])
    return len(rows)

def main():
    if os.path.exists(DB): os.remove(DB)
    con = sqlite3.connect(DB)
    con.execute("PRAGMA journal_mode=OFF")
    cur = con.cursor()

    # ---------- BRONZE (raw landing, mirroring scripts/bronze DDL) ----------
    cur.executescript("""
    CREATE TABLE bronze_crm_cust_info(cst_id TEXT, cst_key TEXT, cst_firstname TEXT, cst_lastname TEXT,
        cst_marital_status TEXT, cst_gndr TEXT, cst_create_date TEXT);
    CREATE TABLE bronze_crm_prd_info(prd_id TEXT, prd_key TEXT, prd_nm TEXT, prd_cost TEXT, prd_line TEXT,
        prd_start_dt TEXT, prd_end_dt TEXT);
    CREATE TABLE bronze_crm_sales_details(sls_ord_num TEXT, sls_prd_key TEXT, sls_cust_id TEXT, sls_order_dt TEXT,
        sls_ship_dt TEXT, sls_due_dt TEXT, sls_sales TEXT, sls_quantity TEXT, sls_price TEXT);
    CREATE TABLE bronze_erp_cust_az12(cid TEXT, bdate TEXT, gen TEXT);
    CREATE TABLE bronze_erp_loc_a101(cid TEXT, cntry TEXT);
    CREATE TABLE bronze_erp_px_cat_g1v2(id TEXT, cat TEXT, subcat TEXT, maintenance TEXT);
    """)
    n = {}
    n['cust_info'] = load_csv(con,'crm_cust_info',f'{SRC}/source_crm/cust_info.csv',
        ['cst_id','cst_key','cst_firstname','cst_lastname','cst_marital_status','cst_gndr','cst_create_date'])
    n['prd_info'] = load_csv(con,'crm_prd_info',f'{SRC}/source_crm/prd_info.csv',
        ['prd_id','prd_key','prd_nm','prd_cost','prd_line','prd_start_dt','prd_end_dt'])
    n['sales_details'] = load_csv(con,'crm_sales_details',f'{SRC}/source_crm/sales_details.csv',
        ['sls_ord_num','sls_prd_key','sls_cust_id','sls_order_dt','sls_ship_dt','sls_due_dt','sls_sales','sls_quantity','sls_price'])
    n['cust_az12'] = load_csv(con,'erp_cust_az12',f'{SRC}/source_erp/CUST_AZ12.csv',['cid','bdate','gen'])
    n['loc_a101'] = load_csv(con,'erp_loc_a101',f'{SRC}/source_erp/LOC_A101.csv',['cid','cntry'])
    n['px_cat'] = load_csv(con,'erp_px_cat_g1v2',f'{SRC}/source_erp/PX_CAT_G1V2.csv',['id','cat','subcat','maintenance'])
    con.commit()

    # ---------- SILVER (scripts/silver/02_load_silver.sql) ----------
    cur.executescript("""
    CREATE TABLE silver_crm_cust_info(cst_id INT, cst_key TEXT, cst_firstname TEXT, cst_lastname TEXT,
        cst_marital_status TEXT, cst_gndr TEXT, cst_create_date TEXT);
    CREATE TABLE silver_crm_prd_info(prd_id INT, cat_id TEXT, prd_key TEXT, prd_nm TEXT, prd_cost INT,
        prd_line TEXT, prd_start_dt TEXT, prd_end_dt TEXT);
    CREATE TABLE silver_crm_sales_details(sls_ord_num TEXT, sls_prd_key TEXT, sls_cust_id INT, sls_order_dt TEXT,
        sls_ship_dt TEXT, sls_due_dt TEXT, sls_sales INT, sls_quantity INT, sls_price INT);
    CREATE TABLE silver_erp_cust_az12(cid TEXT, bdate TEXT, gen TEXT);
    CREATE TABLE silver_erp_loc_a101(cid TEXT, cntry TEXT);
    CREATE TABLE silver_erp_px_cat_g1v2(id TEXT, cat TEXT, subcat TEXT, maintenance TEXT);
    """)

    # crm_cust_info: dedupe latest row per cst_id, trim, standardise marital status and gender
    cur.execute("""
    INSERT INTO silver_crm_cust_info
    SELECT CAST(cst_id AS INT), cst_key, trim(cst_firstname), trim(cst_lastname),
      CASE WHEN upper(trim(cst_marital_status))='S' THEN 'Single'
           WHEN upper(trim(cst_marital_status))='M' THEN 'Married'
           ELSE 'N/A' END,
      CASE WHEN upper(trim(cst_gndr))='F' THEN 'Female'
           WHEN upper(trim(cst_gndr))='M' THEN 'Male'
           ELSE 'N/A' END,
      date(cst_create_date)
    FROM (SELECT *, row_number() OVER (PARTITION BY cst_id ORDER BY date(cst_create_date) DESC) AS flag_last
          FROM bronze_crm_cust_info
          WHERE cst_id IS NOT NULL AND trim(cst_id) <> '')
    WHERE flag_last = 1
    """)

    # crm_prd_info: split prd_key into category id + product number, derive history end date with LEAD
    cur.execute("""
    INSERT INTO silver_crm_prd_info
    SELECT prd_id, cat_id, prd_key, prd_nm, COALESCE(prd_cost,0), prd_line,
           date(prd_start_dt),
           date(lead_start, '-1 day')
    FROM (
      SELECT CAST(prd_id AS INT) AS prd_id,
             replace(substr(prd_key,1,5),'-','_') AS cat_id,
             substr(prd_key,7) AS prd_key,
             trim(prd_nm) AS prd_nm,
             CASE WHEN trim(prd_cost)='' THEN NULL ELSE CAST(CAST(prd_cost AS REAL) AS INT) END AS prd_cost,
             CASE upper(trim(prd_line)) WHEN 'R' THEN 'Road' WHEN 'M' THEN 'Mountain'
                  WHEN 'T' THEN 'Touring' WHEN 'S' THEN 'Other sales' ELSE 'N/a' END AS prd_line,
             prd_start_dt,
             lead(prd_start_dt) OVER (PARTITION BY prd_key ORDER BY prd_start_dt) AS lead_start
      FROM bronze_crm_prd_info
    )
    """)

    # crm_sales_details: validate dates, repair sales/price arithmetic
    cur.execute("""
    INSERT INTO silver_crm_sales_details
    SELECT sls_ord_num, sls_prd_key,
           CASE WHEN trim(sls_cust_id)='' THEN NULL ELSE CAST(sls_cust_id AS INT) END,
      CASE WHEN sls_order_dt IS NULL OR trim(sls_order_dt)='0' OR length(trim(sls_order_dt))<>8 THEN NULL
           ELSE date(substr(trim(sls_order_dt),1,4)||'-'||substr(trim(sls_order_dt),5,2)||'-'||substr(trim(sls_order_dt),7,2)) END,
      CASE WHEN sls_ship_dt IS NULL OR trim(sls_ship_dt)='0' OR length(trim(sls_ship_dt))<>8 THEN NULL
           ELSE date(substr(trim(sls_ship_dt),1,4)||'-'||substr(trim(sls_ship_dt),5,2)||'-'||substr(trim(sls_ship_dt),7,2)) END,
      CASE WHEN sls_due_dt IS NULL OR trim(sls_due_dt)='0' OR length(trim(sls_due_dt))<>8 THEN NULL
           ELSE date(substr(trim(sls_due_dt),1,4)||'-'||substr(trim(sls_due_dt),5,2)||'-'||substr(trim(sls_due_dt),7,2)) END,
      CASE WHEN sales IS NULL OR sales <= 0 OR sales <> qty * abs(price) THEN qty * abs(price) ELSE sales END,
      qty,
      CASE WHEN price IS NULL OR price <= 0 THEN sales / NULLIF(qty,0) ELSE price END
    FROM (
      SELECT sls_ord_num, sls_prd_key, sls_cust_id, sls_order_dt, sls_ship_dt, sls_due_dt,
             CAST(sls_sales AS INT) AS sales, CAST(sls_quantity AS INT) AS qty, CAST(sls_price AS INT) AS price
      FROM bronze_crm_sales_details
    )
    """)

    # erp_cust_az12: normalise CID, drop future birth dates, standardise gender
    cur.execute("""
    INSERT INTO silver_erp_cust_az12
    SELECT CASE WHEN lower(cid) LIKE 'nas%' THEN substr(cid,4) ELSE cid END,
           CASE WHEN date(bdate) > date('now') THEN NULL ELSE date(bdate) END,
           CASE WHEN upper(trim(gen)) IN ('M','MALE') THEN 'Male'
                WHEN upper(trim(gen)) IN ('F','FEMALE') THEN 'Female'
                ELSE 'n/a' END
    FROM bronze_erp_cust_az12
    """)

    # erp_loc_a101: strip dashes from CID, standardise country
    cur.execute("""
    INSERT INTO silver_erp_loc_a101
    SELECT replace(cid,'-',''),
           CASE WHEN trim(CNTRY)='DE' THEN 'Germany'
                WHEN trim(CNTRY) IN ('US','USA','United States') THEN 'United States'
                WHEN trim(CNTRY) IS NULL OR trim(CNTRY)='' THEN 'N/a'
                ELSE CNTRY END
    FROM bronze_erp_loc_a101
    """)

    cur.execute("""INSERT INTO silver_erp_px_cat_g1v2 SELECT id, cat, subcat, maintenance FROM bronze_erp_px_cat_g1v2""")
    con.commit()

    # ---------- GOLD (scripts/gold/*.sql) ----------
    cur.executescript("""
    DROP VIEW IF EXISTS gold_dim_customers;
    CREATE VIEW gold_dim_customers AS
    SELECT row_number() OVER (ORDER BY ci.cst_id) AS customer_key,
           ci.cst_id AS customer_id, ci.cst_key AS customer_number,
           ci.cst_firstname AS first_name, ci.cst_lastname AS last_name,
           cl.cntry AS country,
           CASE WHEN ci.cst_gndr <> 'n/a' COLLATE NOCASE THEN ci.cst_gndr
                ELSE COALESCE(ca.gen,'n/a') END AS gender,
           ca.bdate AS birth_date, ci.cst_marital_status AS marital_status,
           ci.cst_create_date AS create_date
    FROM silver_crm_cust_info ci
    LEFT JOIN silver_erp_cust_az12 ca ON ci.cst_key = ca.cid
    LEFT JOIN silver_erp_loc_a101 cl ON ci.cst_key = cl.cid;

    DROP VIEW IF EXISTS gold_dim_products;
    CREATE VIEW gold_dim_products AS
    SELECT row_number() OVER (ORDER BY pn.prd_start_dt, pn.prd_key) AS product_key,
           pn.prd_id AS product_id, pn.prd_key AS product_number, pn.prd_nm AS product_name,
           pn.cat_id AS category_id, pc.cat AS category, pc.subcat AS subcategory,
           pc.maintenance, pn.prd_cost AS cost, pn.prd_line AS product_line,
           pn.prd_start_dt AS start_date
    FROM silver_crm_prd_info pn
    LEFT JOIN silver_erp_px_cat_g1v2 pc ON pn.cat_id = pc.id
    WHERE pn.prd_end_dt IS NULL;

    DROP VIEW IF EXISTS gold_fact_sales;
    CREATE VIEW gold_fact_sales AS
    SELECT sd.sls_ord_num AS order_number, pr.product_key, cu.customer_key,
           sd.sls_order_dt AS order_date, sd.sls_ship_dt AS shipping_date, sd.sls_due_dt AS due_date,
           sd.sls_sales AS sales_amount, sd.sls_quantity AS quantity, sd.sls_price AS price
    FROM silver_crm_sales_details sd
    LEFT JOIN gold_dim_customers cu ON cu.customer_id = sd.sls_cust_id
    LEFT JOIN gold_dim_products pr ON sd.sls_prd_key = pr.product_number;
    """)
    con.commit()

    checks = {}
    for q,label in [
        ("SELECT COUNT(*) FROM bronze_crm_cust_info","bronze cust_info"),
        ("SELECT COUNT(*) FROM bronze_crm_sales_details","bronze sales"),
        ("SELECT COUNT(*) FROM silver_crm_cust_info","silver customers"),
        ("SELECT COUNT(*) FROM gold_dim_customers","gold dim_customers"),
        ("SELECT COUNT(*) FROM gold_dim_products","gold dim_products"),
        ("SELECT COUNT(*) FROM gold_fact_sales","gold fact_sales"),
        ("SELECT COUNT(*) FROM gold_fact_sales WHERE customer_key IS NULL","fact orphan customer"),
        ("SELECT COUNT(*) FROM gold_fact_sales WHERE product_key IS NULL","fact orphan product"),
        ("SELECT COUNT(*) FROM gold_fact_sales WHERE order_date IS NULL","fact null order_date"),
        ("SELECT MIN(order_date)||' .. '||MAX(order_date) FROM gold_fact_sales","order_date range"),
        ("SELECT SUM(sales_amount) FROM gold_fact_sales","total sales"),
    ]:
        checks[label] = cur.execute(q).fetchone()[0]
    print("SOURCE ROWS:", n)
    for k,v in checks.items(): print(f"  {k:26s} {v}")
    con.commit(); con.close()

if __name__ == "__main__":
    main()
