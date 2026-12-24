"use client";

import { setPlanAction } from "@/actions/account";
import { useAction } from "@/components/ui/use-action";
import type { Plan } from "@/lib/plan";

type PlanButtonProps = { plan: Plan; className: string; pressed?: boolean; children: React.ReactNode };

/** Switches plan. Demo only: nothing is paid. */
export function PlanButton({ plan, className, pressed, children }: PlanButtonProps) {
  const { run, pending, error } = useAction(setPlanAction);
  return (
    <>
      <button type="button" onClick={() => run(plan)} disabled={pending} aria-pressed={pressed} className={className}>
        {children}
      </button>
      {error && (
        <span role="alert" className="text-xs text-danger">
          {error}
        </span>
      )}
    </>
  );
}
