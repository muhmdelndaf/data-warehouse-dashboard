"""Ship the Gold layer to the browser as a compact binary so the dashboard can
recompute everything client-side (static export on GitHub Pages).

Record, 10 bytes, little-endian:
    date u16 | customer u16 | product u8 | order u16 | sales u16 | qty u8
Every index points into the dictionaries in gold-dims.json.
"""
import sqlite3, json, struct, gzip, os, datetime

con = sqlite3.connect("/tmp/dw.db")
con.row_factory = sqlite3.Row
rows = con.execute("""
    SELECT order_date, order_number, customer_key, product_key, sales_amount, quantity
    FROM gold_fact_sales
    WHERE order_date IS NOT NULL AND customer_key IS NOT NULL AND product_key IS NOT NULL
    ORDER BY order_date, order_number, product_key
""").fetchall()

dates = sorted({r["order_date"] for r in rows})
date_ix = {d: i for i, d in enumerate(dates)}
orders = sorted({r["order_number"] for r in rows})
order_ix = {o: i for i, o in enumerate(orders)}

products = con.execute("""
    SELECT product_key, product_name, category, subcategory, product_line
    FROM gold_dim_products
    WHERE product_key IN (SELECT DISTINCT product_key FROM gold_fact_sales)
    ORDER BY product_key
""").fetchall()
prod_ix = {p["product_key"]: i for i, p in enumerate(products)}

customers = con.execute("""
    SELECT customer_key, first_name || ' ' || last_name AS name, country, gender, marital_status
    FROM gold_dim_customers ORDER BY customer_key
""").fetchall()
cust_ix = {c["customer_key"]: i for i, c in enumerate(customers)}


def code(v):
    return v if v not in (None, "") else "N/a"


countries = sorted({code(c["country"]) for c in customers})
cats = sorted({code(p["category"]) for p in products})
subs = sorted({code(p["subcategory"]) for p in products})
lines = sorted({code(p["product_line"]) for p in products})
cix = {v: i for i, v in enumerate(countries)}
kix = {v: i for i, v in enumerate(cats)}
six = {v: i for i, v in enumerate(subs)}
lix = {v: i for i, v in enumerate(lines)}

buf = bytearray()
pack = struct.Struct("<HHBHHB").pack
for r in rows:
    buf += pack(
        date_ix[r["order_date"]],
        cust_ix[r["customer_key"]],
        prod_ix[r["product_key"]],
        order_ix[r["order_number"]],
        int(r["sales_amount"]),
        int(r["quantity"]),
    )

dims = {
    "generated_at": datetime.datetime.now(datetime.timezone.utc).isoformat(timespec="seconds"),
    "rows": len(rows),
    "dates": dates,
    "dicts": {"countries": countries, "categories": cats, "subcategories": subs, "lines": lines},
    "customers": [[c["name"], cix[code(c["country"])], c["gender"] or "n/a", c["marital_status"] or "N/A"] for c in customers],
    "products": [[p["product_name"], kix[code(p["category"])], six[code(p["subcategory"])], lix[code(p["product_line"])]] for p in products],
    "orders": len(orders),
}

os.makedirs("app/public/data", exist_ok=True)
open("app/public/data/gold-dims.json", "w").write(json.dumps(dims, ensure_ascii=False, separators=(",", ":")))
open("app/public/data/gold.bin", "wb").write(bytes(buf))
with gzip.open("app/public/data/gold.bin.gz", "wb", compresslevel=9) as f:
    f.write(bytes(buf))

for f in ["gold-dims.json", "gold.bin", "gold.bin.gz"]:
    p = f"app/public/data/{f}"
    print(f"{f:16s} {os.path.getsize(p)/1024:8.1f} KB")
print("rows", len(rows), "dates", len(dates), "orders", len(orders),
      "products sold", len(products), "customers", len(customers))
print("countries", countries)
print("categories", cats)
print("lines", lines)
