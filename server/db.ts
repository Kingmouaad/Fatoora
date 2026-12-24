import "server-only";
import { PrismaPg } from "@prisma/adapter-pg";
import { type Prisma, PrismaClient } from "@/generated/prisma/client";

// `next dev` reloads modules on every edit. Keeping one client on globalThis
// avoids opening a new pool of connections each time.
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const db =
  globalForPrisma.prisma ??
  new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = db;

/** Either the normal client or a transaction: read helpers accept both. */
export type Db = Prisma.TransactionClient;
