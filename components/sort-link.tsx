import Link from "next/link";

export function SortLink({
  href,
  label,
  active,
  dir,
  align = "left",
}: {
  href: string;
  label: string;
  active: boolean;
  dir: "asc" | "desc";
  align?: "left" | "right";
}) {
  return (
    <Link
      href={href}
      className={`inline-flex items-center gap-1 hover:text-foreground ${align === "right" ? "justify-end" : ""}`}
    >
      {label}
      {active ? <span aria-hidden="true">{dir === "asc" ? "↑" : "↓"}</span> : null}
    </Link>
  );
}

export function sortAria(active: boolean, dir: "asc" | "desc") {
  if (!active) return "none" as const;
  return dir === "asc" ? ("ascending" as const) : ("descending" as const);
}
