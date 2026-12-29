# Northline Sales Dashboard

A portfolio demo of a B2B sales and operations analytics dashboard. It is the reporting view a small industrial distributor might run on top of an ERP such as SAP Business One: revenue, gross margin, customers, product contribution, and exportable SQL reports.

The company, customers, and transactions are fictional. The stack is real: Next.js App Router, TypeScript, Tailwind CSS, Recharts, and SQLite queried with readable SQL.

**Live demo:** https://nextjs-sales-dashboard-beige.vercel.app

No paid services or secrets are required to run or deploy this demo.

## Screenshots

### Overview

![Overview dashboard with KPI cards, revenue trend, top products, and sales by region](docs/screenshots/overview.png)

### Customers

![Sortable customer table with search and period filters](docs/screenshots/customers.png)

### Customer detail

![Customer detail with KPIs and order history](docs/screenshots/customer-detail.png)

### Products

![Product margin analysis by SKU and category](docs/screenshots/products.png)

### Reports

![SQL reports with CSV export](docs/screenshots/reports.png)

### Dark mode

![Overview dashboard in dark mode](docs/screenshots/overview-dark.png)

## What this demo proves

- App Router pages that read shareable filter state from the URL (`from`, `to`, `region`, `rep`)
- KPI cards with period-over-period change
- Charting for trend, region, and category margin
- Sortable, filterable customer and product tables
- Customer drill-down with order history
- Named SQL reports and CSV export
- An embedded SQLite database that seeds at build time and runs on Vercel with no external database

## Architecture

```mermaid
flowchart LR
  Browser["Browser"] --> Next["Next.js App Router"]
  Next --> RSC["Server Components"]
  RSC --> Queries["SQL query modules"]
  Queries --> SQLite["SQLite file\ndata/northline.db"]
  Next --> Charts["Client charts\nRecharts"]
  Next --> Export["GET /api/reports/export"]
  Export --> Queries
  Seed["scripts/seed.ts"] --> SQLite
```

Request flow:

1. `npm run build` seeds `data/northline.db` with a deterministic 18-month dataset.
2. Server Components parse URL filters and run parameterized SQL through `better-sqlite3`.
3. KPI, table, and chart payloads are rendered on the server. Recharts hydrates on the client.
4. The Reports page reuses the same query layer and streams CSV from a Route Handler.

The SQL for each report lives in `lib/queries/` so the reporting logic stays inspectable.

## Data model

```mermaid
erDiagram
  regions ||--o{ sales_reps : employs
  regions ||--o{ customers : locates
  sales_reps ||--o{ customers : owns
  sales_reps ||--o{ sales_orders : books
  customers ||--o{ sales_orders : places
  sales_orders ||--|{ sales_order_lines : contains
  products ||--o{ sales_order_lines : sold_as

  regions {
    int id PK
    string code
    string name
  }
  sales_reps {
    int id PK
    string name
    int region_id FK
  }
  customers {
    int id PK
    string code
    string name
    string industry
    int region_id FK
    int sales_rep_id FK
    string status
  }
  products {
    int id PK
    string sku
    string category
    float unit_cost
    float list_price
  }
  sales_orders {
    int id PK
    string order_number
    date order_date
    string status
  }
  sales_order_lines {
    int id PK
    int quantity
    float unit_price
    float unit_cost
    float discount_pct
  }
```

Coverage: 5 regions, 10 sales reps, 55 customers, 48 SKUs, and roughly two years of orders from January 2025 through December 2026. The default dashboard window is calendar year 2026, so period-over-period comparisons have a complete prior year. Cancelled orders are excluded from revenue and margin.

## Quick start

Requires Node.js 20.9 or later.

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The dev script seeds SQLite automatically if the database file is missing.

Useful commands:

```bash
npm run lint
npm run typecheck
npm test
npm run build
npm start
```

## Deploy to Vercel

1. Push this repository to GitHub.
2. In Vercel, choose **Add New Project** and import the repo.
3. Leave the framework preset on **Next.js**. The default install and build commands are enough: `npm run build` seeds the SQLite file, then compiles the app.
4. Do not add environment variables. The demo does not use secrets or external services.
5. Deploy. Vercel will serve the App Router pages and the CSV export route on the default Node.js runtime.

`better-sqlite3` is listed in Next.js `serverExternalPackages`, and `data/northline.db` is included in the serverless trace so the reporting queries can open the file read-only.

## Project layout

```
app/                  App Router pages, loading/error states, CSV route
components/           Shell, filters, tables, charts
lib/db/               Schema, seed, SQLite connection
lib/queries/          Readable SQL for each report
scripts/seed.ts       Deterministic dataset generator
tests/                Query and filter unit tests
docs/screenshots/     README screenshots
```

## About the author

**Rodrigo Hernandez**  
Redglare Consulting  
[https://redglareconsulting.com](https://redglareconsulting.com)  
LinkedIn: [https://www.linkedin.com/in/rodrigohz/](https://www.linkedin.com/in/rodrigohz/)

This demo is meant to show delivery of React/Next.js dashboards with SQL reporting for operations and finance stakeholders.

## License

MIT. See [LICENSE](LICENSE).
