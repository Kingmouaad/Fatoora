import { AnimatedMoney } from "@/components/motion/animated-money";
import { Guilloche } from "@/components/ui/guilloche";
import { InfoIcon } from "@/components/ui/icons";
import { StatusPill } from "@/components/ui/status-pill";
import { formatDayMonth, formatMonth } from "@/lib/dates";
import { formatMoney } from "@/lib/money";
import type { InvoiceRow } from "@/lib/types";
import { CopyButton } from "./copy-button";
import { MonthSelect } from "./month-select";

type DeclarationReportProps = {
  month: string;
  months: string[];
  rows: InvoiceRow[];
  total: number;
  deadline: { date: string; daysLeft: number };
};

export function DeclarationReport({ month, months, rows, total, deadline }: DeclarationReportProps) {
  return (
    <>
      <MonthSelect month={month} options={months.map((value) => ({ value, label: formatMonth(value) }))} />

      <section
        data-reveal
        className="mb-4 rounded-2xl border border-accent/22 bg-linear-150 from-[#17352a] to-card to-60% relative overflow-hidden p-5 *:relative sm:px-8 sm:py-[30px]"
      >
        <Guilloche className="absolute! text-accent/12" />
        <h2 className="mb-1.5 text-[13px] text-muted">Turnover to declare — {formatMonth(month)}</h2>
        <div className="flex flex-wrap items-end gap-4">
          <p className="font-display text-[clamp(30px,9vw,56px)] leading-none font-bold tracking-tight whitespace-nowrap tabular-nums">
            <AnimatedMoney centimes={total} />
            <span className="ml-2 text-[.46em] text-faint">DA</span>
          </p>
          <CopyButton text={formatMoney(total)} />
        </div>
        <p
          className="mt-5 flex items-center gap-[9px] rounded-[10px] border border-accent/18 bg-accent/8 px-3.5 py-3 text-[13px] text-mint"
        >
          <InfoIcon size={16} />
          <span>
            Enter this amount on <strong className="font-semibold text-ink">anae.dz</strong>. Next deadline:{" "}
            <strong className="font-semibold text-ink">{formatDayMonth(deadline.date)}</strong>, in {deadline.daysLeft}{" "}
            {deadline.daysLeft === 1 ? "day" : "days"}.
          </span>
        </p>
      </section>

      <section data-reveal className="card overflow-hidden">
        <h2 className="border-b border-line px-5 py-3.5 text-[13.5px] font-semibold">
          Invoices included <span className="font-normal text-faint">· {rows.length}</span>
        </h2>
        {rows.length === 0 && <p className="px-5 py-8 text-center text-muted">No sent or paid invoice in this month.</p>}
        <ul>
          {rows.map((row) => (
            <li key={row.id} className="flex flex-wrap items-center gap-x-3.5 gap-y-1.5 border-t border-white/5 px-5 py-[13px]">
              <span className="font-mono text-[12.5px] text-muted sm:w-[120px]">{row.number}</span>
              <span className="flex-1 text-[13.5px] wrap-anywhere max-sm:order-last max-sm:basis-1/2">{row.clientName}</span>
              <span className="max-sm:ml-auto">
                <StatusPill status={row.status} />
              </span>
              <span className="text-right font-mono text-[13px] whitespace-nowrap tabular-nums max-sm:order-last sm:min-w-[120px]">
                {formatMoney(row.total)} <span className="text-faint">DA</span>
              </span>
            </li>
          ))}
        </ul>
        <div className="flex justify-between border-t border-white/10 bg-white/2 px-5 py-3.5 font-semibold">
          <span>Total declared</span>
          <span className="font-mono tabular-nums">{formatMoney(total)} DA</span>
        </div>
      </section>
    </>
  );
}
