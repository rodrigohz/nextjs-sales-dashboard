import fs from "node:fs";
import path from "node:path";
import Database from "better-sqlite3";
import { getDataDir, getDbPath, getSchemaPath } from "./paths";

const DATASET_START = "2025-01-01";
const DATASET_END = "2026-12-28";

type RegionSeed = { code: string; name: string };
type RepSeed = { name: string; email: string; regionCode: string; hiredOn: string };
type CustomerSeed = {
  name: string;
  industry: string;
  city: string;
  state: string;
  regionCode: string;
};
type ProductSeed = {
  sku: string;
  name: string;
  category: string;
  uom: string;
  unitCost: number;
  listPrice: number;
};

const REGIONS: RegionSeed[] = [
  { code: "NE", name: "Northeast" },
  { code: "SE", name: "Southeast" },
  { code: "MW", name: "Midwest" },
  { code: "SW", name: "Southwest" },
  { code: "WE", name: "West" },
];

const REPS: RepSeed[] = [
  { name: "Amelia Cho", email: "amelia.cho@northline.example", regionCode: "NE", hiredOn: "2019-03-11" },
  { name: "Marcus Hale", email: "marcus.hale@northline.example", regionCode: "NE", hiredOn: "2021-06-02" },
  { name: "Priya Raman", email: "priya.raman@northline.example", regionCode: "SE", hiredOn: "2018-09-17" },
  { name: "Diego Alvarez", email: "diego.alvarez@northline.example", regionCode: "SE", hiredOn: "2022-01-24" },
  { name: "Hannah Brooks", email: "hannah.brooks@northline.example", regionCode: "MW", hiredOn: "2017-11-08" },
  { name: "Owen Patel", email: "owen.patel@northline.example", regionCode: "MW", hiredOn: "2020-04-13" },
  { name: "Sofia Nguyen", email: "sofia.nguyen@northline.example", regionCode: "SW", hiredOn: "2019-08-19" },
  { name: "Caleb Morris", email: "caleb.morris@northline.example", regionCode: "SW", hiredOn: "2023-02-06" },
  { name: "Lila Grant", email: "lila.grant@northline.example", regionCode: "WE", hiredOn: "2016-05-30" },
  { name: "Jonah Ellis", email: "jonah.ellis@northline.example", regionCode: "WE", hiredOn: "2021-10-04" },
];

