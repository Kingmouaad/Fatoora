import Link from "next/link";
import { DEADLINE_DAY, formatDayMonth } from "@/lib/dates";

const SOON = 5;

/** A page of a tear-off calendar, and one tick for each day that is left. */
export function DeadlineCard({ date, daysLeft }: { date: string; daysLeft: number }) {
  const soon = daysLeft <= SOON;
  return (
    <section data-reveal className="card relative p-[18px] transition-colors hover:border-white/20">
      <div className="flex items-center gap-4">
        <div aria-hidden className="w-[62px] flex-none rotate-[-4deg] rounded-b-md bg-paper text-center text-[#10281e] shadow-[0_8px_20px_rgba(0,0,0,.35)]">
          <div className="torn bg-stamp pt-[9px] pb-1 text-[11px] font-bold tracking-[.12em] text-[#2b0a03] uppercase">
            {formatDayMonth(date).split(" ")[1]}
          </div>
          <div className="py-1.5 font-display text-[30px] leading-none font-bold">{DEADLINE_DAY}</div>
        </div>
        <div className="min-w-0">
          <h2 className="text-[12.5px] text-muted">ANAE deadline</h2>
          <p className={`mt-1 font-display text-2xl leading-none font-bold ${soon ? "text-stamp" : ""}`}>
            {daysLeft} {daysLeft === 1 ? "day" : "days"} left
          </p>
          <Link href="/declaration" className="mt-1.5 inline-block text-[12.5px] text-mint after:absolute after:inset-0">
            Declare before {formatDayMonth(date)} →
          </Link>
        </div>
      </div>
      <div aria-hidden className="mt-4 flex h-3 gap-[3px]">
        {Array.from({ length: daysLeft }, (_, day) => (
          <span key={day} className={`max-w-2 flex-1 rounded-[1px] ${soon ? "bg-stamp" : "bg-accent/60"}`} />
        ))}
      </div>
    </section>
  );
}
