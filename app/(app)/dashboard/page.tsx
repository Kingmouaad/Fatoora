import type { Metadata } from "next";
import Link from "next/link";
import { InvoiceTable } from "@/components/invoice/invoice-table";
import { AnimatedMoney } from "@/components/motion/animated-money";
import { Reveal } from "@/components/motion/reveal";
import { buttonClass } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { StatCard } from "@/components/ui/stat-card";
import { UsageBar } from "@/components/ui/usage-bar";
import { formatDayMonth, monthOf, nextDeadline, todayInAlgiers } from "@/lib/dates";
import { FREE_LIMITS } from "@/lib/plan";
import { getAccount } from "@/server/account";
import { getMonthSummary, listRecentInvoices } from "@/server/invoices";
import { getSeller } from "@/server/profile";
import { requireUser } from "@/server/session";

export const metadata: Metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const { id: userId } = await requireUser();
  const today = todayInAlgiers();
  const deadline = nextDeadline(today);
  const [{ plan, usage }, summary, recent, seller] = await Promise.all([
    getAccount(userId),
    getMonthSummary(userId, monthOf(today)),
    listRecentInvoices(userId),
    getSeller(userId),
  ]);

  return (
    <Reveal className="mx-auto flex max-w-[1120px] flex-col gap-4">
      {!seller && (
        <Notice>
          Welcome! Start by adding your{" "}
          <Link href="/settings" className="font-semibold underline">
            business details
          </Link>
          : they are printed on every invoice.
        </Notice>
      )}
      <div className="grid grid-cols-1 gap-4 min-[480px]:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Turnover · this month" unit="DA" tone="brand">
          <AnimatedMoney centimes={summary.turnover} />
        </StatCard>
        <StatCard label="Invoices issued" note="this month">
          {summary.issued}
        </StatCard>
        <StatCard label="Unpaid total" unit="DA" tone="warn">
          <AnimatedMoney centimes={summary.unpaid} />
        </StatCard>
        <StatCard
          label="ANAE deadline"
          unit={deadline.daysLeft === 1 ? "day left" : "days left"}
          note={`Declare before ${formatDayMonth(deadline.date)}`}
        >
          {deadline.daysLeft}
        </StatCard>
      </div>

      {plan === "FREE" && (
        <div data-reveal className="card flex flex-wrap items-center gap-[18px] px-[18px] py-4">
          <UsageBar label="Invoices this month" used={usage.invoicesThisMonth} limit={FREE_LIMITS.invoicesPerMonth} />
          <Link href="/billing" className={`${buttonClass("soft")} py-2 text-[12.5px]`}>
            Upgrade for unlimited
          </Link>
        </div>
      )}

      <section data-reveal className="card overflow-hidden">
        <div className="flex items-center border-b border-line px-5 py-4">
          <h2 className="text-[14.5px] font-semibold">Recent invoices</h2>
          <Link href="/invoices" className="ml-auto text-[12.5px] font-medium text-muted hover:text-[#c7d2fe]">
            View all →
          </Link>
        </div>
        <InvoiceTable rows={recent} emptyText="No invoices yet." />
      </section>
    </Reveal>
  );
}
