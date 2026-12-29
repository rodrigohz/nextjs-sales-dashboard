import { Suspense, type ReactNode } from "react";
import { NavLink } from "./nav-link";
import { ThemeToggle } from "./theme-toggle";
import { IconCustomers, IconOverview, IconProducts, IconReports } from "./icons";

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[240px_1fr]">
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <aside className="border-b border-border bg-surface lg:border-b-0 lg:border-r">
        <div className="flex items-center justify-between gap-3 px-4 py-4 lg:block">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent text-sm font-semibold text-white dark:text-slate-950">
              NL
            </div>
            <div>
              <p className="text-sm font-semibold tracking-tight">Northline</p>
              <p className="text-xs text-muted">Industrial Supply</p>
            </div>
          </div>
          <div className="lg:hidden">
            <ThemeToggle />
          </div>
        </div>
        <nav aria-label="Primary" className="grid grid-cols-2 gap-1 px-3 pb-3 sm:grid-cols-4 lg:flex lg:flex-col lg:px-3">
          <Suspense fallback={<NavFallback />}>
            <NavLink href="/">
              <IconOverview className="h-4 w-4" />
              Overview
            </NavLink>
            <NavLink href="/customers">
              <IconCustomers className="h-4 w-4" />
              Customers
            </NavLink>
            <NavLink href="/products">
              <IconProducts className="h-4 w-4" />
              Products
            </NavLink>
            <NavLink href="/reports">
              <IconReports className="h-4 w-4" />
              Reports
            </NavLink>
          </Suspense>
        </nav>
        <div className="hidden px-4 pb-5 lg:block">
          <div className="rounded-xl border border-border bg-surface-2 p-3 text-xs leading-5 text-muted">
            <p className="font-medium text-foreground">About this demo</p>
            <p className="mt-1">
              Fictional ERP reporting for a regional distributor. Built by Rodrigo Hernandez,{" "}
              <a
                className="text-accent underline underline-offset-2"
                href="https://redglareconsulting.com"
              >
                Redglare Consulting
              </a>
              .
            </p>
          </div>
        </div>
      </aside>
      <div className="flex min-w-0 max-w-full flex-col overflow-x-hidden">
        <header className="hidden items-center justify-between border-b border-border bg-surface px-6 py-3 lg:flex">
          <p className="text-sm text-muted">Sales & operations analytics</p>
          <ThemeToggle />
        </header>
        <main id="main" className="min-w-0 flex-1 px-4 py-5 sm:px-6">
          {children}
        </main>
        <footer className="border-t border-border px-4 py-4 text-xs text-muted sm:px-6">
          <p className="lg:hidden">
            About this demo: fictional ERP reporting built by Rodrigo Hernandez,{" "}
            <a className="text-accent underline underline-offset-2" href="https://redglareconsulting.com">
              Redglare Consulting
            </a>
            .
          </p>
          <p className="mt-1 lg:mt-0">
            Demo data only · Northline Industrial Supply is fictional ·{" "}
            <a className="text-accent underline underline-offset-2" href="https://redglareconsulting.com">
              redglareconsulting.com
            </a>
          </p>
        </footer>
      </div>
    </div>
  );
}

function NavFallback() {
  return (
    <>
      <span className="rounded-lg px-3 py-2 text-sm text-muted">Overview</span>
      <span className="rounded-lg px-3 py-2 text-sm text-muted">Customers</span>
      <span className="rounded-lg px-3 py-2 text-sm text-muted">Products</span>
      <span className="rounded-lg px-3 py-2 text-sm text-muted">Reports</span>
    </>
  );
}
