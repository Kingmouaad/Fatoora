import "server-only";
import { BILLED_STATUSES } from "@/lib/invoice-status";
import { canAddClient, FREE_LIMITS } from "@/lib/plan";
import type { Client, ClientDetails, ClientRow } from "@/lib/types";
import { withUserLock } from "./account";
import { type Db, db } from "./db";
import { RuleError } from "./rule-error";

export const CLIENT_FIELDS = {
  id: true,
  name: true,
  nif: true,
  nis: true,
  address: true,
  email: true,
  phone: true,
} as const;

export function listClients(userId: string): Promise<Client[]> {
  return db.client.findMany({ where: { userId }, select: CLIENT_FIELDS, orderBy: { createdAt: "asc" } });
}

export async function listClientRows(userId: string): Promise<ClientRow[]> {
  const [clients, sums] = await Promise.all([
    db.client.findMany({
      where: { userId },
      select: { ...CLIENT_FIELDS, _count: { select: { invoices: true } } },
      orderBy: { createdAt: "asc" },
    }),
    db.invoice.groupBy({
      by: ["clientId"],
      where: { userId, status: { in: BILLED_STATUSES } },
      _sum: { total: true },
    }),
  ]);
  const billed = new Map(sums.map((row) => [row.clientId, Number(row._sum.total ?? 0)]));
  return clients.map(({ _count, ...client }) => ({
    ...client,
    invoices: _count.invoices,
    billed: billed.get(client.id) ?? 0,
  }));
}

/** Reads a client only if it belongs to this user. */
export async function requireOwnClient(tx: Db, userId: string, id: string): Promise<Client> {
  const client = await tx.client.findFirst({ where: { id, userId }, select: CLIENT_FIELDS });
  if (!client) throw new RuleError("Client not found");
  return client;
}

export function createClient(userId: string, details: ClientDetails): Promise<string> {
  return withUserLock(userId, async (tx, plan) => {
    const count = await tx.client.count({ where: { userId } });
    if (!canAddClient(plan, count)) {
      throw new RuleError(`The Free plan includes ${FREE_LIMITS.clients} clients. Upgrade to add more.`);
    }
    const { id } = await tx.client.create({ data: { ...details, userId } });
    return id;
  });
}

export async function updateClient(userId: string, id: string, details: ClientDetails): Promise<void> {
  const { count } = await db.client.updateMany({ where: { id, userId }, data: details });
  if (count === 0) throw new RuleError("Client not found");
}

export function deleteClient(userId: string, id: string): Promise<void> {
  return withUserLock(userId, async (tx) => {
    await requireOwnClient(tx, userId, id);
    const invoices = await tx.invoice.count({ where: { clientId: id } });
    if (invoices > 0) throw new RuleError("This client has invoices, so it cannot be deleted.");
    await tx.client.delete({ where: { id } });
  });
}
