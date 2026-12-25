import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { InvoiceDocument } from "@/components/invoice/invoice-document";
import { InvoiceEditor } from "@/components/invoice/invoice-editor";
import type { StampStatus } from "@/components/invoice/stamp";
import { StatusActions } from "@/components/invoice/status-actions";
import { Reveal } from "@/components/motion/reveal";
import { buttonClass } from "@/components/ui/button";
import { StatusPill } from "@/components/ui/status-pill";
import type { InvoiceDetails } from "@/lib/types";
import { getAccount } from "@/server/account";
import { listClients } from "@/server/clients";
import { getInvoice } from "@/server/invoices";
import { requireUser } from "@/server/session";

export const metadata: Metadata = { title: "Invoice" };

export default async function InvoicePage({ params, searchParams }: PageProps<"/invoices/[id]">) {
  const { id: userId } = await requireUser();
  const invoice = await getInvoice(userId, (await params).id);
  if (!invoice) notFound();
  return invoice.status === "DRAFT" ? (
    <DraftInvoice userId={userId} invoice={invoice} justSaved={"saved" in (await searchParams)} />
  ) : (
    <IssuedInvoice userId={userId} invoice={invoice} status={invoice.status} />
  );
}

type Props = { userId: string; invoice: InvoiceDetails };

async function DraftInvoice({ userId, invoice, justSaved }: Props & { justSaved: boolean }) {
  const clients = await listClients(userId);
  return (
    <Reveal className="mx-auto max-w-[1240px]">
      <InvoiceEditor
        invoiceId={invoice.id}
        number={invoice.number}
        initial={{
          clientId: invoice.clientId,
          issueDate: invoice.issueDate,
          lines: invoice.lines,
        }}
        justSaved={justSaved}
        clients={clients}
        seller={invoice.seller}
      />
      <div className="mt-4 w-fit">
        <StatusActions invoiceId={invoice.id} status={invoice.status} />
      </div>
    </Reveal>
  );
}

async function IssuedInvoice({ userId, invoice, status }: Props & { status: StampStatus }) {
  const { plan } = await getAccount(userId);
  const isPro = plan === "PRO";
  return (
    <Reveal className="mx-auto grid max-w-[1000px] items-start gap-6 lg:grid-cols-[minmax(0,1fr)_230px]">
      <aside data-reveal className="card flex flex-col gap-4 p-[18px] lg:order-2">
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-[13px] text-soft">{invoice.number}</span>
          <StatusPill status={status} />
        </div>
        <Link
          href={isPro ? `/invoices/${invoice.id}/print` : "/billing"}
          target={isPro ? "_blank" : undefined}
          className={buttonClass("soft")}
        >
          {isPro ? "Export PDF" : "Export PDF · Pro"}
        </Link>
        <Link href={`/invoices/new?from=${invoice.id}`} className={buttonClass("ghost")}>
          Use as template
        </Link>
        <StatusActions invoiceId={invoice.id} status={status} />
      </aside>
      <div data-reveal>
        <InvoiceDocument {...invoice} stamp={status} />
      </div>
    </Reveal>
  );
}
