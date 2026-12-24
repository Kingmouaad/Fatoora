import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { InvoiceDocument } from "@/components/invoice/invoice-document";
import { PrintButton } from "@/components/invoice/print-button";
import { buttonClass } from "@/components/ui/button";
import { getAccount } from "@/server/account";
import { getInvoice } from "@/server/invoices";
import { requireUser } from "@/server/session";

type Props = PageProps<"/invoices/[id]/print">;

/** Browsers suggest the page title as the PDF file name. */
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id: userId } = await requireUser();
  const invoice = await getInvoice(userId, (await params).id);
  return { title: { absolute: invoice?.number ?? "Invoice" } };
}

export default async function PrintPage({ params }: Props) {
  const { id: userId } = await requireUser();
  const [{ plan }, invoice] = await Promise.all([getAccount(userId), getInvoice(userId, (await params).id)]);
  if (!invoice) notFound();
  if (plan !== "PRO") redirect("/billing");
  if (invoice.status === "DRAFT") redirect(`/invoices/${invoice.id}`);

  return (
    <main className="mx-auto max-w-[820px] p-4 sm:p-8 print:max-w-none print:p-0">
      <div className="mb-5 flex flex-wrap items-center gap-3 print:hidden">
        <PrintButton />
        <Link href={`/invoices/${invoice.id}`} className={buttonClass("ghost")}>
          Back to invoice
        </Link>
        <p className="text-[13px] text-muted">In the print window, choose “Save as PDF”.</p>
      </div>
      <InvoiceDocument {...invoice} cancelled={invoice.status === "CANCELLED"} />
    </main>
  );
}
