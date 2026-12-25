"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { useRef } from "react";
import { formatMoney } from "@/lib/money";
import { MOTION_OK } from "./reveal";

/** Counts up to an amount, then from the old amount to the new one when it changes. The server already rendered the final text, so it is never wrong or empty. */
export function AnimatedMoney({ centimes }: { centimes: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const shown = useRef(0);

  useGSAP(
    () => {
      const node = ref.current;
      if (!node) return;
      const show = (value: number) => {
        node.textContent = formatMoney(Math.round(value));
      };
      gsap.matchMedia().add(MOTION_OK, () => {
        const counter = { value: shown.current };
        shown.current = centimes;
        gsap.to(counter, {
          value: centimes,
          duration: 0.9,
          ease: "power3.out",
          onUpdate: () => show(counter.value),
        });
        return () => show(centimes); // interrupted or unmounted: leave the true amount
      });
    },
    { dependencies: [centimes], revertOnUpdate: true },
  );

  return <span ref={ref}>{formatMoney(centimes)}</span>;
}