const CUSTOMERS: CustomerSeed[] = [
  { name: "Harborline Fabrication", industry: "Manufacturing", city: "Newark", state: "NJ", regionCode: "NE" },
  { name: "Keystone Plant Services", industry: "Facilities", city: "Allentown", state: "PA", regionCode: "NE" },
  { name: "Atlantic Cold Storage", industry: "Logistics", city: "Boston", state: "MA", regionCode: "NE" },
  { name: "Hudson Valley Mills", industry: "Manufacturing", city: "Poughkeepsie", state: "NY", regionCode: "NE" },
  { name: "Metro Municipal Works", industry: "Municipal", city: "Providence", state: "RI", regionCode: "NE" },
  { name: "Northstar Clinics Group", industry: "Healthcare", city: "Hartford", state: "CT", regionCode: "NE" },
  { name: "Empire Rigging Co.", industry: "Construction", city: "Buffalo", state: "NY", regionCode: "NE" },
  { name: "Bay State Packaging", industry: "Manufacturing", city: "Worcester", state: "MA", regionCode: "NE" },
  { name: "Piedmont Processors", industry: "Manufacturing", city: "Charlotte", state: "NC", regionCode: "SE" },
  { name: "Gulfstream Marine Supply", industry: "Logistics", city: "Savannah", state: "GA", regionCode: "SE" },
  { name: "Sunbelt Concrete", industry: "Construction", city: "Tampa", state: "FL", regionCode: "SE" },
  { name: "Carolina Care Network", industry: "Healthcare", city: "Raleigh", state: "NC", regionCode: "SE" },
  { name: "Delta Warehouse Partners", industry: "Logistics", city: "Memphis", state: "TN", regionCode: "SE" },
  { name: "Magnolia Facilities", industry: "Facilities", city: "Birmingham", state: "AL", regionCode: "SE" },
  { name: "Blue Ridge Energy", industry: "Energy", city: "Asheville", state: "NC", regionCode: "SE" },
  { name: "Palmetto Public Works", industry: "Municipal", city: "Columbia", state: "SC", regionCode: "SE" },
  { name: "Great Lakes Stampings", industry: "Manufacturing", city: "Cleveland", state: "OH", regionCode: "MW" },
  { name: "Heartland Grain Handling", industry: "Logistics", city: "Des Moines", state: "IA", regionCode: "MW" },
  { name: "Lakeshore Health Systems", industry: "Healthcare", city: "Milwaukee", state: "WI", regionCode: "MW" },
  { name: "Iron Range Maintenance", industry: "Energy", city: "Duluth", state: "MN", regionCode: "MW" },
  { name: "Windy City Builders", industry: "Construction", city: "Chicago", state: "IL", regionCode: "MW" },
  { name: "Prairie Municipal Fleet", industry: "Municipal", city: "Omaha", state: "NE", regionCode: "MW" },
  { name: "Motor City Assembly", industry: "Manufacturing", city: "Detroit", state: "MI", regionCode: "MW" },
  { name: "Ohio Valley Facilities", industry: "Facilities", city: "Cincinnati", state: "OH", regionCode: "MW" },
  { name: "Red Mesa Drilling", industry: "Energy", city: "Midland", state: "TX", regionCode: "SW" },
  { name: "Sonoran Cold Chain", industry: "Logistics", city: "Phoenix", state: "AZ", regionCode: "SW" },
  { name: "Lone Star Fabricators", industry: "Manufacturing", city: "Houston", state: "TX", regionCode: "SW" },
  { name: "Rio Grande Utilities", industry: "Municipal", city: "El Paso", state: "TX", regionCode: "SW" },
  { name: "Desert Peak Construction", industry: "Construction", city: "Albuquerque", state: "NM", regionCode: "SW" },
  { name: "Hill Country Clinics", industry: "Healthcare", city: "Austin", state: "TX", regionCode: "SW" },
  { name: "Permian Field Services", industry: "Energy", city: "Odessa", state: "TX", regionCode: "SW" },
  { name: "Canyon State Warehousing", industry: "Logistics", city: "Tucson", state: "AZ", regionCode: "SW" },
  { name: "Cascade Timber Products", industry: "Manufacturing", city: "Tacoma", state: "WA", regionCode: "WE" },
  { name: "Pacific Rim Logistics", industry: "Logistics", city: "Long Beach", state: "CA", regionCode: "WE" },
  { name: "Sierra Hydro Partners", industry: "Energy", city: "Sacramento", state: "CA", regionCode: "WE" },
  { name: "Bay Area Med Supply", industry: "Healthcare", city: "Oakland", state: "CA", regionCode: "WE" },
  { name: "Front Range Contractors", industry: "Construction", city: "Denver", state: "CO", regionCode: "WE" },
  { name: "Wasatch Facilities Group", industry: "Facilities", city: "Salt Lake City", state: "UT", regionCode: "WE" },
  { name: "Columbia Basin Growers", industry: "Manufacturing", city: "Kennewick", state: "WA", regionCode: "WE" },
  { name: "Golden Gate Public Works", industry: "Municipal", city: "San Francisco", state: "CA", regionCode: "WE" },
  { name: "Allegheny Tool & Die", industry: "Manufacturing", city: "Pittsburgh", state: "PA", regionCode: "NE" },
  { name: "Chesapeake Ship Repair", industry: "Logistics", city: "Baltimore", state: "MD", regionCode: "NE" },
  { name: "Tri-State HVAC Services", industry: "Facilities", city: "Philadelphia", state: "PA", regionCode: "NE" },
  { name: "Lowcountry Shipyard", industry: "Manufacturing", city: "Charleston", state: "SC", regionCode: "SE" },
  { name: "Everglades Cold Storage", industry: "Logistics", city: "Miami", state: "FL", regionCode: "SE" },
  { name: "Appalachian Aggregates", industry: "Construction", city: "Knoxville", state: "TN", regionCode: "SE" },
  { name: "Twin Cities Packaging", industry: "Manufacturing", city: "Minneapolis", state: "MN", regionCode: "MW" },
  { name: "Gateway Bridge Authority", industry: "Municipal", city: "St. Louis", state: "MO", regionCode: "MW" },
  { name: "Plains Wind Maintenance", industry: "Energy", city: "Wichita", state: "KS", regionCode: "MW" },
  { name: "Gulf Coast Refining Support", industry: "Energy", city: "Beaumont", state: "TX", regionCode: "SW" },
  { name: "Mesa Verde Health", industry: "Healthcare", city: "Santa Fe", state: "NM", regionCode: "SW" },
  { name: "Pecos Pipeline Services", industry: "Energy", city: "Lubbock", state: "TX", regionCode: "SW" },
  { name: "Puget Sound Assembly", industry: "Manufacturing", city: "Everett", state: "WA", regionCode: "WE" },
  { name: "Inland Empire Distribution", industry: "Logistics", city: "Ontario", state: "CA", regionCode: "WE" },
  { name: "High Desert Contractors", industry: "Construction", city: "Reno", state: "NV", regionCode: "WE" },
];

