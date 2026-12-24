import "server-only";
import type { Seller } from "@/lib/types";
import { type Db, db } from "./db";

export function getSeller(userId: string, tx: Db = db): Promise<Seller | null> {
  return tx.businessProfile.findUnique({ where: { userId }, omit: { userId: true } });
}

export async function saveSeller(userId: string, seller: Seller): Promise<void> {
  await db.businessProfile.upsert({
    where: { userId },
    create: { userId, ...seller },
    update: seller,
  });
}
