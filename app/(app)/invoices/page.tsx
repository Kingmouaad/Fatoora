import type { Metadata } from "next";
import Link from "next/link";
import { InvoiceTable } from "@/components/invoice/invoice-table";
import { Reveal } from "@/components/motion/reveal";
import { buttonClass } from "@/components/ui/button";
import { INVOICE_STATUSES, type InvoiceStatus, STATUS_LABELS } from "@/lib/invoice-status";
import { listInvoices } from "@/server/invoices";
import { requireUser } from "@/server/session";

export const metadata: Metadata = { title: "Invoices" };

function href(status: InvoiceStatus | undefined, page = 1) {
  const query = new URLSearchParams();
  if (status) query.set("status", status);
  if (page > 1) query.set("page", String(page));
  return `/invoices?${query}`;
}

export default async function InvoicesPage({ searchParams }: PageProps<"/invoices">) {
  const { id: userId } = await requireUser();
  const params = await searchParams;
  // The URL is user input: anything unexpected falls back to "all, first page".
  const status = INVOICE_STATUSES.find((value) => value === params.status);
  const page = Math.min(10_000, Math.max(1, Math.floor(Number(params.page)) || 1));
  const { rows, pageCount } = await listInvoices(userId, status, page);

  return (
    <Reveal className="mx-auto max-w-[1120px]">
      <nav aria-label="Filter by status" className="mb-4 flex gap-1.5 overflow-x-auto p-1">
        {[undefined, ...INVOICE_STATUSES].map((value) => (
          <Link
            key={value ?? "all"}
            href={href(value)}
            aria-current={value === status ? "page" : undefined}
            className={`rounded-lg px-3 py-1.5 text-[13px] font-medium max-sm:py-3.5 ${value === status ? "bg-accent/18 text-ink" : "text-muted hover:bg-white/5"}`}
          >
            {value ? STATUS_LABELS[value] : "All"}
          </Link>
        ))}
      </nav>
      <section data-reveal className="card overflow-hidden">
        <InvoiceTable rows={rows} emptyText={status ? "No invoices with this status." : "No invoices yet."} />
      </section>
      {pageCount > 1 && (
        <nav aria-label="Pages" className="mt-4 flex items-center justify-end gap-3 text-[13px] text-muted">
          {page > 1 && (
            <Link href={href(status, page - 1)} className={buttonClass("ghost")}>
              ← Newer
            </Link>
          )}
          Page {page} of {pageCount}
          {page < pageCount && (
            <Link href={href(status, page + 1)} className={buttonClass("ghost")}>
              Older →
            </Link>
          )}
        </nav>
      )}
    </Reveal>
  );
}
