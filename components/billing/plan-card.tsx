import type { Plan } from "@/lib/plan";

type PlanCardProps = {
  plan: Plan;
  name: string;
  price: string;
  tagline: string;
  included: string[];
  excluded?: string[];
  current: boolean;
  children?: React.ReactNode;
};

export function PlanCard({ plan, name, price, tagline, included, excluded = [], current, children }: PlanCardProps) {
  const isPro = plan === "PRO";
  const look = isPro
    ? "border-accent/40 bg-linear-160 from-[#17352a] to-card to-55%"
    : `bg-card ${current ? "border-white/14" : "border-line"}`;
  return (
    <section data-reveal className={`relative rounded-2xl border p-6 ${look}`}>
      {isPro && (
        <span className="bg-brand absolute -top-[11px] left-6 rounded-full px-3 py-1 text-[11px] font-semibold text-white">
          Recommended
        </span>
      )}
      <div className="flex items-center justify-between">
        <h2 className={`text-base font-[650] ${isPro ? "text-mint" : ""}`}>{name}</h2>
        {current && (
          <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${isPro ? "bg-accent/20 text-mint" : "bg-white/8 text-muted"}`}>
            Current
          </span>
        )}
      </div>
      <p className="mt-3.5 mb-1 text-sm text-muted">
        <span className="font-mono text-3xl font-semibold text-ink">{price}</span> DA / month
      </p>
      <p className="mb-[18px] text-[12.5px] text-muted">{tagline}</p>
      <ul className="flex flex-col gap-[11px] text-[13px] text-soft">
        {included.map((feature) => (
          <li key={feature} className="flex gap-[9px]">
            <span aria-hidden className={isPro ? "text-mint" : "text-faint"}>✓</span>
            {feature}
          </li>
        ))}
        {excluded.map((feature) => (
          <li key={feature} className="flex gap-[9px] text-faint">
            <span aria-hidden>—</span>
            <span className="sr-only">Not included: </span>
            {feature}
          </li>
        ))}
      </ul>
      {children}
    </section>
  );
}
