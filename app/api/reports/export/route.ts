import { NextRequest } from "next/server";
import { toCsv } from "@/lib/csv";
import { parseFilters } from "@/lib/filters";
import { getDatasetBounds } from "@/lib/queries/lookups";
import { parseReportType, runReport } from "@/lib/queries/reports";

export async function GET(request: NextRequest) {
  const searchParams = Object.fromEntries(request.nextUrl.searchParams.entries());
  const filters = parseFilters(searchParams, getDatasetBounds());
  const report = parseReportType(searchParams.report);
  const result = runReport(report, filters);
  const csv = toCsv(result.columns, result.rows);
  const filename = `${report}-${filters.from}-to-${filters.to}.csv`;

  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "no-store",
    },
  });
}
