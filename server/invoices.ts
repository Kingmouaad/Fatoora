import "server-only";
import { fromDbDate, monthDates, toDbDate } from "@/lib/dates";
import { calculateTotals, type InvoiceTotals } from "@/lib/invoice-math";
import { BILLED_STATUSES, canMoveTo, invoiceNumber, type InvoiceStatus } from "@/lib/invoice-status";
import { canCreateInvoice, FREE_LIMITS } from "@/lib/plan";
import type { InvoiceInput } from "@/lib/schemas";
import { type MonthTurnover, turnoverByMonth } from "@/lib/turnover";
import type { ClientDetails, InvoiceDetails, InvoiceRow, Seller } from "@/lib/types";
import { countInvoicesThisMonth, withUserLock } from "./account";
import { CLIENT_FIELDS, requireOwnClient } from "./clients";
import { type Db, db } from "./db";
import { getSeller } from "./profile";
import { RuleError } from "./rule-error";

const PAGE_SIZE = 20;

const ROW_FIELDS = {
  id: true,
  year: true,
  sequence: true,
  issueDate: true,
  total: true,
  status: true,
  clientSnapshot: true,
  client: { select: { name: true } },
} as const;

const NEWEST_FIRST = [{ issueDate: "desc" }, { sequence: "desc" }] as const;

// ---------- Reads ----------

async function findRows(
  where: { userId: string; status?: InvoiceStatus | { in: InvoiceStatus[] }; issueDate?: { gte: Date; lt: Date } },
  page?: { skip?: number; take: number },
): Promise<InvoiceRow[]> {
  const invoices = await db.invoice.findMany({
    where,
    select: ROW_FIELDS,
    orderBy: [...NEWEST_FIRST],
    ...page,
  });
  return invoices.map((invoice) => ({
    id: invoice.id,
    number: invoiceNumber(invoice.year, invoice.sequence),
    clientName: ((invoice.clientSnapshot as ClientDetails | null) ?? invoice.client).name,
    issueDate: fromDbDate(invoice.issueDate),
    total: Number(invoice.total),
    status: invoice.status,
  }));
}

export async function listInvoices(userId: string, status: InvoiceStatus | undefined, page: number) {
  const where = { userId, status };
  const [rows, count] = await Promise.all([
    findRows(where, { skip: (page - 1) * PAGE_SIZE, take: PAGE_SIZE }),
    db.invoice.count({ where }),
  ]);
  return { rows, pageCount: Math.max(1, Math.ceil(count / PAGE_SIZE)) };
}

export function listRecentInvoices(userId: string): Promise<InvoiceRow[]> {
  return findRows({ userId }, { take: 6 });
}

/** `months` are consecutive, oldest first. */
export async function getTurnover(userId: string, months: string[]): Promise<MonthTurnover[]> {
  const issueDate = { gte: monthDates(months[0]).from, lt: monthDates(months[months.length - 1]).to };
  return turnoverByMonth(await findRows({ userId, status: { in: BILLED_STATUSES }, issueDate }), months);
}

/** Everything clients still owe, with the latest invoices. */
export async function getUnpaid(userId: string) {
  const where = { userId, status: "SENT" } as const;
  const [{ _count, _sum }, latest] = await Promise.all([
    db.invoice.aggregate({ where, _sum: { total: true }, _count: true }),
    findRows(where, { take: 3 }),
  ]);
  return { count: _count, total: Number(_sum.total ?? 0), latest };
}

export async function getDeclaration(userId: string, month: string) {
  const { from, to } = monthDates(month);
  const rows = await findRows({ userId, status: { in: BILLED_STATUSES }, issueDate: { gte: from, lt: to } });
  return { rows, total: rows.reduce((sum, row) => sum + row.total, 0) };
}

export async function getInvoice(userId: string, id: string): Promise<InvoiceDetails | null> {
  const invoice = await db.invoice.findFirst({
    where: { id, userId },
    include: { client: { select: CLIENT_FIELDS }, lines: { orderBy: { position: "asc" } } },
  });
  if (!invoice) return null;
  return {
    id: invoice.id,
    number: invoiceNumber(invoice.year, invoice.sequence),
    clientId: invoice.clientId,
    issueDate: fromDbDate(invoice.issueDate),
    status: invoice.status,
    lines: invoice.lines.map(({ description, quantity, unitPrice }) => ({
      description,
      quantity,
      unitPrice: Number(unitPrice),
    })),
    totals: {
      subtotal: Number(invoice.subtotal),
      timbre: Number(invoice.timbre),
      total: Number(invoice.total),
    },
    // Snapshots are written only by changeStatus below, so their shape is known.
    seller: (invoice.sellerSnapshot as Seller | null) ?? (await getSeller(userId)),
    client: (invoice.clientSnapshot as ClientDetails | null) ?? invoice.client,
  };
}

