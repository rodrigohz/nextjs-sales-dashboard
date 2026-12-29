"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatPercent } from "@/lib/format";
import type { CategoryMargin } from "@/lib/queries/products";

export function CategoryMarginChart({ data }: { data: CategoryMargin[] }) {
  return (
    <div className="h-72 w-full min-w-0 overflow-hidden" role="img" aria-label="Gross margin by category">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ top: 8, right: 16, left: 8, bottom: 0 }}>
          <CartesianGrid stroke="var(--chart-grid)" strokeDasharray="3 3" />
          <XAxis
            type="number"
            tickFormatter={(value: number) => `${value.toFixed(0)}%`}
            tick={{ fill: "var(--muted)", fontSize: 12 }}
          />
          <YAxis
            type="category"
            dataKey="category"
            width={120}
            tick={{ fill: "var(--muted)", fontSize: 12 }}
          />
          <Tooltip
            formatter={(value) => formatPercent(Number(value ?? 0))}
            contentStyle={{
              background: "var(--surface)",
              border: "1px solid var(--border)",
              borderRadius: 12,
            }}
          />
          <Bar dataKey="marginPct" fill="var(--chart-1)" radius={[0, 6, 6, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
