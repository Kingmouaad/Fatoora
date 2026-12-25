import { buttonClass } from "@/components/ui/button";
import { LockIcon } from "@/components/ui/icons";
import { PlanButton } from "./plan-button";

/** The "this needs Pro" card, for any feature or limit. */
export function UpgradeCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-[400px] rounded-2xl border border-accent/30 bg-card px-6 py-[34px] text-center shadow-[0_24px_70px_rgba(0,0,0,.6)] sm:px-9">
      <div className="bg-brand mx-auto mb-4 flex size-[52px] items-center justify-center rounded-[14px] text-white">
        <LockIcon size={24} />
      </div>
      <h2 className="mb-2 text-lg font-[650]">{title}</h2>
      <p className="mb-5 text-[13.5px] leading-relaxed text-muted">{children}</p>
      <PlanButton plan="PRO" className={`${buttonClass("primary")} px-[22px]`}>
        Upgrade to Pro
      </PlanButton>
      <p className="mt-3 text-xs text-faint">Demo: no payment is taken.</p>
    </div>
  );
}
