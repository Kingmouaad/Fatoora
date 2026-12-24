import type { InvoiceTotals } from "@/lib/invoice-math";
import { formatMoney } from "@/lib/money";

export function TotalsSummary({ subtotal, timbre, total }: InvoiceTotals) {
  const amount = "font-mono tabular-nums text-[#e0e0e6]";
  return (
    <dl className="mt-[22px] flex flex-col gap-[9px] border-t border-line pt-[18px] text-[13.5px] text-[#a4a4ae]">
      <div className="flex justify-between">
        <dt>Subtotal</dt>
        <dd className={amount}>{formatMoney(subtotal)} DA</dd>
      </div>
      <div className="flex justify-between">
        <dt>
          Droit de timbre <span className="text-faint">(1%)</span>
        </dt>
        <dd className={amount}>{formatMoney(timbre)} DA</dd>
      </div>
      <div className="mt-1 flex items-baseline justify-between text-[15px] font-semibold text-ink">
        <dt>Total</dt>
        <dd className="brand-text font-mono text-[19px] tabular-nums">{formatMoney(total)} DA</dd>
      </div>
    </dl>
  );
}
