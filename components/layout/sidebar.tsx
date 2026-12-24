"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { PlanChip } from "@/components/billing/plan-chip";
import { buttonClass } from "@/components/ui/button";
import { Logo } from "@/components/ui/logo";
import { FREE_LIMITS, type Plan } from "@/lib/plan";
import { NAV_ITEMS } from "./nav-items";

type SidebarProps = { plan: Plan; invoicesThisMonth: number };

export function Sidebar({ plan, invoicesThisMonth }: SidebarProps) {
  const isPro = plan === "PRO";
  return (
    <aside className="sticky top-0 hidden h-dvh w-[246px] flex-none flex-col border-r border-line bg-side px-4 py-5 lg:flex">
      <div className="px-2 pt-1 pb-[22px]">
        <Logo />
      </div>
      <nav aria-label="Main" className="flex flex-col gap-[3px]">
        <NavLinks className="flex items-center gap-[11px] rounded-[9px] px-[11px] py-[9px] text-[13.5px] font-medium" showProBadge={isPro} />
      </nav>
      <div className="mt-auto rounded-xl border border-line bg-[#0f0f14] p-3.5">
        <PlanChip plan={plan}>{isPro ? "Pro" : "Free"}</PlanChip>
        <p className="my-2.5 text-[11.5px] leading-normal text-faint">
          {isPro
            ? "Unlimited invoices, clients & monthly declarations."
            : `${invoicesThisMonth}/${FREE_LIMITS.invoicesPerMonth} invoices used this month.`}
        </p>
        <Link href="/billing" className={`${buttonClass(isPro ? "ghost" : "primary")} w-full py-2 text-[12.5px]`}>
          {isPro ? "Gérer l’abonnement" : "Upgrade to Pro"}
        </Link>
      </div>
    </aside>
  );
}

/** The same links as a bottom bar on small screens. */
export function TabBar() {
  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-line bg-side/95 px-1 pt-1 pb-[max(4px,env(safe-area-inset-bottom))] backdrop-blur lg:hidden"
    >
      <NavLinks className="flex min-w-0 flex-col items-center gap-1 rounded-lg py-2 text-[10.5px] font-medium" />
    </nav>
  );
}

function NavLinks({ className, showProBadge = false }: { className: string; showProBadge?: boolean }) {
  const pathname = usePathname();
  return NAV_ITEMS.map(({ href, label, Icon }) => {
    const active = pathname.startsWith(href);
    return (
      <Link
        key={href}
        href={href}
        aria-current={active ? "page" : undefined}
        className={`transition-colors ${className} ${active ? "bg-[#816ef6]/14 text-[#ededf2]" : "text-[#8b8b96] hover:bg-white/5 hover:text-[#d8d8de]"}`}
      >
        <Icon />
        {label}
        {showProBadge && href === "/declaration" && (
          <span className="brand-gradient ml-auto rounded-[5px] px-1.5 py-0.5 text-[9.5px] font-semibold text-white">PRO</span>
        )}
      </Link>
    );
  });
}
