/**
 * Money is always a whole number of centimes (1 DA = 100 centimes).
 * Floats cannot store 0.1 exactly, so they never touch an amount.
 */

/** "85 000,50" or "85000.50" -> 8500050. Returns null when it is not a number with at most 2 decimals. */
export function parseHundredths(text: string): number | null {
  const clean = text.replace(/\s/g, "").replace(",", ".");
  const match = /^(\d{1,12})(?:\.(\d{1,2}))?$/.exec(clean);
  if (!match) return null;
  return Number(match[1]) * 100 + Number((match[2] ?? "").padEnd(2, "0"));
}

/** 8500050 -> "85000.50", the shape an <input type="number"> accepts. 100 -> "1". */
export function hundredthsToInput(value: number): string {
  const whole = Math.floor(value / 100);
  const rest = value % 100;
  return rest === 0 ? String(whole) : `${whole}.${String(rest).padStart(2, "0")}`;
}

/** 14544000 -> "145 440,00" (French grouping, as on the invoice). */
export function formatMoney(centimes: number): string {
  const whole = String(Math.floor(centimes / 100)).replace(/\B(?=(\d{3})+$)/g, " ");
  return `${whole},${String(centimes % 100).padStart(2, "0")}`;
}

/** Quantities are stored in hundredths too: 150 -> "1,5", 300 -> "3". */
export function formatQuantity(hundredths: number): string {
  return String(hundredths / 100).replace(".", ",");
}
