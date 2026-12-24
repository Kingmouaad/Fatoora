import type { Plan } from "@/lib/plan";

export function PlanChip({ plan, children }: { plan: Plan; children: React.ReactNode }) {
  const colors =
    plan === "PRO" ? "brand-gradient text-white" : "border border-white/10 bg-white/7 text-[#a4a4ae]";
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${colors}`}>
      {children}
    </span>
  );
}
