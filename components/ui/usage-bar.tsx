import { usagePercent } from "@/lib/plan";

type UsageBarProps = { label: string; used: number; /** null = unlimited */ limit: number | null };

export function UsageBar({ label, used, limit }: UsageBarProps) {
  const percent = limit === null ? 100 : usagePercent(used, limit);
  const nearLimit = limit !== null && percent >= 80;
  return (
    <div className="min-w-0 flex-1">
      <div className="mb-2 flex justify-between text-[12.5px]">
        <span className="text-soft">{label}</span>
        <span className="font-mono text-muted">{limit === null ? `${used} · unlimited` : `${used} / ${limit}`}</span>
      </div>
      <div className="h-[7px] overflow-hidden rounded-full bg-white/7">
        <div
          data-bar
          className={`h-full origin-left rounded-full ${nearLimit ? "warn-gradient" : "brand-gradient"} ${limit === null ? "opacity-40" : ""}`}
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}
