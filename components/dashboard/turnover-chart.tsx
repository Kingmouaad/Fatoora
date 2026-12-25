"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { useRef, useState } from "react";
import { AnimatedMoney } from "@/components/motion/animated-money";
import { MOTION_OK } from "@/components/motion/reveal";
import { Guilloche } from "@/components/ui/guilloche";
import { formatMonth } from "@/lib/dates";
import { formatMoney } from "@/lib/money";
import type { MonthTurnover } from "@/lib/turnover";

function summary({ sheets, unpaid }: MonthTurnover): string {
  if (sheets.length === 0) return "No invoice issued";
  return `${sheets.length} ${sheets.length === 1 ? "invoice" : "invoices"} · ${unpaid ? `${unpaid} unpaid` : "all paid"}`;
}

/** Each month is a pile of paper: one sheet per invoice, as tall as its amount. Choosing a pile shows its total. */
export function TurnoverChart({ months }: { months: MonthTurnover[] }) {
  const scope = useRef<HTMLElement>(null);
  const [selected, setSelected] = useState(months.length - 1);
  const current = months[selected];
  const highest = Math.max(...months.map(({ total }) => total));

  useGSAP(
    () => {
      gsap.matchMedia().add(MOTION_OK, () => {
        const sheets = gsap.utils.toArray<HTMLElement>("[data-sheet]", scope.current);
        if (sheets.length === 0) return;
        gsap.from(sheets, {
          y: -46,
          autoAlpha: 0,
          duration: 0.4,
          delay: 0.1,
          ease: "power3.out",
          stagger: { amount: 0.5 },
          clearProps: "transform,opacity,visibility", // not "all": the heights are inline styles too
        });
      });
    },
    { scope },
  );

  return (
    <section ref={scope} aria-labelledby="turnover-title" className="card relative flex flex-col overflow-hidden bg-linear-150 from-[#17352a] to-card to-70% lg:row-span-2">
      <Guilloche className="text-accent/12" />
      <div className="relative px-4 pt-5 sm:px-6 sm:pt-6">
        <h2 id="turnover-title" className="text-[13px] text-muted">
          Turnover · {formatMonth(current.month)}
        </h2>
        <p className="mt-1.5 font-display text-[clamp(32px,9vw,54px)] leading-none font-bold tracking-tight whitespace-nowrap tabular-nums">
          <AnimatedMoney centimes={current.total} />
          <span className="ml-2 text-[.42em] font-semibold text-muted">DA</span>
        </p>
        <p className="mt-2.5 text-[13px] text-soft">{summary(current)}</p>
      </div>

      {highest === 0 && (
        <p className="absolute inset-x-6 bottom-24 text-center text-[13px] text-muted">Your first issued invoice will land here.</p>
      )}
      <div role="group" aria-label="Choose a month" className="relative mt-5 grid min-h-[210px] flex-1 grid-cols-6 gap-1.5 px-3 pb-3 sm:gap-3 sm:px-5">
        {months.map((entry, index) => {
          const active = index === selected;
          return (
            <button
              key={entry.month}
              type="button"
              aria-pressed={active}
              aria-label={`${formatMonth(entry.month)}: ${formatMoney(entry.total)} DA. ${summary(entry)}`}
              onClick={() => setSelected(index)}
              className={`group flex min-w-0 flex-col rounded-xl px-1 pt-3 pb-2 transition-colors sm:px-2 ${active ? "bg-white/8" : "hover:bg-white/4"}`}
            >
              <span className="flex w-full flex-1 flex-col justify-end border-b border-white/20">
                {/* The newest invoice is on top of the pile. */}
                <span className="flex flex-col gap-[3px]" style={{ height: `${highest ? (entry.total / highest) * 100 : 0}%` }}>
                  {entry.sheets.map((sheet, position) => (
                    <span
                      key={sheet.id}
                      data-sheet
                      style={{ flexGrow: sheet.total }}
                      className={`basis-0 ${position === 0 ? "torn" : ""} ${sheet.paid ? "bg-paper" : "bg-warn"} ${active ? "" : "opacity-55 group-hover:opacity-80"}`}
                    />
                  ))}
                </span>
              </span>
              <span className={`mt-2 text-center text-xs font-medium ${active ? "text-ink" : "text-muted"}`}>
                {formatMonth(entry.month).slice(0, 3)}
              </span>
            </button>
          );
        })}
      </div>
      <p aria-hidden className="relative flex gap-4 border-t border-line px-5 py-3 text-xs text-muted sm:px-6">
        <span className="flex items-center gap-1.5"><i className="size-2.5 bg-paper" /> Paid</span>
        <span className="flex items-center gap-1.5"><i className="size-2.5 bg-warn" /> Unpaid</span>
        <span className="ml-auto max-[400px]:hidden">One sheet = one invoice</span>
      </p>
    </section>
  );
}
