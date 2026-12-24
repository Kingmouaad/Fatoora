import { AnimatedMoney } from "@/components/motion/animated-money";
import { InfoIcon } from "@/components/ui/icons";
import { StatusPill } from "@/components/ui/status-pill";
import { DEADLINE_DAY, formatMonth } from "@/lib/dates";
import { formatMoney } from "@/lib/money";
import type { InvoiceRow } from "@/lib/types";
import { CopyButton } from "./copy-button";
import { MonthSelect } from "./month-select";

type DeclarationReportProps = {
  month: string;
  months: string[];
  rows: InvoiceRow[];
  total: number;
  daysLeft: number;
};

export function DeclarationReport({ month, months, rows, total, daysLeft }: DeclarationReportProps) {
  return (
    <>
      <MonthSelect month={month} options={months.map((value) => ({ value, label: formatMonth(value) }))} />

      <section
        data-reveal
        className="mb-4 rounded-2xl border border-violet-500/22 bg-linear-150 from-[#12101c] to-card to-60% p-5 shadow-[0_0_40px_rgba(124,108,246,.08)] sm:px-8 sm:py-[30px]"
      >
        <h2 className="mb-1.5 text-[13px] text-[#9a9aa4]">Turnover to declare — {formatMonth(month)}</h2>
        <div className="flex flex-wrap items-end gap-4">
          <p className="font-mono text-[clamp(30px,9vw,52px)] leading-none font-semibold tracking-tight whitespace-nowrap tabular-nums">
            <span className="brand-text">
              <AnimatedMoney centimes={total} />
            </span>
            <span className="ml-2 text-[.46em] text-faint">DA</span>
          </p>
          <CopyButton text={formatMoney(total)} />
        </div>
        <p
          lang="fr"
          className="mt-5 flex items-center gap-[9px] rounded-[10px] border border-violet-500/18 bg-violet-500/8 px-3.5 py-3 text-[13px] text-lilac"
        >
          <InfoIcon size={16} />
          <span>
            Déclarez ce montant sur <strong className="font-semibold text-[#e0d7ff]">anae.dz</strong> avant le {DEADLINE_DAY} — soit
            dans{" "}
            <strong className="font-semibold">
              {daysLeft} {daysLeft === 1 ? "jour" : "jours"}
            </strong>
            .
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
