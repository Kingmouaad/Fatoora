import "dotenv/config";
import { randomUUID } from "node:crypto";
import { hashPassword } from "better-auth/crypto";
import { addMonths, monthOf, toDbDate, todayInAlgiers } from "@/lib/dates";
import { calculateTotals } from "@/lib/invoice-math";
import type { InvoiceStatus } from "@/lib/invoice-status";
import type { ClientDetails, InvoiceLine, Seller } from "@/lib/types";
import { db } from "@/server/db";

// Every person, company and number here is invented. Only the demo user is
// deleted and recreated, so running the seed twice is safe.
const DEMO = { email: "demo@fatoora.example", password: "demo-fatoora", name: "Amine Belkacem" };

const seller: Seller = {
  name: "Amine Belkacem — Studio Web",
  nif: "000000000000000",
  nis: "000000000000",
  anae: "AE-00-0000000",
  address: "1 Rue de l'Exemple, Alger 16000",
  email: "amine@studio.example",
  phone: "+213 000 00 00 00",
};

const clients: ClientDetails[] = [
  { name: "Atlas Digital", nif: "000000000000001", nis: "0000000001", email: "contact@atlas.example", phone: "+213 000 00 00 01", address: "1 Rue Fictive, Hydra, Alger" },
  { name: "Numidia Technologies", nif: "000000000000002", nis: "0000000002", email: "billing@numidia.example", phone: "+213 000 00 00 02", address: "2 Rue Fictive, Sidi Abdellah, Alger" },
  { name: "Casbah Média", nif: "000000000000003", nis: "0000000003", email: "media@casbah.example", phone: "+213 000 00 00 03", address: "3 Rue Fictive, Bir Mourad Raïs" },
  { name: "Café Constantine", nif: "000000000000004", nis: "0000000004", email: "gerant@cafe.example", phone: "+213 000 00 00 04", address: "4 Rue Fictive, Constantine" },
  { name: "Boutique El Djazaïr", nif: "000000000000005", nis: "0000000005", email: "hello@boutique.example", phone: "+213 000 00 00 05", address: "5 Rue Fictive, Oran" },
];

const line = (description: string, dinars: number, count = 1): InvoiceLine => ({
  description,
  quantity: count * 100,
  unitPrice: dinars * 100,
});

type SeedInvoice = { monthsAgo: number; day: number; client: number; status: InvoiceStatus; lines: InvoiceLine[] };

/** Oldest first, so the numbers follow the dates. Dates are relative to today. */
const invoices: SeedInvoice[] = [
  { monthsAgo: 4, day: 6, client: 0, status: "PAID", lines: [line("Audit technique", 120000)] },
  { monthsAgo: 4, day: 18, client: 1, status: "PAID", lines: [line("Développement API", 45000, 4)] },
  { monthsAgo: 3, day: 3, client: 1, status: "PAID", lines: [line("Développement API", 45000, 3)] },
  { monthsAgo: 3, day: 21, client: 2, status: "PAID", lines: [line("Campagne newsletter", 60000)] },
  { monthsAgo: 2, day: 9, client: 4, status: "PAID", lines: [line("Boutique en ligne", 48000)] },
  { monthsAgo: 2, day: 15, client: 0, status: "PAID", lines: [line("Refonte intranet", 85000, 2)] },
  { monthsAgo: 2, day: 27, client: 3, status: "PAID", lines: [line("Menu numérique", 48000)] },
  { monthsAgo: 1, day: 11, client: 2, status: "PAID", lines: [line("Montage vidéo", 30000, 4)] },
  { monthsAgo: 1, day: 20, client: 1, status: "CANCELLED", lines: [line("Formation équipe", 33000, 2)] },
  { monthsAgo: 1, day: 28, client: 0, status: "PAID", lines: [line("Tableau de bord", 210000)] },
  { monthsAgo: 0, day: 2, client: 1, status: "PAID", lines: [line("Application mobile, lot 1", 144000)] },
  { monthsAgo: 0, day: 5, client: 2, status: "PAID", lines: [line("Site événementiel", 90000)] },
  { monthsAgo: 0, day: 9, client: 4, status: "SENT", lines: [line("Refonte fiche produit", 48000)] },
  {
    monthsAgo: 0,
    day: 14,
    client: 3,
    status: "DRAFT",
    lines: [
      line("Développement site vitrine", 85000),
      line("Intégration paiement CIB", 35000),
      line("Maintenance mensuelle (forfait)", 8000, 3),
    ],
  },
];

const today = todayInAlgiers();

/** Early in a month, later days have not happened yet: use today instead. */
function dateOf({ monthsAgo, day }: SeedInvoice): string {
  const date = `${addMonths(monthOf(today), -monthsAgo)}-${String(day).padStart(2, "0")}`;
  return date > today ? today : date;
}

async function main() {
  await db.user.deleteMany({ where: { email: DEMO.email } });

  const user = await db.user.create({
    data: { id: randomUUID(), name: DEMO.name, email: DEMO.email, businessProfile: { create: seller } },
  });
  await db.account.create({
    data: {
      id: randomUUID(),
      userId: user.id,
      accountId: user.id,
      providerId: "credential",
      password: await hashPassword(DEMO.password),
    },
  });

  const clientIds: string[] = [];
  for (const client of clients) {
    clientIds.push((await db.client.create({ data: { ...client, userId: user.id } })).id);
  }

  const lastSequence = new Map<number, number>();
  for (const invoice of invoices) {
    const date = dateOf(invoice);
    const year = Number(date.slice(0, 4));
    const sequence = (lastSequence.get(year) ?? 0) + 1;
    lastSequence.set(year, sequence);
    await db.invoice.create({
      data: {
        userId: user.id,
        clientId: clientIds[invoice.client],
        year,
        sequence,
        status: invoice.status,
        issueDate: toDbDate(date),
        createdAt: new Date(`${date}T00:00:00+01:00`),
        ...calculateTotals(invoice.lines),
        ...(invoice.status !== "DRAFT" && {
          sellerSnapshot: seller,
          clientSnapshot: clients[invoice.client],
        }),
        lines: { create: invoice.lines.map((item, position) => ({ ...item, position })) },
      },
    });
  }
  console.log(`Seeded ${invoices.length} invoices. Sign in with ${DEMO.email} / ${DEMO.password}`);
}

main().finally(() => db.$disconnect());
