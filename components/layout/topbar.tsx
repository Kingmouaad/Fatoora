"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { PlanButton } from "@/components/billing/plan-button";
import { buttonClass } from "@/components/ui/button";
import { PlusIcon } from "@/components/ui/icons";
import type { Plan } from "@/lib/plan";
import { headingFor } from "./nav-items";
import { UserMenu } from "./user-menu";

type TopbarProps = { plan: Plan; userName: string; userEmail: string };

export function Topbar({ plan, userName, userEmail }: TopbarProps) {
  const { title, subtitle } = headingFor(usePathname());
  return (
    <header className="sticky top-0 z-20 flex items-center gap-4 border-b border-line bg-page/82 px-4 py-4 backdrop-blur-md sm:px-[30px]">
      <div className="min-w-0">
        <h1 className="truncate text-lg font-[650] tracking-tight">{title}</h1>
        <p className="mt-0.5 truncate text-[12.5px] text-faint">{subtitle}</p>
      </div>
      <div className="ml-auto flex items-center gap-3.5">
        <PlanToggle plan={plan} />
        <Link href="/invoices/new" className={`${buttonClass("primary")} max-sm:px-2.5`}>
          <PlusIcon size={15} />
          <span className="max-sm:sr-only">New invoice</span>
        </Link>
        <UserMenu name={userName} email={userEmail} />
      </div>
    </header>
  );
}

function PlanToggle({ plan }: { plan: Plan }) {
  const tab = "rounded-lg px-[15px] py-1.5 text-[13px] font-semibold transition";
  const off = "text-[#8b8b96] hover:text-ink";
  return (
    <div
      role="group"
      aria-label="Demo plan"
      title="Demo switch: no payment is made"
      className="hidden items-center rounded-[10px] border border-white/7 bg-[#111116] p-[3px] md:flex"
    >
      <span className="px-2 text-[10px] font-semibold tracking-wider text-faint uppercase">Demo</span>
      <PlanButton plan="FREE" pressed={plan === "FREE"} className={`${tab} ${plan === "FREE" ? "bg-[#242430] text-white" : off}`}>
        Free
      </PlanButton>
      <PlanButton plan="PRO" pressed={plan === "PRO"} className={`${tab} ${plan === "PRO" ? "brand-gradient text-white shadow-[0_2px_10px_rgba(124,108,246,.4)]" : off}`}>
        Pro
      </PlanButton>
    </div>
  );
}
