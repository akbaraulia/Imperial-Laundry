export function formatDateForCode(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}${month}${day}`;
}

export function generateDailyCode(prefix: string, date: Date, sequence: number) {
  return `${prefix}-${formatDateForCode(date)}-${String(sequence).padStart(4, "0")}`;
}

export function extractDailySequence(code: string) {
  const value = Number(code.split("-").at(-1));
  return Number.isFinite(value) ? value : 0;
}
