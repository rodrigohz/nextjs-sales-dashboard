import { Suspense } from "react";
import { FilterBarLoader } from "@/components/filter-bar-loader";
import { PageHeader } from "@/components/page-header";
import { TableSkeleton } from "@/components/skeleton";
import { ProductsContent } from "./products-content";

export const metadata = { title: "Products" };

export default function ProductsPage({ searchParams }: PageProps<"/products">) {
  return (
    <>
      <PageHeader
        title="Products"
        description="SKU-level margin analysis. Compare revenue, cost, and contribution after discounts for the selected filters."
      />
      <Suspense fallback={<div className="mb-5 h-24 rounded-2xl bg-surface-2" />}>
        <FilterBarLoader />
      </Suspense>
      <Suspense fallback={<TableSkeleton />}>
        <ProductsContent searchParams={searchParams} />
      </Suspense>
    </>
  );
}
