import { Suspense } from "react";
import { FilterBarLoader } from "@/components/filter-bar-loader";
import { PageHeader } from "@/components/page-header";
import { TableSkeleton } from "@/components/skeleton";
import { ReportsContent } from "./reports-content";

export const metadata = { title: "Reports" };

export default function ReportsPage({ searchParams }: PageProps<"/reports">) {
  return (
    <>
      <PageHeader
        title="Reports"
        description="SQL-backed operational reports with CSV export. Each query lives in the application code so the reporting logic stays inspectable."
      />
      <Suspense fallback={<div className="mb-5 h-24 rounded-2xl bg-surface-2" />}>
        <FilterBarLoader />
      </Suspense>
      <Suspense fallback={<TableSkeleton />}>
        <ReportsContent searchParams={searchParams} />
      </Suspense>
    </>
  );
}