async function nextSequence(tx: Db, userId: string, year: number): Promise<number> {
  const { _max } = await tx.invoice.aggregate({ where: { userId, year }, _max: { sequence: true } });
  return (_max.sequence ?? 0) + 1;
}

/** A guess for the editor. The real number is chosen inside the lock when saving. */
export async function previewNextNumber(userId: string, year: number): Promise<string> {
  return invoiceNumber(year, await nextSequence(db, userId, year));
}

// ---------- Writes ----------

/** Creates (id = null) or updates a draft, and issues it in the same transaction when asked. */
export function saveInvoice(
  userId: string,
  id: string | null,
  input: InvoiceInput,
  issue: boolean,
): Promise<string> {
  return withUserLock(userId, async (tx, plan) => {
    await requireOwnClient(tx, userId, input.clientId);
    let invoiceId = id;
    if (invoiceId) {
      await updateDraft(tx, userId, invoiceId, input);
    } else {
      if (!canCreateInvoice(plan, await countInvoicesThisMonth(tx, userId))) {
        throw new RuleError(
          `The Free plan includes ${FREE_LIMITS.invoicesPerMonth} invoices a month. Upgrade to create more.`,
        );
      }
      invoiceId = await createDraft(tx, userId, input);
    }
    if (issue) await moveTo(tx, userId, invoiceId, "SENT");
    return invoiceId;
  });
}

export function changeStatus(userId: string, id: string, status: InvoiceStatus): Promise<void> {
  return withUserLock(userId, (tx) => moveTo(tx, userId, id, status));
}

async function createDraft(tx: Db, userId: string, input: InvoiceInput): Promise<string> {
  const year = Number(input.issueDate.slice(0, 4));
  const { id } = await tx.invoice.create({
    data: {
      userId,
      year,
      sequence: await nextSequence(tx, userId, year),
      ...editableFields(input),
      lines: { create: withPositions(input.lines) },
    },
  });
  return id;
}

async function updateDraft(tx: Db, userId: string, id: string, input: InvoiceInput): Promise<void> {
  const invoice = await requireOwnInvoice(tx, userId, id);
  if (invoice.status !== "DRAFT") throw new RuleError("Only drafts can be edited.");
  if (!input.issueDate.startsWith(String(invoice.year))) {
    throw new RuleError(`This number belongs to ${invoice.year}, so the issue date must stay in ${invoice.year}.`);
  }
  await tx.invoice.update({
    where: { id },
    data: { ...editableFields(input), lines: { deleteMany: {}, create: withPositions(input.lines) } },
  });
}

async function moveTo(tx: Db, userId: string, id: string, to: InvoiceStatus): Promise<void> {
  const invoice = await requireOwnInvoice(tx, userId, id);
  if (!canMoveTo(invoice.status, to)) throw new RuleError("This invoice cannot change to that status.");

  if (invoice.status !== "DRAFT") {
    await tx.invoice.update({ where: { id }, data: { status: to } });
    return;
  }
  const seller = await getSeller(userId, tx);
  if (to === "SENT" && !seller) throw new RuleError("Add your business details before issuing an invoice.");
  const client = await requireOwnClient(tx, userId, invoice.clientId);
  await tx.invoice.update({
    where: { id },
    data: { status: to, sellerSnapshot: seller ?? undefined, clientSnapshot: client },
  });
}

async function requireOwnInvoice(tx: Db, userId: string, id: string) {
  const invoice = await tx.invoice.findFirst({
    where: { id, userId },
    select: { status: true, year: true, clientId: true },
  });
  if (!invoice) throw new RuleError("Invoice not found");
  return invoice;
}

function editableFields(input: InvoiceInput): { clientId: string; issueDate: Date } & InvoiceTotals {
  return {
    clientId: input.clientId,
    issueDate: toDbDate(input.issueDate),
    ...calculateTotals(input.lines),
  };
}

function withPositions(lines: InvoiceInput["lines"]) {
  return lines.map((line, position) => ({ ...line, position }));
}
