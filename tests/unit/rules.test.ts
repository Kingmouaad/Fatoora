import assert from "node:assert/strict";
import { test } from "node:test";
import { addMonths, formatDate, formatDayMonth, formatMonth, monthInstants, nextDeadline, todayInAlgiers } from "@/lib/dates";
import { canMoveTo, invoiceNumber } from "@/lib/invoice-status";
import { canAddClient, canCreateInvoice } from "@/lib/plan";
import { clientSchema, invoiceSchema } from "@/lib/schemas";
import { turnoverByMonth } from "@/lib/turnover";

test("the day and month change at midnight in Algiers, not in UTC", () => {
  assert.equal(todayInAlgiers(new Date("2026-12-31T22:59:59Z")), "2026-12-31");
  assert.equal(todayInAlgiers(new Date("2026-12-31T23:00:00Z")), "2027-01-01");
  assert.equal(monthInstants("2027-01").from.toISOString(), "2026-12-31T23:00:00.000Z");
});

test("the deadline is the next 20th", () => {
  assert.deepEqual(nextDeadline("2026-07-14"), { date: "2026-07-20", daysLeft: 6 });
  assert.deepEqual(nextDeadline("2026-07-19"), { date: "2026-07-20", daysLeft: 1 });
  assert.deepEqual(nextDeadline("2026-07-20"), { date: "2026-08-20", daysLeft: 31 });
  assert.deepEqual(nextDeadline("2026-12-24"), { date: "2027-01-20", daysLeft: 27 });
  assert.equal(addMonths("2026-01", -1), "2025-12");
  assert.equal(formatDate("2026-09-05"), "05 Sep 2026");
  assert.equal(formatDayMonth("2026-07-05"), "5 Jul");
  assert.equal(formatMonth("2026-12"), "December 2026");
});

test("free plan limits", () => {
  assert.equal(canCreateInvoice("FREE", 4), true);
  assert.equal(canCreateInvoice("FREE", 5), false);
  assert.equal(canCreateInvoice("PRO", 500), true);
  assert.equal(canAddClient("FREE", 2), true);
  assert.equal(canAddClient("FREE", 3), false);
});

test("an issued invoice never goes back to draft", () => {
  assert.equal(canMoveTo("DRAFT", "SENT"), true);
  assert.equal(canMoveTo("DRAFT", "PAID"), false);
  for (const status of ["SENT", "PAID", "CANCELLED"] as const) {
    assert.equal(canMoveTo(status, "DRAFT"), false);
  }
  assert.equal(invoiceNumber(2026, 14), "FAC-2026-014");
});

test("server validation converts text to integers and drops client totals", () => {
  const parsed = invoiceSchema.parse({
    clientId: "c1",
    issueDate: "2026-07-14",
    lines: [{ description: " Site ", quantity: "1.5", unitPrice: "100.10" }],
    total: 1,
  });
  assert.deepEqual(parsed.lines, [{ description: "Site", quantity: 150, unitPrice: 10_010 }]);
  assert.equal("total" in parsed, false);
});

test("server validation rejects bad input", () => {
  const line = { description: "Site", quantity: "1", unitPrice: "100" };
  const base = { clientId: "c1", issueDate: "2026-07-14", lines: [line] };
  const bad = [
    { ...base, issueDate: "2026-02-31" },
    { ...base, lines: [] },
    { ...base, lines: [{ ...line, quantity: "0" }] },
    { ...base, lines: [{ ...line, unitPrice: "-5" }] },
    { ...base, lines: [{ ...line, unitPrice: "0" }] },
  ];
  for (const input of bad) assert.equal(invoiceSchema.safeParse(input).success, false);
  assert.equal(
    clientSchema.safeParse({ name: "A", nif: "123", nis: "", address: "", email: "", phone: "" }).success,
    false,
  );
});

test("turnover is grouped by issue month, and empty months stay", () => {
  const invoice = (id: string, issueDate: string, status: "SENT" | "PAID") => ({ id, issueDate, status, total: 1_000 });
  const months = turnoverByMonth(
    [invoice("a", "2026-12-01", "SENT"), invoice("b", "2026-12-31", "PAID"), invoice("c", "2026-10-31", "PAID")],
    ["2026-10", "2026-11", "2026-12"],
  );
  assert.deepEqual(months.map(({ total }) => total), [1_000, 0, 2_000]);
  assert.deepEqual(months.map(({ unpaid }) => unpaid), [0, 0, 1]);
  assert.deepEqual(months[2].sheets.map(({ id }) => id), ["a", "b"]); // order kept: the first one is the top of the pile
});
