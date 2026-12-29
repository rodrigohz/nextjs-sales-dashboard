export function toCsv(
  columns: { key: string; label: string }[],
  rows: Record<string, string | number | null>[],
): string {
  const escape = (value: string | number | null) => {
    const text = value === null || value === undefined ? "" : String(value);
    if (/[",\n]/.test(text)) return `"${text.replaceAll('"', '""')}"`;
    return text;
  };

  const header = columns.map((column) => escape(column.label)).join(",");
  const body = rows.map((row) => columns.map((column) => escape(row[column.key] ?? "")).join(","));
  return [header, ...body].join("\n");
}
