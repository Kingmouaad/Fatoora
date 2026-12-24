import { type InvoiceStatus, STATUS_LABELS } from "@/lib/invoice-status";

const COLORS: Record<InvoiceStatus, { pill: string; dot: string }> = {
  DRAFT: { pill: "bg-[#94949e]/14 text-[#b8b8c2]", dot: "bg-[#8a8a94]" },
  SENT: { pill: "bg-indigo-500/16 text-[#a5b4fc]", dot: "bg-[#818cf8]" },
  PAID: { pill: "bg-green-500/14 text-[#86efac]", dot: "bg-[#4ade80]" },
  CANCELLED: { pill: "bg-rose-500/14 text-danger", dot: "bg-[#fb7185]" },
};

export function StatusPill({ status }: { status: InvoiceStatus }) {
  const { pill, dot } = COLORS[status];
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-[3px] text-xs font-medium ${pill}`}>
      <span className={`size-1.5 rounded-full ${dot}`} />
      {STATUS_LABELS[status]}
    </span>
  );
}
