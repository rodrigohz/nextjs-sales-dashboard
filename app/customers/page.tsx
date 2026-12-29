import { Suspense } from "react";
import { FilterBarLoader } from "@/components/filter-bar-loader";
import { PageHeader } from "@/components/page-header";
import { TableSkeleton } from "@/components/skeleton";
import { CustomersContent } from "./customers-content";

export const metadata = { title: "Customers" };

export default function CustomersPage({ searchParams }: PageProps<"/customers">) {
  return (
    <>
      <PageHeader
        title="Customers"
        description="Account performance for the selected period. Sort columns, search by name or city, and open a customer for order history."
      />
      <Suspense fallback={<div className="mb-5 h-24 rounded-2xl bg-surface-2" />}>
        <FilterBarLoader />
      </Suspense>
      <Suspense fallback={<TableSkeleton />}>
        <CustomersContent searchParams={searchParams} />
      </Suspense>
    </>
  );
}
