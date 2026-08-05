export function formatCurrency(
  value: number,
  currency: string = "IDR",
  locale: string = "id-ID",
): string {
  try {
    const formatted = new Intl.NumberFormat(locale, {
      style: "currency",
      currency: currency,
      maximumFractionDigits: currency === "IDR" ? 0 : 2,
    }).format(value);

    return currency === "IDR" ? formatted.replace(/\s/g, "") : formatted;
  } catch {
    // Fallback if locale/currency combination is unsupported
    const symbol = currency === "USD" ? "$" : currency === "IDR" ? "Rp" : `${currency} `;
    return `${symbol}${value.toLocaleString()}`;
  }
}

export function formatRupiah(value: number): string {
  return formatCurrency(value, "IDR", "id-ID");
}

export function formatDate(
  value: Date | string | null | undefined,
  locale: string = "id-ID",
  timezone: string = "Asia/Jakarta",
): string {
  if (!value) return "-";
  try {
    const formatter = new Intl.DateTimeFormat(locale, {
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: timezone,
    });
    return formatter.format(new Date(value));
  } catch {
    return new Date(value).toLocaleDateString();
  }
}

export function formatDateTime(
  value: Date | string | null | undefined,
  locale: string = "id-ID",
  timezone: string = "Asia/Jakarta",
): string {
  if (!value) return "-";
  try {
    const formatter = new Intl.DateTimeFormat(locale, {
      day: "numeric",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: locale.startsWith("en"),
      timeZone: timezone,
    });
    return formatter.format(new Date(value)).replace(" pukul ", ", ");
  } catch {
    return new Date(value).toLocaleString();
  }
}

export function formatDurationHours(value: number, locale: string = "id"): string {
  return locale === "en" ? `${value} hours` : `${value} jam`;
}

export function formatFileSize(sizeBytes: number): string {
  if (sizeBytes < 1024) return `${sizeBytes} B`;
  if (sizeBytes < 1024 * 1024) return `${(sizeBytes / 1024).toFixed(1).replace(".", ",")} KB`;
  return `${(sizeBytes / (1024 * 1024)).toFixed(1).replace(".", ",")} MB`;
}

export function formatWeightKg(value: number | null | undefined, locale: string = "id-ID"): string {
  if (value == null) return "-";
  const num = new Intl.NumberFormat(locale, { maximumFractionDigits: 2 }).format(value);
  return `${num} kg`;
}
