import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";

const base = process.env.SCREENSHOT_BASE_URL ?? "http://127.0.0.1:3000";
const outDir = path.join(process.cwd(), "docs", "screenshots");
fs.mkdirSync(outDir, { recursive: true });

const pages = [
  { name: "overview", path: "/" },
  { name: "customers", path: "/customers" },
  { name: "customer-detail", path: "/customers/1" },
  { name: "products", path: "/products" },
  { name: "reports", path: "/reports" },
];

const browser = await chromium.launch();
const context = await browser.newContext({
  viewport: { width: 1440, height: 960 },
  deviceScaleFactor: 1,
  colorScheme: "light",
});
const page = await context.newPage();

for (const item of pages) {
  await page.goto(`${base}${item.path}`, { waitUntil: "networkidle" });
  await page.waitForTimeout(800);
  await page.screenshot({
    path: path.join(outDir, `${item.name}.png`),
    fullPage: true,
  });
}

await page.goto(`${base}/`, { waitUntil: "networkidle" });
await page.getByRole("button", { name: /dark mode/i }).click();
await page.waitForTimeout(400);
await page.screenshot({
  path: path.join(outDir, "overview-dark.png"),
  fullPage: true,
});

await browser.close();
console.log(`Wrote screenshots to ${outDir}`);
