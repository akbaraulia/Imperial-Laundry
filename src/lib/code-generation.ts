export function generateSequentialCode(prefix: string, latestCode: string | null | undefined) {
  const latestNumber = latestCode ? Number(latestCode.split("-")[1]) : 0;
  const nextNumber = Number.isFinite(latestNumber) ? latestNumber + 1 : 1;
  return `${prefix}-${String(nextNumber).padStart(6, "0")}`;
}
