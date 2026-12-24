export type Plan = "FREE" | "PRO";

export const FREE_LIMITS = { invoicesPerMonth: 5, clients: 3 } as const;
export const PRO_PRICE_DA = "1 900";

export type Usage = { invoicesThisMonth: number; clients: number };

export function canCreateInvoice(plan: Plan, invoicesThisMonth: number): boolean {
  return plan === "PRO" || invoicesThisMonth < FREE_LIMITS.invoicesPerMonth;
}

export function canAddClient(plan: Plan, clients: number): boolean {
  return plan === "PRO" || clients < FREE_LIMITS.clients;
}

/** 0 to 100, for the width of a usage bar. */
export function usagePercent(used: number, limit: number): number {
  return Math.min(100, Math.round((used / limit) * 100));
}
