function sanitizeCell(value: unknown) {
  const text = value == null ? "" : String(value);
  const safe = /^[=+\-@]/.test(text) ? `'${text}` : text;
  return `"${safe.replace(/"/g, '""')}"`;
}

export class CsvExporter {
  toCsv(headers: string[], rows: unknown[][]) {
    return `\uFEFF${[headers, ...rows].map((row) => row.map(sanitizeCell).join(",")).join("\r\n")}`;
  }

  fileName(type: string, from: Date, to: Date) {
    const format = (date: Date) => date.toISOString().slice(0, 10);
    return `laporan-${type}-${format(from)}-${format(to)}.csv`;
  }
}
