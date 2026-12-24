import assert from "node:assert/strict";
import { test } from "node:test";
import { calculateTotals, droitDeTimbre, lineTotal } from "@/lib/invoice-math";
import { formatMoney, formatQuantity, hundredthsToInput, parseHundredths } from "@/lib/money";

test("parses typed amounts without floats", () => {
  assert.equal(parseHundredths("85000"), 8_500_000);
  assert.equal(parseHundredths("85 000,5"), 8_500_050);
  assert.equal(parseHundredths("0.29"), 29); // 0.29 * 100 is 28.999… with floats
  for (const bad of ["", "abc", "-5", "1.234", "1e5", "1.2.3"]) {
    assert.equal(parseHundredths(bad), null, bad);
  }
});

test("formats amounts and quantities", () => {
  assert.equal(formatMoney(14_544_000), "145 440,00");
  assert.equal(formatMoney(5), "0,05");
  assert.equal(formatMoney(100_000_000_00), "100 000 000,00");
  assert.equal(formatQuantity(150), "1,5");
  assert.equal(hundredthsToInput(8_500_050), "85000.50");
  assert.equal(hundredthsToInput(300), "3");
});

test("calculates the invoice shown in the design", () => {
  const totals = calculateTotals([
    { quantity: 100, unitPrice: 8_500_000 },
    { quantity: 100, unitPrice: 3_500_000 },
    { quantity: 300, unitPrice: 800_000 },
  ]);
  assert.deepEqual(totals, { subtotal: 14_400_000, timbre: 144_000, total: 14_544_000 });
});

test("rounds the timbre to the nearest whole dinar", () => {
  assert.equal(droitDeTimbre(4_900), 0); // 0.49 DA
  assert.equal(droitDeTimbre(5_000), 100); // 0.50 DA
  assert.equal(droitDeTimbre(20_792_100), 207_900);
});

test("rounds a line to the nearest centime", () => {
  assert.equal(lineTotal({ quantity: 33, unitPrice: 101 }), 33);
  assert.equal(lineTotal({ quantity: 50, unitPrice: 101 }), 51);
});
