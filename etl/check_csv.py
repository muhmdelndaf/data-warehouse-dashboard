import csv
for p in ["source_crm/cust_info.csv","source_crm/prd_info.csv","source_crm/sales_details.csv","source_erp/CUST_AZ12.csv","source_erp/LOC_A101.csv","source_erp/PX_CAT_G1V2.csv"]:
    with open("/tmp/src/"+p, newline='', encoding='utf-8-sig') as f:
        r=list(csv.reader(f))
    print(p, "data rows:", len(r)-1, "cols:", len(r[0]))
