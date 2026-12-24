type StatCardProps = {
  label: string;
  unit?: string;
  note?: string;
  tone?: "plain" | "brand" | "warn";
  children: React.ReactNode;
};

const TONES = { plain: "text-[#f0f0f4]", brand: "brand-text", warn: "text-warn" };

export function StatCard({ label, unit, note, tone = "plain", children }: StatCardProps) {
  return (
    <div data-reveal className="card p-[18px]">
      <h2 className="mb-3 flex items-center gap-2 text-[12.5px] text-faint">
        {tone === "brand" && <span className="brand-gradient size-1.5 rounded-xs" />}
        {label}
      </h2>
      <p className="font-mono text-[23px] font-semibold tracking-tight whitespace-nowrap tabular-nums">
        <span className={TONES[tone]}>{children}</span>
        {unit && <span className="ml-1.5 text-[13px] text-faint">{unit}</span>}
      </p>
      {note && <p className="mt-1.5 text-[11.5px] text-faint">{note}</p>}
    </div>
  );
}
