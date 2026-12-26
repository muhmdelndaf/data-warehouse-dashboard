"""Export dashboard data straight out of the Gold layer (his SQL model)."""
import sqlite3, json, datetime
con = sqlite3.connect("/tmp/dw.db"); con.row_factory = sqlite3.Row
q = lambda s: [dict(r) for r in con.execute(s).fetchall()]

kpi = q("""SELECT SUM(sales_amount) total_sales, SUM(quantity) total_quantity,
   ROUND(AVG(CAST(price AS DECIMAL(18,2))),2) avg_price,
   COUNT(DISTINCT order_number) total_orders, COUNT(DISTINCT product_key) products_sold,
   COUNT(DISTINCT customer_key) purchasing_customers FROM gold_fact_sales""")[0]
kpi['total_customers'] = q("SELECT COUNT(*) c FROM gold_dim_customers")[0]['c']
kpi['total_products'] = q("SELECT COUNT(*) c FROM gold_dim_products")[0]['c']
kpi['avg_order_value'] = round(kpi['total_sales']/kpi['total_orders'], 2)
kpi['revenue_per_customer'] = round(kpi['total_sales']/kpi['purchasing_customers'], 2)

monthly = q("""SELECT CAST(strftime('%Y',order_date) AS INT) order_year,
  CAST(strftime('%m',order_date) AS INT) order_month,
  SUM(sales_amount) total_sales, COUNT(DISTINCT order_number) total_orders, SUM(quantity) total_quantity
  FROM gold_fact_sales WHERE order_date IS NOT NULL
  GROUP BY 1,2 ORDER BY 1,2""")
yearly = q("""SELECT CAST(strftime('%Y',order_date) AS INT) order_year, SUM(sales_amount) total_sales,
  COUNT(DISTINCT order_number) total_orders, COUNT(DISTINCT customer_key) purchasing_customers
  FROM gold_fact_sales WHERE order_date IS NOT NULL GROUP BY 1 ORDER BY 1""")
top_customers = q("""SELECT c.customer_key, c.customer_number, c.first_name||' '||c.last_name customer_name,
  c.country, SUM(f.sales_amount) total_sales, COUNT(DISTINCT f.order_number) total_orders
  FROM gold_fact_sales f JOIN gold_dim_customers c ON f.customer_key=c.customer_key
  GROUP BY 1,2,3,4 ORDER BY total_sales DESC LIMIT 20""")
countries = q("""SELECT COALESCE(country,'Unknown') country, COUNT(*) total_customers FROM gold_dim_customers
  GROUP BY 1 ORDER BY total_customers DESC""")
top_products = q("""SELECT p.product_key, p.product_number, p.product_name, COALESCE(p.category,'Uncategorised') category,
  COALESCE(p.subcategory,'Uncategorised') subcategory, SUM(f.sales_amount) total_sales, SUM(f.quantity) total_quantity
  FROM gold_fact_sales f JOIN gold_dim_products p ON f.product_key=p.product_key
  GROUP BY 1,2,3,4,5 ORDER BY total_sales DESC LIMIT 20""")
categories = q("""SELECT COALESCE(p.category,'Uncategorised') category, SUM(f.sales_amount) total_sales,
  SUM(f.quantity) total_quantity, COUNT(DISTINCT f.order_number) total_orders
  FROM gold_fact_sales f JOIN gold_dim_products p ON f.product_key=p.product_key
  GROUP BY 1 ORDER BY total_sales DESC""")
lines = q("""SELECT COALESCE(p.product_line,'N/a') product_line, SUM(f.sales_amount) total_sales,
  SUM(f.quantity) total_quantity FROM gold_fact_sales f JOIN gold_dim_products p ON f.product_key=p.product_key
  GROUP BY 1 ORDER BY total_sales DESC""")
gender = q("""SELECT COALESCE(c.gender,'n/a') gender, COUNT(DISTINCT c.customer_key) customers,
  COALESCE(SUM(f.sales_amount),0) total_sales FROM gold_dim_customers c
  LEFT JOIN gold_fact_sales f ON f.customer_key=c.customer_key GROUP BY 1 ORDER BY total_sales DESC""")
marital = q("""SELECT COALESCE(c.marital_status,'N/A') marital_status, COUNT(DISTINCT c.customer_key) customers,
  COALESCE(SUM(f.sales_amount),0) total_sales FROM gold_dim_customers c
  LEFT JOIN gold_fact_sales f ON f.customer_key=c.customer_key GROUP BY 1 ORDER BY customers DESC""")
new_customers = q("""SELECT CAST(strftime('%Y',create_date) AS INT) yr, COUNT(*) new_customers FROM gold_dim_customers
  WHERE create_date IS NOT NULL GROUP BY 1 ORDER BY 1""")
subcats = q("""SELECT COALESCE(p.category,'Uncategorised') category, COALESCE(p.subcategory,'Uncategorised') subcategory,
  SUM(f.sales_amount) total_sales FROM gold_fact_sales f JOIN gold_dim_products p ON f.product_key=p.product_key
  GROUP BY 1,2 ORDER BY total_sales DESC LIMIT 12""")
range_ = q("SELECT MIN(order_date) min_date, MAX(order_date) max_date FROM gold_fact_sales")[0]

out = {
  "meta": {
    "generated_at": datetime.datetime.now(datetime.timezone.utc).isoformat(timespec="seconds"),
    "source_repo": "muhmdelndaf/data-warehouse-sql-server",
    "order_date_range": range_,
    "row_counts": {"bronze_customers":18494,"bronze_products":397,"bronze_sales":60398,
                   "gold_customers":kpi['total_customers'],"gold_products":kpi['total_products'],
                   "gold_fact_sales":60398},
  },
  "kpi": kpi, "monthly": monthly, "yearly": yearly, "top_customers": top_customers,
  "countries": countries, "top_products": top_products, "categories": categories,
  "product_lines": lines, "gender": gender, "marital": marital, "new_customers": new_customers,
  "subcategories": subcats,
}
p = "app/src/data/dashboard.json"
json.dump(out, open(p,"w"), ensure_ascii=False, indent=1)
print("wrote", p, len(json.dumps(out)), "bytes")
print(json.dumps(kpi, indent=1))
print("yearly:", yearly)
print("countries top5:", countries[:5])
print("categories:", categories)
