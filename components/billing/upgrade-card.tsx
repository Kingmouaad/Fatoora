import { buttonClass } from "@/components/ui/button";
import { LockIcon } from "@/components/ui/icons";
import { PlanButton } from "./plan-button";

/** The "this needs Pro" card, for any feature or limit. */
export function UpgradeCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-[400px] rounded-2xl border border-violet-500/30 bg-[#0f0f15] px-6 py-[34px] text-center shadow-[0_24px_70px_rgba(0,0,0,.6)] sm:px-9">
      <div className="brand-gradient mx-auto mb-4 flex size-[52px] items-center justify-center rounded-[14px] text-white shadow-[0_8px_24px_rgba(124,108,246,.4)]">
        <LockIcon size={24} />
      </div>
      <h2 className="mb-2 text-lg font-[650]">{title}</h2>
      <p className="mb-5 text-[13.5px] leading-relaxed text-[#9a9aa4]">{children}</p>
      <PlanButton plan="PRO" className={`${buttonClass("primary")} px-[22px]`}>
        Upgrade to Pro
      </PlanButton>
      <p className="mt-3 text-xs text-faint">Demo: no payment is taken.</p>
    </div>
  );
}
