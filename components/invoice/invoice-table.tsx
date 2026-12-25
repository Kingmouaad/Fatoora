import Link from "next/link";
import { StatusPill } from "@/components/ui/status-pill";
import { formatDate } from "@/lib/dates";
import { formatMoney } from "@/lib/money";
import type { InvoiceRow } from "@/lib/types";
import { QuickPay } from "./quick-pay";

export function InvoiceTable({ rows, emptyText }: { rows: InvoiceRow[]; emptyText: string }) {
  if (rows.length === 0) {
    return (
      <div className="px-5 py-12 text-center text-muted">
        <p className="mb-3">{emptyText}</p>
        <Link href="/invoices/new" className="font-medium text-mint hover:underline">
          Create an invoice →
        </Link>
      </div>
    );
  }
  return (
    <table className="w-full border-collapse">
      <thead>
        <tr>
          <th scope="col" className="table-head text-left max-sm:pl-4">Invoice</th>
          <th scope="col" className="table-head hidden text-left sm:table-cell">Client</th>
          <th scope="col" className="table-head hidden text-left md:table-cell">Date</th>
          <th scope="col" className="table-head text-right max-sm:px-2">Amount</th>
          <th scope="col" className="table-head text-left max-sm:px-3">Status</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.id} data-reveal className="relative border-t border-white/5 hover:bg-white/2">
            <td className="px-5 py-[13px] text-[13px] max-sm:pl-4 max-sm:pr-1">
              {/* The link's ::after covers the row, so the whole row is clickable. */}
              <Link href={`/invoices/${row.id}`} className="font-mono whitespace-nowrap text-soft after:absolute after:inset-0">
                {row.number}
              </Link>
              <div className="mt-1 text-xs wrap-anywhere text-muted sm:hidden">{row.clientName}</div>
            </td>
            <td className="hidden px-5 py-[13px] text-[13.5px] wrap-anywhere sm:table-cell">{row.clientName}</td>
            <td className="hidden px-5 py-[13px] text-[13px] whitespace-nowrap text-muted md:table-cell">
              {formatDate(row.issueDate)}
            </td>
            <td className="px-5 py-[13px] text-right font-mono text-[13px] whitespace-nowrap tabular-nums max-sm:px-2">
              {formatMoney(row.total)}
            </td>
            <td className="px-5 py-[13px] max-sm:px-3">
              <div className="flex flex-wrap items-center gap-2">
                <StatusPill status={row.status} />
                {row.status === "SENT" && <QuickPay invoiceId={row.id} number={row.number} />}
              </div>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
