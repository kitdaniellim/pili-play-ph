export function peso(n: number): string {
  const digits = Number.isInteger(n) ? 0 : 2
  return `₱${n.toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits })}`
}