const PRODUCTS: ProductSeed[] = [
  { sku: "PPE-GLV-NIT-L", name: "Nitrile Gloves, Large (box of 100)", category: "Safety & PPE", uom: "BX", unitCost: 8.4, listPrice: 14.9 },
  { sku: "PPE-GLV-CUT-M", name: "Cut-Resistant Gloves, Medium", category: "Safety & PPE", uom: "PR", unitCost: 6.1, listPrice: 12.5 },
  { sku: "PPE-EYE-CLR", name: "Clear Safety Glasses, anti-fog", category: "Safety & PPE", uom: "EA", unitCost: 2.15, listPrice: 5.4 },
  { sku: "PPE-HAT-WHT", name: "Type I Hard Hat, white", category: "Safety & PPE", uom: "EA", unitCost: 9.8, listPrice: 18.75 },
  { sku: "PPE-VEST-HIV", name: "Hi-Vis Safety Vest, Class 2", category: "Safety & PPE", uom: "EA", unitCost: 7.2, listPrice: 15.6 },
  { sku: "PPE-EAR-PLG", name: "Foam Earplugs (box of 200)", category: "Safety & PPE", uom: "BX", unitCost: 11.3, listPrice: 19.8 },
  { sku: "PPE-RSP-N95", name: "N95 Respirator (box of 20)", category: "Safety & PPE", uom: "BX", unitCost: 14.6, listPrice: 26.4 },
  { sku: "FST-BLT-38-2", name: "Hex Bolt 3/8-16 x 2 in, Grade 5", category: "Fasteners", uom: "C", unitCost: 12.4, listPrice: 21.0 },
  { sku: "FST-NUT-38", name: "Hex Nut 3/8-16, zinc", category: "Fasteners", uom: "C", unitCost: 4.8, listPrice: 8.9 },
  { sku: "FST-WSH-38", name: "Flat Washer 3/8 in, zinc", category: "Fasteners", uom: "C", unitCost: 2.6, listPrice: 5.1 },
  { sku: "FST-ANC-12", name: "Wedge Anchor 1/2 x 4-1/2 in", category: "Fasteners", uom: "EA", unitCost: 1.35, listPrice: 2.85 },
  { sku: "FST-SCR-TEK", name: "Self-Drilling Screw #12 x 1 in", category: "Fasteners", uom: "C", unitCost: 6.9, listPrice: 12.2 },
  { sku: "FST-RVT-316", name: "Blind Rivet 3/16 in aluminum", category: "Fasteners", uom: "C", unitCost: 3.4, listPrice: 6.75 },
  { sku: "ELC-WIR-12TH", name: "THHN Wire 12 AWG, black, 500 ft", category: "Electrical", uom: "RL", unitCost: 68.0, listPrice: 104.0 },
  { sku: "ELC-CND-34", name: "EMT Conduit 3/4 in x 10 ft", category: "Electrical", uom: "EA", unitCost: 7.9, listPrice: 13.4 },
  { sku: "ELC-BRK-20A", name: "20A Single-Pole Breaker", category: "Electrical", uom: "EA", unitCost: 6.5, listPrice: 12.8 },
  { sku: "ELC-REC-20A", name: "20A Duplex Receptacle, commercial", category: "Electrical", uom: "EA", unitCost: 3.1, listPrice: 6.9 },
  { sku: "ELC-LED-4FT", name: "4 ft LED Shop Light, 40W", category: "Electrical", uom: "EA", unitCost: 18.4, listPrice: 34.5 },
  { sku: "ELC-TIE-8IN", name: "Cable Ties 8 in, black (pack of 100)", category: "Electrical", uom: "PK", unitCost: 2.2, listPrice: 4.8 },
  { sku: "PLB-PVC-2IN", name: "PVC Pipe 2 in Sch 40 x 10 ft", category: "Plumbing", uom: "EA", unitCost: 9.6, listPrice: 16.8 },
  { sku: "PLB-ELL-2IN", name: "PVC 90 Elbow 2 in", category: "Plumbing", uom: "EA", unitCost: 1.15, listPrice: 2.6 },
  { sku: "PLB-VLV-BALL", name: "Brass Ball Valve 1 in", category: "Plumbing", uom: "EA", unitCost: 11.8, listPrice: 22.4 },
  { sku: "PLB-FIT-COMP", name: "Compression Coupling 3/4 in", category: "Plumbing", uom: "EA", unitCost: 4.4, listPrice: 8.7 },
  { sku: "PLB-TAPE-THR", name: "Thread Seal Tape 1/2 in", category: "Plumbing", uom: "RL", unitCost: 0.55, listPrice: 1.45 },
  { sku: "CUT-BLD-REC", name: "Reciprocating Blade 9 in, 10 TPI", category: "Cutting Tools", uom: "PK", unitCost: 7.8, listPrice: 14.2 },
  { sku: "CUT-WHL-CUT", name: "Cut-Off Wheel 4.5 in (pack of 25)", category: "Cutting Tools", uom: "PK", unitCost: 16.2, listPrice: 28.9 },
  { sku: "CUT-DRL-38", name: "Jobber Drill Bit 3/8 in, HSS", category: "Cutting Tools", uom: "EA", unitCost: 3.6, listPrice: 7.4 },
  { sku: "CUT-TAP-12", name: "Hand Tap 1/2-13 UNC", category: "Cutting Tools", uom: "EA", unitCost: 8.9, listPrice: 16.5 },
  { sku: "CUT-END-12", name: "Carbide End Mill 1/2 in, 4 flute", category: "Cutting Tools", uom: "EA", unitCost: 22.5, listPrice: 41.0 },
  { sku: "CUT-HOL-2IN", name: "Hole Saw 2 in, bi-metal", category: "Cutting Tools", uom: "EA", unitCost: 9.4, listPrice: 17.8 },
  { sku: "MAT-STRAP-2", name: "Ratchet Strap 2 in x 27 ft", category: "Material Handling", uom: "EA", unitCost: 11.5, listPrice: 21.9 },
  { sku: "MAT-CAST-5", name: "Swivel Caster 5 in, polyurethane", category: "Material Handling", uom: "EA", unitCost: 13.8, listPrice: 24.6 },
  { sku: "MAT-DOLLY", name: "Furniture Dolly, 1,000 lb", category: "Material Handling", uom: "EA", unitCost: 28.0, listPrice: 49.5 },
  { sku: "MAT-WRAP-18", name: "Stretch Wrap 18 in x 1,500 ft", category: "Material Handling", uom: "RL", unitCost: 14.2, listPrice: 23.8 },
  { sku: "MAT-PAL-JACK", name: "Pallet Jack Seal Kit", category: "Material Handling", uom: "KT", unitCost: 19.6, listPrice: 36.0 },
  { sku: "JAN-TOWEL-MF", name: "Multifold Towels (case of 16)", category: "Janitorial", uom: "CS", unitCost: 21.4, listPrice: 34.9 },
  { sku: "JAN-CAN-45", name: "Can Liners 45 gal, 1.5 mil (case)", category: "Janitorial", uom: "CS", unitCost: 18.7, listPrice: 29.5 },
  { sku: "JAN-DEG-5G", name: "Industrial Degreaser, 5 gal", category: "Janitorial", uom: "PL", unitCost: 32.0, listPrice: 54.0 },
  { sku: "JAN-MOP-LP", name: "Loop-End Mop Head, large", category: "Janitorial", uom: "EA", unitCost: 4.9, listPrice: 9.6 },
  { sku: "JAN-SAN-GAL", name: "Neutral Floor Cleaner, 1 gal", category: "Janitorial", uom: "EA", unitCost: 6.8, listPrice: 12.4 },
  { sku: "SAF-ABS-PAD", name: "Absorbent Pads 15x19 in (bale)", category: "Safety & PPE", uom: "BL", unitCost: 24.5, listPrice: 39.8 },
  { sku: "FST-BLT-12-3", name: "Hex Bolt 1/2-13 x 3 in, Grade 8", category: "Fasteners", uom: "C", unitCost: 28.6, listPrice: 46.0 },
  { sku: "ELC-GFCI-20", name: "20A GFCI Receptacle", category: "Electrical", uom: "EA", unitCost: 9.7, listPrice: 18.2 },
  { sku: "PLB-HOSE-34", name: "Garden Hose 3/4 in x 50 ft, commercial", category: "Plumbing", uom: "EA", unitCost: 16.9, listPrice: 29.4 },
  { sku: "CUT-BAND-12", name: "Portable Band Saw Blade 44-7/8 in", category: "Cutting Tools", uom: "EA", unitCost: 8.1, listPrice: 15.3 },
  { sku: "MAT-BIN-YEL", name: "Stackable Bin, yellow, large", category: "Material Handling", uom: "EA", unitCost: 5.4, listPrice: 10.8 },
  { sku: "JAN-WIPE-IND", name: "Industrial Wipers (bucket of 200)", category: "Janitorial", uom: "EA", unitCost: 17.3, listPrice: 28.6 },
  { sku: "PPE-KIT-SPL", name: "Spill Kit, 20 gal drum", category: "Safety & PPE", uom: "KT", unitCost: 86.0, listPrice: 142.0 },
];

