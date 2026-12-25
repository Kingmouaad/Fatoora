import type { Metadata } from "next";
import { UpgradeCard } from "@/components/billing/upgrade-card";
import { InvoiceEditor } from "@/components/invoice/invoice-editor";
import { Reveal } from "@/components/motion/reveal";
import { EmptyState } from "@/components/ui/empty-state";
import { todayInAlgiers } from "@/lib/dates";
import { canCreateInvoice, FREE_LIMITS } from "@/lib/plan";
import { getAccount } from "@/server/account";
import { listClients } from "@/server/clients";
import { getInvoice, previewNextNumber } from "@/server/invoices";
import { getSeller } from "@/server/profile";
import { requireUser } from "@/server/session";

export const metadata: Metadata = { title: "New invoice" };

export default async function NewInvoicePage({ searchParams }: PageProps<"/invoices/new">) {
  const { id: userId } = await requireUser();
  const today = todayInAlgiers();
  const { from } = await searchParams;
  const [{ plan, usage }, clients, seller, number, template] = await Promise.all([
    getAccount(userId),
    listClients(userId),
    getSeller(userId),
    previewNextNumber(userId, Number(today.slice(0, 4))),
    typeof from === "string" ? getInvoice(userId, from) : null,
  ]);

  if (!canCreateInvoice(plan, usage.invoicesThisMonth)) {
    return (
      <UpgradeCard title="You have used your free invoices">
        The Free plan includes {FREE_LIMITS.invoicesPerMonth} invoices a month. Pro has no limit.
      </UpgradeCard>
    );
  }
  if (clients.length === 0) {
    return (
      <EmptyState title="Add a client first" href="/clients" action="Go to clients">
        An invoice needs someone to bill.
      </EmptyState>
    );
  }
  return (
    <Reveal className="mx-auto max-w-[1240px]">
      <InvoiceEditor
        key={template?.id}
        invoiceId={null}
        number={number}
        initial={{
          clientId: template?.clientId ?? clients[0].id,
          issueDate: today,
          lines: template?.lines ?? [],
        }}
        clients={clients}
        seller={seller}
      />
    </Reveal>
  );
}
