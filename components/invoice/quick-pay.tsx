"use client";

import { useRef } from "react";
import { changeStatusAction } from "@/actions/invoices";
import { useAction } from "@/components/ui/use-action";

/** "Mark paid" inside an invoice row, above the link that covers the row. */
export function QuickPay({ invoiceId, number }: { invoiceId: string; number: string }) {
  const button = useRef<HTMLButtonElement>(null);
  const { run, pending, error } = useAction(changeStatusAction, () => {
    // The button is about to disappear: keep the keyboard on this row.
    button.current?.closest("tr")?.querySelector("a")?.focus();
  });
  return (
    <>
      <button
        ref={button}
        type="button"
        disabled={pending}
        aria-label={`Mark ${number} as paid`}
        onClick={() => run({ id: invoiceId, status: "PAID" })}
        className="relative z-10 rounded-lg border border-accent/40 bg-accent/10 px-2.5 py-1 text-xs font-semibold whitespace-nowrap text-mint transition hover:bg-accent/25 disabled:opacity-60 max-sm:min-h-11"
      >
        {pending ? "Saving…" : "Mark paid"}
      </button>
      {error && (
        <span role="alert" className="text-xs text-danger">
          {error}
        </span>
      )}
    </>
  );
}
