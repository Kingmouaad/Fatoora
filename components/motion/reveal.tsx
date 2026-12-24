"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { useRef } from "react";

gsap.registerPlugin(useGSAP);

export const MOTION_OK = "(prefers-reduced-motion: no-preference)";

type RevealProps = { className?: string; children: React.ReactNode };

/**
 * Entrance for a page: [data-reveal] elements fade up one after the other and
 * [data-bar] elements grow. The HTML is visible by default and GSAP only
 * animates *from* hidden, so without JavaScript nothing stays invisible.
 */
export function Reveal({ className, children }: RevealProps) {
  const scope = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      gsap.matchMedia().add(MOTION_OK, () => {
        const items = gsap.utils.toArray<HTMLElement>("[data-reveal]", scope.current);
        const bars = gsap.utils.toArray<HTMLElement>("[data-bar]", scope.current);
        if (items.length) {
          gsap.from(items, {
            autoAlpha: 0,
            y: 10,
            duration: 0.4,
            ease: "power2.out",
            stagger: { amount: 0.3 },
            clearProps: "all",
          });
        }
        if (bars.length) {
          gsap.from(bars, { scaleX: 0, duration: 0.8, delay: 0.2, ease: "power3.out" });
        }
      });
    },
    { scope },
  );

  return (
    <div ref={scope} className={className}>
      {children}
    </div>
  );
}
