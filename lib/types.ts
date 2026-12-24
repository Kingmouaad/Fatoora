import type { LineAmounts, InvoiceTotals } from "./invoice-math";
import type { InvoiceStatus } from "./invoice-status";

/** The person who issues invoices, exactly as printed on them. */
export type Seller = {
  name: string;
  address: string;
  email: string;
  phone: string;
  nif: string;
  nis: string;
  anae: string;
};

export type ClientDetails = {
  name: string;
  nif: string;
  nis: string;
  address: string;
  email: string;
  phone: string;
};

export type Client = ClientDetails & { id: string };
export type ClientRow = Client & { invoices: number; billed: number };

export type InvoiceLine = LineAmounts & { description: string };

export type InvoiceRow = {
  id: string;
  number: string;
  clientName: string;
  issueDate: string;
  total: number;
  status: InvoiceStatus;
};

export type InvoiceDetails = {
  id: string;
  number: string;
  clientId: string;
  issueDate: string;
  status: InvoiceStatus;
  lines: InvoiceLine[];
  totals: InvoiceTotals;
  seller: Seller | null;
  client: ClientDetails;
};

/** What every server action answers. fieldErrors keys match the form's input names. */
export type ActionResult<T = void> =
  | { ok: true; data: T }
  | { ok: false; error: string; fieldErrors?: Record<string, string> };
