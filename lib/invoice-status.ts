export const INVOICE_STATUSES = ["DRAFT", "SENT", "PAID", "CANCELLED"] as const;
export type InvoiceStatus = (typeof INVOICE_STATUSES)[number];

export const STATUS_LABELS: Record<InvoiceStatus, string> = {
  DRAFT: "Draft",
  SENT: "Sent",
  PAID: "Paid",
  CANCELLED: "Cancelled",
};

/** Statuses whose amount counts as turnover. */
export const BILLED_STATUSES: InvoiceStatus[] = ["SENT", "PAID"];

const NEXT: Record<InvoiceStatus, readonly InvoiceStatus[]> = {
  DRAFT: ["SENT", "CANCELLED"],
  SENT: ["PAID", "CANCELLED"],
  PAID: ["SENT"], // "Paid" clicked by mistake can be undone
  CANCELLED: [],
};

export function canMoveTo(from: InvoiceStatus, to: InvoiceStatus): boolean {
  return NEXT[from].includes(to);
}

export function invoiceNumber(year: number, sequence: number): string {
  return `FAC-${year}-${String(sequence).padStart(3, "0")}`;
}