function mulberry32(seed: number) {
  let t = seed >>> 0;
  return function rand() {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

function pick<T>(rand: () => number, items: T[]): T {
  return items[Math.floor(rand() * items.length)] as T;
}

function roundMoney(value: number): number {
  return Math.round(value * 100) / 100;
}

function addDays(iso: string, days: number): string {
  const date = new Date(`${iso}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

function daysBetween(start: string, end: string): number {
  const a = Date.parse(`${start}T00:00:00Z`);
  const b = Date.parse(`${end}T00:00:00Z`);
  return Math.round((b - a) / 86_400_000);
}

function monthSeasonality(iso: string): number {
  const month = Number(iso.slice(5, 7));
  const curve = [0.86, 0.88, 0.96, 1.0, 1.04, 1.02, 0.94, 0.97, 1.08, 1.12, 1.16, 1.22];
  return curve[month - 1] ?? 1;
}

export function seedDatabase(dbPath = getDbPath()): { orders: number; lines: number } {
  fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  if (fs.existsSync(dbPath)) {
    fs.unlinkSync(dbPath);
  }

  const db = new Database(dbPath);
  db.pragma("journal_mode = DELETE");
  db.pragma("foreign_keys = ON");
  db.exec(fs.readFileSync(getSchemaPath(), "utf8"));

  const rand = mulberry32(20250101);
  const insertRegion = db.prepare(
    "INSERT INTO regions (id, code, name) VALUES (@id, @code, @name)",
  );
  const insertRep = db.prepare(
    "INSERT INTO sales_reps (id, name, email, region_id, hired_on) VALUES (@id, @name, @email, @region_id, @hired_on)",
  );
  const insertCustomer = db.prepare(
    `INSERT INTO customers (id, code, name, industry, city, state, region_id, sales_rep_id, credit_limit, status, created_on)
     VALUES (@id, @code, @name, @industry, @city, @state, @region_id, @sales_rep_id, @credit_limit, @status, @created_on)`,
  );
  const insertProduct = db.prepare(
    `INSERT INTO products (id, sku, name, category, uom, unit_cost, list_price)
     VALUES (@id, @sku, @name, @category, @uom, @unit_cost, @list_price)`,
  );
  const insertOrder = db.prepare(
    `INSERT INTO sales_orders (id, order_number, customer_id, sales_rep_id, order_date, ship_date, status)
     VALUES (@id, @order_number, @customer_id, @sales_rep_id, @order_date, @ship_date, @status)`,
  );
  const insertLine = db.prepare(
    `INSERT INTO sales_order_lines (id, order_id, product_id, quantity, unit_price, unit_cost, discount_pct)
     VALUES (@id, @order_id, @product_id, @quantity, @unit_price, @unit_cost, @discount_pct)`,
  );
  const insertMeta = db.prepare("INSERT INTO meta (key, value) VALUES (@key, @value)");

  const regionIds = new Map<string, number>();
  const repsByRegion = new Map<string, number[]>();

  const seedAll = db.transaction(() => {
    REGIONS.forEach((region, index) => {
      const id = index + 1;
      regionIds.set(region.code, id);
      insertRegion.run({ id, code: region.code, name: region.name });
    });

    REPS.forEach((rep, index) => {
      const id = index + 1;
      const regionId = regionIds.get(rep.regionCode);
      if (!regionId) throw new Error(`Unknown region ${rep.regionCode}`);
      insertRep.run({
        id,
        name: rep.name,
        email: rep.email,
        region_id: regionId,
        hired_on: rep.hiredOn,
      });
      const list = repsByRegion.get(rep.regionCode) ?? [];
      list.push(id);
      repsByRegion.set(rep.regionCode, list);
    });

    CUSTOMERS.forEach((customer, index) => {
      const id = index + 1;
      const regionId = regionIds.get(customer.regionCode);
      const reps = repsByRegion.get(customer.regionCode);
      if (!regionId || !reps?.length) throw new Error(`Bad customer region ${customer.regionCode}`);
      const statusRoll = rand();
      const status = statusRoll > 0.94 ? "on_hold" : statusRoll > 0.9 ? "inactive" : "active";
      insertCustomer.run({
        id,
        code: `C${String(id).padStart(4, "0")}`,
        name: customer.name,
        industry: customer.industry,
        city: customer.city,
        state: customer.state,
        region_id: regionId,
        sales_rep_id: pick(rand, reps),
        credit_limit: roundMoney(15000 + rand() * 85000),
        status,
        created_on: addDays("2018-01-15", Math.floor(rand() * 2400)),
      });
    });

    PRODUCTS.forEach((product, index) => {
      insertProduct.run({
        id: index + 1,
        sku: product.sku,
        name: product.name,
        category: product.category,
        uom: product.uom,
        unit_cost: product.unitCost,
        list_price: product.listPrice,
      });
    });

    const span = daysBetween(DATASET_START, DATASET_END);
    const customerRows = db
      .prepare("SELECT id, sales_rep_id, status FROM customers")
      .all() as { id: number; sales_rep_id: number; status: string }[];
    const productRows = db
      .prepare("SELECT id, list_price, unit_cost FROM products")
      .all() as { id: number; list_price: number; unit_cost: number }[];

    let orderId = 0;
    let lineId = 0;

    for (let day = 0; day <= span; day += 1) {
      const orderDate = addDays(DATASET_START, day);
      const weekday = new Date(`${orderDate}T00:00:00Z`).getUTCDay();
      if (weekday === 0 || weekday === 6) continue;

      const seasonal = monthSeasonality(orderDate);
      const ordersToday = Math.max(3, Math.round((6 + rand() * 7) * seasonal));

      for (let n = 0; n < ordersToday; n += 1) {
        const customer = pick(rand, customerRows);
        if (customer.status === "inactive" && rand() > 0.08) continue;

        orderId += 1;
        const statusRoll = rand();
        let status: "open" | "shipped" | "invoiced" | "cancelled" = "invoiced";
        if (orderDate >= "2026-12-10" && statusRoll > 0.45) status = "open";
        else if (statusRoll > 0.97) status = "cancelled";
        else if (statusRoll > 0.9) status = "shipped";
        else if (statusRoll > 0.86) status = "open";

        const shipDate =
          status === "cancelled" || status === "open"
            ? null
            : addDays(orderDate, 1 + Math.floor(rand() * 5));

        insertOrder.run({
          id: orderId,
          order_number: `SO-${orderDate.slice(0, 4)}-${String(orderId).padStart(5, "0")}`,
          customer_id: customer.id,
          sales_rep_id: customer.sales_rep_id,
          order_date: orderDate,
          ship_date: shipDate,
          status,
        });

        const lineCount = 2 + Math.floor(rand() * 5);
        const used = new Set<number>();
        for (let line = 0; line < lineCount; line += 1) {
          let product = pick(rand, productRows);
          let guard = 0;
          while (used.has(product.id) && guard < 8) {
            product = pick(rand, productRows);
            guard += 1;
          }
          used.add(product.id);
          lineId += 1;
          const discount = rand() > 0.72 ? roundMoney(rand() * 12) : 0;
          const priceJitter = 0.96 + rand() * 0.08;
          insertLine.run({
            id: lineId,
            order_id: orderId,
            product_id: product.id,
            quantity: 1 + Math.floor(rand() * 24),
            unit_price: roundMoney(product.list_price * priceJitter),
            unit_cost: product.unit_cost,
            discount_pct: discount,
          });
        }
      }
    }

    insertMeta.run({ key: "dataset_start", value: DATASET_START });
    insertMeta.run({ key: "dataset_end", value: DATASET_END });
    insertMeta.run({ key: "company", value: "Northline Industrial Supply" });
    insertMeta.run({ key: "seed", value: "20250101" });

    return { orders: orderId, lines: lineId };
  });

  const counts = seedAll();
  db.close();
  return counts;
}

export function ensureDatabase(): string {
  const dbPath = getDbPath();
  if (!fs.existsSync(dbPath)) {
    fs.mkdirSync(getDataDir(), { recursive: true });
    seedDatabase(dbPath);
  }
  return dbPath;
}
