import Link from "next/link";

type Step = { done: boolean; href: string; title: string; text: string };

/** The three things a new account needs, in order. */
export function GetStarted({ steps }: { steps: Step[] }) {
  const next = steps.findIndex(({ done }) => !done);
  return (
    <section data-reveal className="card p-4 sm:p-5">
      <h2 className="mb-3 font-display text-lg font-bold">Your first invoice in three steps</h2>
      <ol className="grid gap-2.5 md:grid-cols-3">
        {steps.map(({ done, href, title, text }, index) => (
          <li key={href} className={`relative flex gap-3 rounded-xl border p-3.5 ${index === next ? "border-accent/50 bg-accent/10" : "border-line"}`}>
            <span className={`flex size-7 flex-none items-center justify-center rounded-full text-[13px] font-bold ${done ? "bg-accent text-[#04140d]" : "bg-white/10 text-soft"}`}>
              {done ? "✓" : index + 1}
            </span>
            <div>
              <Link href={href} className="font-semibold after:absolute after:inset-0">
                {title}
                {done && <span className="sr-only"> (done)</span>}
              </Link>
              <p className="mt-0.5 text-[12.5px] text-muted">{text}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
