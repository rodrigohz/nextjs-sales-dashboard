"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";

export function CategoryFilter({
  categories,
  value,
}: {
  categories: string[];
  value: string;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  return (
    <label className="grid max-w-xs gap-1 text-xs font-medium text-muted">
      Category
      <select
        value={value}
        onChange={(event) => {
          const params = new URLSearchParams(searchParams.toString());
          if (event.target.value) params.set("category", event.target.value);
          else params.delete("category");
          router.push(`${pathname}?${params.toString()}`);
        }}
        className="h-10 rounded-lg border border-border bg-surface px-3 text-sm text-foreground"
      >
        <option value="">All categories</option>
        {categories.map((category) => (
          <option key={category} value={category}>
            {category}
          </option>
        ))}
      </select>
    </label>
  );
}
