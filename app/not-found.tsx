import Link from "next/link";

export default function NotFound() {
  return (
    <div className="rounded-2xl border border-border bg-surface px-6 py-12 text-center">
      <h1 className="text-lg font-semibold">Page not found</h1>
      <p className="mt-2 text-sm text-muted">That customer or route is not in this demo.</p>
      <Link href="/" className="mt-4 inline-block text-sm text-accent hover:underline">
        Return to overview
      </Link>
    </div>
  );
}
