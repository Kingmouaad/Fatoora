import type { Metadata } from "next";
import Link from "next/link";
import { DeadlineCard } from "@/components/dashboard/deadline-card";
import { GetStarted } from "@/components/dashboard/get-started";
import { TurnoverChart } from "@/components/dashboard/turnover-chart";
import { InvoiceTable } from "@/components/invoice/invoice-table";
import { AnimatedMoney } from "@/components/motion/animated-money";
import { Reveal } from "@/components/motion/reveal";
import { buttonClass } from "@/components/ui/button";
import { UsageBar } from "@/components/ui/usage-bar";
import { addMonths, formatDayMonth, monthOf, nextDeadline, todayInAlgiers } from "@/lib/dates";
import { FREE_LIMITS } from "@/lib/plan";
import { getAccount } from "@/server/account";
import { getTurnover, getUnpaid, listRecentInvoices } from "@/server/invoices";
import { getSeller } from "@/server/profile";
import { requireUser } from "@/server/session";

export const metadata: Metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const { id: userId } = await requireUser();
  const today = todayInAlgiers();
  const months = Array.from({ length: 6 }, (_, index) => addMonths(monthOf(today), index - 5));
  const [{ plan, usage }, turnover, unpaid, recent, seller] = await Promise.all([
    getAccount(userId),
    getTurnover(userId, months),
    getUnpaid(userId),
    listRecentInvoices(userId),
    getSeller(userId),
  ]);

  return (
    <Reveal className="mx-auto flex max-w-[1120px] flex-col gap-4">
      {(!seller || recent.length === 0) && (
        <GetStarted
          steps={[
            { done: Boolean(seller), href: "/settings", title: "Business details", text: "Your name, NIF and ANAE card. They are printed on every invoice." },
            { done: usage.clients > 0, href: "/clients", title: "First client", text: "Who you bill, and where they are." },
            { done: recent.length > 0, href: "/invoices/new", title: "First invoice", text: "The FACTURE writes itself as you type." },
          ]}
        />
      )}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_330px] lg:grid-rows-[auto_1fr] sm:max-lg:*:first:col-span-2">
        <TurnoverChart months={turnover} />
        <DeadlineCard {...nextDeadline(today)} />
        <section data-reveal className="card flex flex-col p-[18px] pb-2">
          <h2 className="text-[12.5px] text-muted">Waiting for payment</h2>
          <p className={`mt-1.5 mb-3 font-display text-[28px] leading-none font-bold whitespace-nowrap tabular-nums ${unpaid.count ? "text-warn" : ""}`}>
            <AnimatedMoney centimes={unpaid.total} />
            <span className="ml-1.5 text-sm font-semibold text-muted">DA</span>
          </p>
          {unpaid.count === 0 && <p className="pb-3 text-[13px] text-muted">Nobody owes you anything.</p>}
          <ul>
            {unpaid.latest.map((row) => (
              <li key={row.id} className="border-t border-line">
                <Link href={`/invoices/${row.id}`} className="flex min-h-11 items-center justify-between gap-3 text-[13px] hover:text-mint">
                  <span className="truncate">{row.clientName}</span>
                  <span className="text-xs whitespace-nowrap text-muted">since {formatDayMonth(row.issueDate)}</span>
                </Link>
              </li>
            ))}
          </ul>
          {unpaid.count > unpaid.latest.length && (
            <Link href="/invoices?status=SENT" className="flex min-h-11 items-center border-t border-line text-[12.5px] text-mint">
              See all {unpaid.count} →
            </Link>
          )}
        </section>
      </div>

      {plan === "FREE" && (
        <div data-reveal className="card flex items-center gap-[18px] max-sm:flex-col max-sm:items-stretch px-[18px] py-4">
          <UsageBar label="Invoices this month" used={usage.invoicesThisMonth} limit={FREE_LIMITS.invoicesPerMonth} />
          <Link href="/billing" className={`${buttonClass("soft")} py-2 text-[12.5px]`}>
            Upgrade for unlimited
          </Link>
        </div>
      )}

      <section data-reveal className="card overflow-hidden">
        <div className="flex items-center border-b border-line px-5 py-4">
          <h2 className="font-display text-[17px] font-semibold">Recent invoices</h2>
          <Link href="/invoices" className="-my-4 ml-auto py-4 text-[12.5px] font-medium text-muted hover:text-mint">
            View all →
          </Link>
        </div>
        <InvoiceTable rows={recent} emptyText="No invoices yet." />
      </section>
    </Reveal>
  );
}
