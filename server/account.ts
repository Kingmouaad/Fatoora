import "server-only";
import { cache } from "react";
import { monthInstants, monthOf, todayInAlgiers } from "@/lib/dates";
import type { Plan, Usage } from "@/lib/plan";
import { type Db, db } from "./db";

/**
 * Runs `work` in a transaction that first locks the user's row. Two requests
 * from the same user therefore run one after the other, so "count, then insert"
 * cannot be raced. Different users do not wait for each other.
 */
export function withUserLock<T>(userId: string, work: (tx: Db, plan: Plan) => Promise<T>): Promise<T> {
  return db.$transaction(
    async (tx) => {
      const [user] = await tx.$queryRaw<{ plan: Plan }[]>`
        SELECT plan::text AS plan FROM "user" WHERE id = ${userId} FOR NO KEY UPDATE`;
      if (!user) throw new Error("User not found");
      return work(tx, user.plan);
    },
    { maxWait: 10_000, timeout: 10_000 },
  );
}

/** Counts creation time, not the issue date, so backdating does not avoid the limit. */
export function countInvoicesThisMonth(tx: Db, userId: string): Promise<number> {
  const { from, to } = monthInstants(monthOf(todayInAlgiers()));
  return tx.invoice.count({ where: { userId, createdAt: { gte: from, lt: to } } });
}

export const getAccount = cache(async (userId: string): Promise<{ plan: Plan; usage: Usage }> => {
  const [{ plan }, invoicesThisMonth, clients] = await Promise.all([
    db.user.findUniqueOrThrow({ where: { id: userId }, select: { plan: true } }),
    countInvoicesThisMonth(db, userId),
    db.client.count({ where: { userId } }),
  ]);
  return { plan, usage: { invoicesThisMonth, clients } };
});

/** Demo only: no payment provider is connected, so changing plan is just this update. */
export async function setPlan(userId: string, plan: Plan): Promise<void> {
  await db.user.update({ where: { id: userId }, data: { plan } });
}
