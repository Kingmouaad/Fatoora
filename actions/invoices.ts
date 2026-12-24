"use server";

import { z } from "zod";
import { INVOICE_STATUSES } from "@/lib/invoice-status";
import { invoiceSchema } from "@/lib/schemas";
import { changeStatus, saveInvoice } from "@/server/invoices";
import { runAction } from "./run-action";

const saveSchema = invoiceSchema.extend({ id: z.string().nullable(), issue: z.boolean() });

export async function saveInvoiceAction(input: z.input<typeof saveSchema>) {
  return runAction(saveSchema, input, (userId, { id, issue, ...invoice }) =>
    saveInvoice(userId, id, invoice, issue),
  );
}

const statusSchema = z.object({ id: z.string(), status: z.enum(INVOICE_STATUSES) });

export async function changeStatusAction(input: z.input<typeof statusSchema>) {
  return runAction(statusSchema, input, (userId, { id, status }) => changeStatus(userId, id, status));
}
