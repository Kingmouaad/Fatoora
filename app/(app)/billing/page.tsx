import type { Metadata } from "next";
import { PlanButton } from "@/components/billing/plan-button";
import { PlanCard } from "@/components/billing/plan-card";
import { PlanChip } from "@/components/billing/plan-chip";
import { Reveal } from "@/components/motion/reveal";
import { buttonClass } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { UsageBar } from "@/components/ui/usage-bar";
import { canAddClient, FREE_LIMITS, PRO_PRICE_DA } from "@/lib/plan";
import { getAccount } from "@/server/account";
import { requireUser } from "@/server/session";

export const metadata: Metadata = { title: "Billing" };

export default async function BillingPage() {
  const { id: userId } = await requireUser();
  const { plan, usage } = await getAccount(userId);
  const isPro = plan === "PRO";

  return (
    <Reveal className="mx-auto flex max-w-[960px] flex-col gap-5">
      <Notice>
        <strong>Demo billing.</strong> No payment provider is connected: changing plan is instant, free, and never asks for a card.
      </Notice>

      <section data-reveal className="card flex flex-wrap items-center gap-6 p-[22px]">
        <div className="min-w-[220px] flex-1">
          <h2 className="mb-1.5 text-xs text-faint">Current plan</h2>
          <p className="flex items-center gap-2.5">
            <span className="text-[22px] font-[650]">{isPro ? "Pro" : "Free"}</span>
            <PlanChip plan={plan}>{isPro ? "Active (demo)" : "Free plan"}</PlanChip>
          </p>
          <p className="mt-1.5 text-[12.5px] text-faint">
            {isPro ? `${PRO_PRICE_DA} DA / month · demo, nothing is charged` : "No payment method on file"}
          </p>
        </div>
        <PlanButton plan={isPro ? "FREE" : "PRO"} className={buttonClass(isPro ? "ghost" : "primary")}>
          {isPro ? "Switch back to Free" : "Upgrade to Pro"}
        </PlanButton>
      </section>

      <section data-reveal className="card p-[22px]">
        <h2 className="mb-[18px] text-[13.5px] font-semibold">Usage this month</h2>
        <div className="grid gap-[26px] sm:grid-cols-2">
          <UsageBar label="Invoices" used={usage.invoicesThisMonth} limit={isPro ? null : FREE_LIMITS.invoicesPerMonth} />
          <div>
            <UsageBar label="Clients" used={usage.clients} limit={isPro ? null : FREE_LIMITS.clients} />
            {!canAddClient(plan, usage.clients) && (
              <p className="mt-[7px] text-[11.5px] text-warn">Client limit reached — upgrade to add more</p>
            )}
          </div>
        </div>
      </section>

      <div className="mt-1 grid items-start gap-5 sm:grid-cols-2">
        <PlanCard
          plan="FREE"
          name="Free"
          price="0"
          tagline="For getting started"
          current={!isPro}
          included={[`${FREE_LIMITS.invoicesPerMonth} invoices / month`, `${FREE_LIMITS.clients} clients`, "Invoice PDF preview"]}
          excluded={["Monthly ANAE declaration", "PDF export"]}
        />
        <PlanCard
          plan="PRO"
          name="Pro"
          price={PRO_PRICE_DA}
          tagline="For active freelancers"
          current={isPro}
          included={["Unlimited invoices", "Unlimited clients", "Monthly ANAE declaration summary", "PDF export", "Priority support (not in this demo)"]}
        >
          {isPro ? (
            <p className="mt-[22px] rounded-[10px] border border-violet-500/40 bg-violet-500/10 p-[11px] text-center text-[13.5px] font-semibold text-lilac">
              Your current plan
            </p>
          ) : (
            <PlanButton plan="PRO" className={`${buttonClass("primary")} mt-[22px] w-full`}>
              Upgrade to Pro
            </PlanButton>
          )}
        </PlanCard>
      </div>
    </Reveal>
  );
}
