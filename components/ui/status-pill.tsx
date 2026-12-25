import { type InvoiceStatus, STATUS_LABELS } from "@/lib/invoice-status";

const COLORS: Record<InvoiceStatus, { pill: string; dot: string }> = {
  DRAFT: { pill: "bg-[#9aaca1]/14 text-soft", dot: "bg-[#9aaca1]" },
  SENT: { pill: "bg-[#7ea6ff]/16 text-[#b4ccff]", dot: "bg-[#7ea6ff]" },
  PAID: { pill: "bg-accent/14 text-mint", dot: "bg-accent" },
  CANCELLED: { pill: "bg-rose-500/14 text-danger", dot: "bg-stamp" },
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
