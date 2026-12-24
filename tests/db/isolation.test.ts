import "dotenv/config";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { after, before, test } from "node:test";
import { invoiceSchema } from "@/lib/schemas";
import { setPlan } from "@/server/account";
import { createClient, deleteClient, updateClient } from "@/server/clients";
import { db } from "@/server/db";
import { changeStatus, getInvoice, saveInvoice } from "@/server/invoices";
import { saveSeller } from "@/server/profile";

// These rules depend on Postgres locks, so a test with a fake database would prove nothing.

const alice = `test-${randomUUID()}`;
const bob = `test-${randomUUID()}`;
const details = { name: "Client", nif: "", nis: "", address: "Oran", email: "", phone: "" };
const seller = { ...details, name: "Studio", nif: "0".repeat(15), nis: "0", anae: "AE-0" };
let clientId: string;

const input = (overrides = {}) =>
  invoiceSchema.parse({
    clientId,
    issueDate: "2026-07-14",
    lines: [{ description: "Site", quantity: "1", unitPrice: "1000" }],
    ...overrides,
  });
const fulfilled = (results: PromiseSettledResult<unknown>[]) =>
  results.filter((result) => result.status === "fulfilled").length;

before(async () => {
  await db.user.createMany({
    data: [alice, bob].map((id) => ({ id, name: id, email: `${id}@example.com` })),
  });
  clientId = await createClient(alice, details);
});

after(async () => {
  await db.user.deleteMany({ where: { id: { in: [alice, bob] } } });
  await db.$disconnect();
});

test("10 clients at once on Free: only 3 exist", async () => {
  const results = await Promise.allSettled(Array.from({ length: 10 }, () => createClient(alice, details)));
  assert.equal(fulfilled(results), 2); // one was created in before()
});

test("12 invoices at once on Free: only 5 are created", async () => {
  const results = await Promise.allSettled(
    Array.from({ length: 12 }, () => saveInvoice(alice, null, input(), false)),
  );
  assert.equal(fulfilled(results), 5);
});

test("on Pro, numbers created at once have no gap and no duplicate", async () => {
  await setPlan(alice, "PRO");
  await Promise.all(Array.from({ length: 15 }, () => saveInvoice(alice, null, input(), false)));
  const rows = await db.invoice.findMany({ where: { userId: alice }, orderBy: { sequence: "asc" } });
  assert.deepEqual(rows.map((row) => row.sequence), Array.from({ length: 20 }, (_, i) => i + 1));
});

test("issuing needs a profile, rolls back without it, then freezes the details", async () => {
  await assert.rejects(saveInvoice(alice, null, input(), true), /business details/);
  assert.equal(await db.invoice.count({ where: { userId: alice } }), 20);

  await saveSeller(alice, seller);
  const id = await saveInvoice(alice, null, input(), true);
  await updateClient(alice, clientId, { ...details, name: "Renamed" });
  await saveSeller(alice, { ...seller, name: "Renamed" });

  const invoice = await getInvoice(alice, id);
  assert.equal(invoice?.client.name, "Client");
  assert.equal(invoice?.seller?.name, "Studio");
  assert.equal(invoice?.totals.total, 101_000);
  await assert.rejects(saveInvoice(alice, id, input(), false), /Only drafts/);
  await assert.rejects(deleteClient(alice, clientId), /has invoices/);
});

test("bob cannot read or change what alice owns", async () => {
  const { id } = await db.invoice.findFirstOrThrow({ where: { userId: alice } });
  assert.equal(await getInvoice(bob, id), null);
  await assert.rejects(changeStatus(bob, id, "CANCELLED"), /not found/);
  await assert.rejects(saveInvoice(bob, id, input(), false), /not found/);
  await assert.rejects(saveInvoice(bob, null, input(), false), /not found/);
  await assert.rejects(updateClient(bob, clientId, details), /not found/);
  await assert.rejects(deleteClient(bob, clientId), /not found/);
});
