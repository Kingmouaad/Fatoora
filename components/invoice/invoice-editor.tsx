"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { saveInvoiceAction } from "@/actions/invoices";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { ClockIcon } from "@/components/ui/icons";
import { Notice } from "@/components/ui/notice";
import { useAction } from "@/components/ui/use-action";
import { calculateTotals, lineTotal } from "@/lib/invoice-math";
import { formatMoney, parseHundredths } from "@/lib/money";
import type { Client, Seller } from "@/lib/types";
import { InvoiceDocument } from "./invoice-document";
import { type EditableLine, LineItemsEditor } from "./line-items-editor";
import { TotalsSummary } from "./totals-summary";

type InvoiceEditorProps = {
  /** null = not saved yet */
  invoiceId: string | null;
  number: string;
  initial: { clientId: string; issueDate: string; lines: EditableLine[] };
  clients: Client[];
  seller: Seller | null;
};

export function InvoiceEditor({ invoiceId, number, initial, clients, seller }: InvoiceEditorProps) {
  const router = useRouter();
  const [form, setForm] = useState(initial);
  const [saved, setSaved] = useState(false);
  const { run, pending, error, fieldErrors } = useAction(saveInvoiceAction, (id) => {
    setSaved(true);
    if (!invoiceId) router.replace(`/invoices/${id}`);
  });

  // Everything below is derived from the form on each render: there is no second copy to keep in sync.
  const lines = form.lines.map((line) => ({
    description: line.description,
    quantity: parseHundredths(line.quantity) ?? 0,
    unitPrice: parseHundredths(line.unitPrice) ?? 0,
  }));
  const totals = calculateTotals(lines);
  const client = clients.find(({ id }) => id === form.clientId) ?? null;
  // The number carries the year, and the server picks the final one while saving.
  const keepsYear = form.issueDate.slice(0, 4) === initial.issueDate.slice(0, 4);
  const shownNumber = invoiceId || keepsYear ? number : "Assigned when saved";

  function change(next: Partial<typeof form>) {
    setForm({ ...form, ...next });
    setSaved(false);
  }

  function save(issue: boolean) {
    run({
      id: invoiceId,
      issue,
      clientId: form.clientId,
      issueDate: form.issueDate,
      lines: form.lines.map(({ description, quantity, unitPrice }) => ({ description, quantity, unitPrice })),
    });
  }

  return (
    <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
      <form
        data-reveal
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          save(false);
        }}
        className="card p-4 sm:p-[22px]"
      >
        <h2 className="mb-[18px] text-[14.5px] font-semibold">Invoice details</h2>
        <div className="mb-3.5 grid gap-3.5 sm:grid-cols-2">
          <Field label="Invoice number" value={shownNumber} readOnly className="font-mono text-muted" />
          <Field
            label="Issue date"
            type="date"
            value={form.issueDate}
            onChange={(event) => change({ issueDate: event.target.value })}
            error={fieldErrors.issueDate}
          />
        </div>
        <label className="mb-5 block">
          <span className="mb-1.5 block text-xs text-muted">Client</span>
          <select
            value={form.clientId}
            onChange={(event) => change({ clientId: event.target.value })}
            aria-invalid={fieldErrors.clientId ? true : undefined}
            className="field"
          >
            {clients.map(({ id, name }) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </select>
        </label>

        <LineItemsEditor
          lines={form.lines}
          lineTotals={lines.map((line) => formatMoney(lineTotal(line)))}
          errors={fieldErrors}
          onChange={(next) => change({ lines: next })}
        />
        <TotalsSummary {...totals} />

        <div className="mt-5 flex flex-col gap-3">
          {error && <Notice tone="error">{error}</Notice>}
          {!seller && (
            <Notice>
              Add your{" "}
              <Link href="/settings" className="font-semibold underline">
                business details
              </Link>{" "}
              to issue invoices. You can already save a draft.
            </Notice>
          )}
          <div className="flex gap-2.5">
            <Button type="submit" variant="ghost" disabled={pending} className="flex-1">
              {pending ? "Saving…" : "Save draft"}
            </Button>
            <Button onClick={() => save(true)} disabled={pending || !seller} className="flex-1">
              Issue invoice
            </Button>
          </div>
          <p aria-live="polite" className="text-xs text-faint">
            {saved
              ? "✓ Draft saved."
              : "Issuing locks the invoice and keeps today's seller and client details on it. Fatoora does not email it: you send it yourself."}
          </p>
        </div>
      </form>

      <section data-reveal aria-label="Live preview" className="xl:sticky xl:top-[100px]">
        <p className="mb-2.5 flex items-center gap-2 text-xs text-faint">
          <ClockIcon size={14} />
          Live preview — this is what your client receives
        </p>
        <InvoiceDocument
          number={shownNumber}
          issueDate={form.issueDate}
          seller={seller}
          client={client}
          lines={lines}
          totals={totals}
        />
      </section>
    </div>
  );
}
