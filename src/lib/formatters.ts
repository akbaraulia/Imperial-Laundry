const dateFormatter = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "long",
  year: "numeric",
});

const dateTimeFormatter = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "long",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

export function formatRupiah(value: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  })
    .format(value)
    .replace(/\s/g, "");
}

export function formatDate(value: Date | string | null | undefined) {
  if (!value) return "-";
  return dateFormatter.format(new Date(value));
}

export function formatDateTime(value: Date | string | null | undefined) {
  if (!value) return "-";
  return dateTimeFormatter.format(new Date(value)).replace(" pukul ", ", ");
}

export function formatDurationHours(value: number) {
  return `${value} jam`;
}

export function formatFileSize(sizeBytes: number) {
  if (sizeBytes < 1024) return `${sizeBytes} B`;
  if (sizeBytes < 1024 * 1024) return `${(sizeBytes / 1024).toFixed(1).replace(".", ",")} KB`;
  return `${(sizeBytes / (1024 * 1024)).toFixed(1).replace(".", ",")} MB`;
}

export function formatWeightKg(value: number | null | undefined) {
  if (value == null) return "-";
  return `${new Intl.NumberFormat("id-ID", { maximumFractionDigits: 2 }).format(value)} kg`;
}
