import { monthOf } from "./dates";
import type { InvoiceStatus } from "./invoice-status";

export type Sheet = { id: string; total: number; paid: boolean };
export type MonthTurnover = { month: string; total: number; unpaid: number; sheets: Sheet[] };

type BilledInvoice = { id: string; issueDate: string; total: number; status: InvoiceStatus };

/** One entry per month asked for, in that order, even when nothing was billed in it. */
export function turnoverByMonth(invoices: BilledInvoice[], months: string[]): MonthTurnover[] {
  return months.map((month) => {
    const sheets = invoices
      .filter(({ issueDate }) => monthOf(issueDate) === month)
      .map(({ id, total, status }) => ({ id, total, paid: status === "PAID" }));
    return {
      month,
      total: sheets.reduce((sum, sheet) => sum + sheet.total, 0),
      unpaid: sheets.filter((sheet) => !sheet.paid).length,
      sheets,
    };
  });
}
