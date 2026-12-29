import { Suspense } from "react";
import { FilterBarLoader } from "@/components/filter-bar-loader";
import { PageHeader } from "@/components/page-header";
import { DashboardSkeleton } from "@/components/skeleton";
import { OverviewContent } from "./overview-content";

export default function OverviewPage({ searchParams }: PageProps<"/">) {
  return (
    <>
      <PageHeader
        title="Overview"
        description="Revenue, margin, and order activity for Northline Industrial Supply. Filters apply across every report and stay in the URL."
      />
      <Suspense fallback={<div className="mb-5 h-24 rounded-2xl bg-surface-2" />}>
        <FilterBarLoader />
      </Suspense>
      <Suspense fallback={<DashboardSkeleton />}>
        <OverviewContent searchParams={searchParams} />
      </Suspense>
    </>
  );
}
