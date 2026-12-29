const TONES: Record<string, string> = {
  active: "bg-accent-soft text-accent",
  invoiced: "bg-accent-soft text-accent",
  shipped: "bg-surface-2 text-foreground",
  open: "bg-amber-100 text-warning dark:bg-amber-950/40",
  on_hold: "bg-amber-100 text-warning dark:bg-amber-950/40",
  inactive: "bg-surface-2 text-muted",
  cancelled: "bg-red-100 text-danger dark:bg-red-950/40",
};

export function StatusBadge({ value }: { value: string }) {
  return (
    <span
      className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium capitalize ${TONES[value] ?? "bg-surface-2 text-muted"}`}
    >
      {value.replaceAll("_", " ")}
    </span>
  );
}
