-- Northline Industrial Supply — fictional ERP reporting schema
-- Inspired by a small distributor's SAP Business One sales documents.

PRAGMA foreign_keys = ON;

CREATE TABLE meta (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);

CREATE TABLE regions (
  id INTEGER PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL
);

CREATE TABLE sales_reps (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  region_id INTEGER NOT NULL REFERENCES regions (id),
  hired_on TEXT NOT NULL
);

CREATE TABLE customers (
  id INTEGER PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  industry TEXT NOT NULL,
  city TEXT NOT NULL,
  state TEXT NOT NULL,
  region_id INTEGER NOT NULL REFERENCES regions (id),
  sales_rep_id INTEGER NOT NULL REFERENCES sales_reps (id),
  credit_limit REAL NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('active', 'on_hold', 'inactive')),
  created_on TEXT NOT NULL
);

CREATE TABLE products (
  id INTEGER PRIMARY KEY,
  sku TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  uom TEXT NOT NULL,
  unit_cost REAL NOT NULL,
  list_price REAL NOT NULL
);

CREATE TABLE sales_orders (
  id INTEGER PRIMARY KEY,
  order_number TEXT NOT NULL UNIQUE,
  customer_id INTEGER NOT NULL REFERENCES customers (id),
  sales_rep_id INTEGER NOT NULL REFERENCES sales_reps (id),
  order_date TEXT NOT NULL,
  ship_date TEXT,
  status TEXT NOT NULL CHECK (status IN ('open', 'shipped', 'invoiced', 'cancelled'))
);

CREATE TABLE sales_order_lines (
  id INTEGER PRIMARY KEY,
  order_id INTEGER NOT NULL REFERENCES sales_orders (id),
  product_id INTEGER NOT NULL REFERENCES products (id),
  quantity INTEGER NOT NULL,
  unit_price REAL NOT NULL,
  unit_cost REAL NOT NULL,
  discount_pct REAL NOT NULL DEFAULT 0
);

CREATE INDEX idx_orders_date ON sales_orders (order_date);
CREATE INDEX idx_orders_customer ON sales_orders (customer_id);
CREATE INDEX idx_orders_rep ON sales_orders (sales_rep_id);
CREATE INDEX idx_orders_status ON sales_orders (status);
CREATE INDEX idx_lines_order ON sales_order_lines (order_id);
CREATE INDEX idx_lines_product ON sales_order_lines (product_id);
CREATE INDEX idx_customers_region ON customers (region_id);
CREATE INDEX idx_customers_rep ON customers (sales_rep_id);
