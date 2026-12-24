import { z } from "zod";
import { calculateTotals } from "./invoice-math";
import { parseHundredths } from "./money";

const text = (label: string, max: number) =>
  z.string().trim().min(1, `${label} is required`).max(max, `${label} is too long`);
const optionalText = (max: number) => z.string().trim().max(max, "Too long");
const optionalEmail = z.union([z.literal(""), z.email("Enter a valid email")]);
const nif = z.string().trim().regex(/^\d{15}$/, "The NIF is 15 digits");

export const clientSchema = z.object({
  name: text("Name", 120),
  nif: z.union([z.literal(""), nif]),
  nis: optionalText(20),
  address: optionalText(200),
  email: optionalEmail,
  phone: optionalText(30),
});

export const sellerSchema = z.object({
  name: text("Business name", 120),
  nif,
  nis: text("NIS", 20),
  anae: text("ANAE card number", 30),
  address: text("Address", 200),
  email: optionalEmail,
  phone: optionalText(30),
});

/** Turns the text of a number input into an integer number of hundredths. */
const hundredths = (label: string, min: number, max: number) =>
  z.string().transform((value, ctx) => {
    const parsed = parseHundredths(value);
    if (parsed === null || parsed < min || parsed > max) {
      ctx.addIssue({ code: "custom", message: `${label} is not valid` });
      return z.NEVER;
    }
    return parsed;
  });

// These caps keep quantity * price below Number.MAX_SAFE_INTEGER, so integer maths stays exact.
const MAX_QUANTITY = 10_000_00;
const MAX_UNIT_PRICE = 10_000_000_00;

export const invoiceSchema = z.object({
  clientId: z.string().min(1, "Choose a client"),
  issueDate: z.iso
    .date("Enter a valid date")
    .refine((date) => date >= "2000-01-01" && date <= "2099-12-31", "Enter a valid date"),
  lines: z
    .array(
      z.object({
        description: text("Description", 200),
        quantity: hundredths("Quantity", 1, MAX_QUANTITY),
        unitPrice: hundredths("Unit price", 0, MAX_UNIT_PRICE),
      }),
    )
    .min(1, "Add at least one line")
    .max(50, "An invoice can have at most 50 lines")
    .refine((lines) => calculateTotals(lines).total > 0, "The total must be more than zero"),
});

export const monthSchema = z.string().regex(/^20\d{2}-(0[1-9]|1[0-2])$/);
export const planSchema = z.enum(["FREE", "PRO"]);

/** What the editor sends: number fields are still text. No totals, on purpose. */
export type InvoiceFormValues = z.input<typeof invoiceSchema>;
/** What the server works with after validation. */
export type InvoiceInput = z.output<typeof invoiceSchema>;
