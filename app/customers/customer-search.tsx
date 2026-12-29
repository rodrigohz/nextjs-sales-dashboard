"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";

export function CustomerSearch({ initialQuery }: { initialQuery: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [value, setValue] = useState(initialQuery);

  function submit(event: FormEvent) {
    event.preventDefault();
    const params = new URLSearchParams(searchParams.toString());
    if (value.trim()) params.set("q", value.trim());
    else params.delete("q");
    router.push(`${pathname}?${params.toString()}`);
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-2 sm:flex-row" role="search">
      <label className="sr-only" htmlFor="customer-search">
        Search customers
      </label>
      <input
        id="customer-search"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder="Search name, code, or city"
        className="h-10 flex-1 rounded-lg border border-border bg-surface px-3 text-sm"
      />
      <button
        type="submit"
        className="h-10 rounded-lg bg-accent px-4 text-sm font-medium text-white dark:text-slate-950"
      >
        Search
      </button>
    </form>
  );
}
