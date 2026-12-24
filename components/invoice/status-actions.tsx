"use client";

import { changeStatusAction } from "@/actions/invoices";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { useAction } from "@/components/ui/use-action";
import { canMoveTo, type InvoiceStatus } from "@/lib/invoice-status";

type StatusActionsProps = { invoiceId: string; status: InvoiceStatus };

/** Shows only the moves the status rules allow. The server checks them again. */
export function StatusActions({ invoiceId, status }: StatusActionsProps) {
  const { run, pending, error } = useAction(changeStatusAction);
  const move = (to: InvoiceStatus) => run({ id: invoiceId, status: to });

  return (
    <div className="flex flex-col gap-2.5">
      {canMoveTo(status, "PAID") && (
        <Button disabled={pending} onClick={() => move("PAID")}>
          Mark as paid
        </Button>
      )}
      {status === "PAID" && (
        <Button variant="ghost" disabled={pending} onClick={() => move("SENT")}>
          Mark as unpaid
        </Button>
      )}
      {canMoveTo(status, "CANCELLED") && (
        <Button
          variant="danger"
          disabled={pending}
          onClick={() => {
            if (window.confirm("Cancel this invoice? Its number stays used and this cannot be undone.")) move("CANCELLED");
          }}
        >
          {status === "DRAFT" ? "Cancel draft" : "Cancel invoice"}
        </Button>
      )}
      {error && <Notice tone="error">{error}</Notice>}
    </div>
  );
}
