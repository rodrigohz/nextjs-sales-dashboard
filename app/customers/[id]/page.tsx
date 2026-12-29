import { Suspense } from "react";
import { FilterBarLoader } from "@/components/filter-bar-loader";
import { TableSkeleton } from "@/components/skeleton";
import { CustomerDetailContent } from "./customer-detail-content";

export default function CustomerDetailPage({
  params,
  searchParams,
}: PageProps<"/customers/[id]">) {
  return (
    <>
      <Suspense fallback={<div className="mb-5 h-24 rounded-2xl bg-surface-2" />}>
        <FilterBarLoader />
      </Suspense>
      <Suspense fallback={<TableSkeleton />}>
        <CustomerDetailContent params={params} searchParams={searchParams} />
      </Suspense>
    </>
  );
}
