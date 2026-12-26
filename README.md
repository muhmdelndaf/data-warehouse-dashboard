# Data Warehouse Dashboard — glassy Gold-layer UI

A Next.js + TypeScript + Tailwind + Recharts dashboard over the **Gold layer** of
[`muhmdelndaf/data-warehouse-sql-server`](https://github.com/muhmdelndaf/data-warehouse-sql-server)
(Bronze → Silver → Gold, CRM × ERP).

- Client view (Arabic by default, RTL; English behind the toggle): https://muhmdelndaf.github.io/data-warehouse-dashboard/
- Technical view (keeps the provenance block and the data notes): https://muhmdelndaf.github.io/data-warehouse-dashboard/technical/

## Where the numbers come from

Every figure is computed by running **your** `scripts/silver/02_load_silver.sql` and
`scripts/gold/*.sql` logic over the six CRM/ERP source extracts, then exported to
`app/src/data/dashboard.json`. Nothing is mocked; empty queries render an empty state.

The raw CSVs are not in your warehouse repo (`datasets/**/*.csv` is gitignored), so
`etl/build_warehouse.py` loads the same six extracts (cust_info 18,494 · prd_info 397 ·
sales_details 60,398 · CUST_AZ12 18,484 · LOC_A101 18,484 · PX_CAT_G1V2 37 rows — the
counts in your `docs/data_profile.md`) into SQLite and replays the T-SQL as SQLite SQL.

Validation of the port against your own documented numbers:

| Check | Your repo | This build |
| --- | --- | --- |
| Gold customers | 18,484 | 18,484 |
| Gold products (current) | 295 | 295 |
| Gold fact rows | 60,398 | 60,398 |
| Orphan customer / product keys | 0 / 0 | 0 / 0 |

## Rebuild

```bash
python3 etl/build_warehouse.py      # CSV -> bronze -> silver -> gold (SQLite)
python3 etl/export_data.py          # gold -> app/src/data/dashboard.json
cd app && npm install
NEXT_PUBLIC_BASE_PATH=/data-warehouse-dashboard npm run build   # client build -> app/out
cp -r app/out/. docs/               # GitHub Pages serves /docs on main
NEXT_PUBLIC_VARIANT=technical NEXT_PUBLIC_BASE_PATH=/data-warehouse-dashboard/technical npm run build
cp -r app/out/. docs/technical/     # technical build -> /technical/
```

## Stack

Next.js 14 App Router (static export) · TypeScript · Tailwind CSS · Recharts · Inter + Cairo,
EN/AR with RTL (`?lang=ar`) · glassy dark surface `#0B0F14`, emerald `#10B981`, amber `#F59E0B`,
backdrop blur only on cards and nav, tabular numbers, mobile-first (bottom bar under 768px).
