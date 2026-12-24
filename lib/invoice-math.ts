export type LineAmounts = {
  /** Hundredths of a unit: 1.5 is stored as 150. */
  quantity: number;
  /** Centimes. */
  unitPrice: number;
};

export type InvoiceTotals = { subtotal: number; timbre: number; total: number };

export function lineTotal({ quantity, unitPrice }: LineAmounts): number {
  return Math.round((quantity * unitPrice) / 100);
}

/**
 * 1% of the subtotal, rounded to the nearest whole dinar. The rate and the
 * rounding come from the design, not from a legal source: see the README.
 */
export function droitDeTimbre(subtotal: number): number {
  return Math.round(subtotal / 10_000) * 100;
}

/** The only place totals are calculated: the live preview and the server both call it. */
export function calculateTotals(lines: LineAmounts[]): InvoiceTotals {
  const subtotal = lines.reduce((sum, line) => sum + lineTotal(line), 0);
  const timbre = droitDeTimbre(subtotal);
  return { subtotal, timbre, total: subtotal + timbre };
}
