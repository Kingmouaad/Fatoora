"use client";

import { useEffect, useState } from "react";

const LABELS = { idle: "Copy figure", copied: "✓ Copied", failed: "Copy failed" };

export function CopyButton({ text }: { text: string }) {
  const [state, setState] = useState<keyof typeof LABELS>("idle");

  useEffect(() => {
    if (state === "idle") return;
    const timer = setTimeout(() => setState("idle"), 1800);
    return () => clearTimeout(timer);
  }, [state]);

  return (
    <button
      type="button"
      aria-live="polite"
      onClick={() =>
        navigator.clipboard.writeText(text).then(
          () => setState("copied"),
          () => setState("failed"),
        )
      }
      className={`rounded-[9px] border border-white/14 px-[15px] py-[9px] text-[13px] font-semibold max-sm:min-h-11 ${state === "copied" ? "bg-accent/14 text-mint" : "bg-white/3 text-soft hover:bg-white/6"}`}
    >
      {LABELS[state]}
    </button>
  );
}
