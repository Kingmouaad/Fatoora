"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { useId, useRef } from "react";
import { MOTION_OK } from "@/components/motion/reveal";
import type { InvoiceStatus } from "@/lib/invoice-status";

export type StampStatus = Exclude<InvoiceStatus, "DRAFT">;

const STAMPS: Record<StampStatus, { text: string; ink: string }> = {
  SENT: { text: "ÉMISE", ink: "#2450a4" },
  PAID: { text: "PAYÉE", ink: "#0f7a55" },
  CANCELLED: { text: "ANNULÉE", ink: "#c5301a" },
};

/** The rubber stamp on a FACTURE. It lands when the page opens and again each time the status changes. */
export function Stamp({ status, number, className }: { status: StampStatus; number: string; className: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const filterId = useId();
  const { text, ink } = STAMPS[status];

  useGSAP(
    () => {
      gsap.matchMedia().add(MOTION_OK, () => {
        gsap
          .timeline({ delay: 0.5 })
          .from(ref.current, { scale: 2.8, rotation: 16, autoAlpha: 0, duration: 0.3, ease: "power4.in" })
          // The sheet gives a little under the blow.
          .fromTo(ref.current!.closest("article"), { y: 5 }, { y: 0, duration: 0.6, ease: "elastic.out(1.1, 0.35)", clearProps: "transform" });
      });
    },
    { dependencies: [status], revertOnUpdate: true },
  );

  return (
    // "Issued" is news for the seller only, so it is not printed.
    <div className={`flex-none -rotate-[7deg] ${className} ${status === "SENT" ? "print:hidden" : ""}`}>
      <div ref={ref}>
        <svg viewBox="0 0 180 78" role="img" aria-label={text} className="block w-full" fill={ink} stroke={ink}>
          {/* Uneven ink: noise nibbles at the edges and leaves small gaps. */}
          <filter id={filterId} x="-5%" y="-5%" width="110%" height="110%">
            <feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="4" result="grain" />
            <feDisplacementMap in="SourceGraphic" in2="grain" scale="1.6" result="edges" />
            <feColorMatrix in="grain" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -9 6.7" result="gaps" />
            <feComposite in="edges" in2="gaps" operator="in" />
          </filter>
          <g filter={`url(#${filterId})`}>
            <rect x="3" y="3" width="174" height="72" rx="9" fill="none" strokeWidth="4" />
            <rect x="9" y="9" width="162" height="60" rx="5" fill="none" strokeWidth="1.3" />
            <text x="90" y="44" textAnchor="middle" textLength="136" lengthAdjust="spacingAndGlyphs" stroke="none" className="font-display text-[32px] font-extrabold">
              {text}
            </text>
            <text x="90" y="60" textAnchor="middle" stroke="none" className="font-mono text-[11px] font-semibold tracking-[.08em]">
              {number}
            </text>
          </g>
        </svg>
      </div>
    </div>
  );
}
