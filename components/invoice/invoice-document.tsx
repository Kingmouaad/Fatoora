import { formatDate } from "@/lib/dates";
import { type InvoiceTotals, lineTotal } from "@/lib/invoice-math";
import { formatMoney, formatQuantity } from "@/lib/money";
import type { ClientDetails, InvoiceLine, Seller } from "@/lib/types";
import { Stamp, type StampStatus } from "./stamp";

export type InvoiceDocumentProps = {
  number: string;
  issueDate: string;
  seller: Seller | null;
  client: ClientDetails | null;
  lines: InvoiceLine[];
  totals: InvoiceTotals;
  /** A draft has no stamp yet. */
  stamp?: StampStatus;
};

const HEAD = "px-1 py-2 text-[10px] font-bold tracking-wider text-[#6b6b72] uppercase";
const AMOUNT = "px-1 py-2.5 text-right font-mono tabular-nums whitespace-nowrap";

/**
 * The white FACTURE. It only turns props into markup, so the live preview, the
 * invoice page and the print page all show exactly the same document.
 */
export function InvoiceDocument({ number, issueDate, seller, client, lines, totals, stamp }: InvoiceDocumentProps) {
  return (
    <article
      lang="fr"
      className="@container rounded-xl bg-white text-[12.5px] leading-normal text-[#1a1a1f] shadow-[0_20px_60px_rgba(0,0,0,.5)] print:rounded-none print:shadow-none"
    >
      <div className="p-5 @lg:px-10 @lg:py-[38px] print:p-0">
        <header className="mb-[26px] flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="text-base font-bold text-[#111]">{seller?.name ?? "Votre entreprise"}</div>
            <div className="mt-1 leading-[1.55] text-[#666]">
              {seller?.address ?? "Adresse à compléter"}
              <br />
              {[seller?.email, seller?.phone].filter(Boolean).join(" · ")}
            </div>
          </div>
          <div className="flex justify-between gap-3 @max-lg:w-full @lg:text-right">
            <div>
              <div className="font-display text-[25px] leading-none font-extrabold tracking-[.05em] text-[#111]">FACTURE</div>
              <div className="mt-1 font-mono text-[#444]">{number}</div>
              <div className="mt-0.5 text-[#666]">{issueDate ? formatDate(issueDate) : "—"}</div>
            </div>
            {stamp && <Stamp status={stamp} number={number} className="w-[148px] self-center @lg:hidden" />}
          </div>
        </header>

        <div className="mb-6 grid gap-4 @md:grid-cols-2">
          <Party title="Émetteur" name={seller?.name}>
            <Ids rows={[["NIF", seller?.nif], ["NIS", seller?.nis], ["Carte ANAE", seller?.anae]]} />
          </Party>
          <Party title="Facturé à" name={client?.name}>
            <Ids rows={[["NIF", client?.nif]]} />
            <div className="mt-[3px] text-[#666]">{client?.address}</div>
          </Party>
        </div>

        <table className="mb-5 w-full border-collapse">
          <thead>
            <tr className="border-b-2 border-[#1a1a1f]">
              <th scope="col" className={`${HEAD} w-[26px] text-left`}>#</th>
              <th scope="col" className={`${HEAD} text-left`}>Désignation</th>
              <th scope="col" className={`${HEAD} text-center`}>Qté</th>
              <th scope="col" className={`${HEAD} hidden text-right @md:table-cell`}>P.U. HT</th>
              <th scope="col" className={`${HEAD} text-right`}>Montant</th>
            </tr>
          </thead>
          <tbody>
            {lines.map((line, index) => (
              <tr key={index} className="break-inside-avoid border-b border-[#eee]">
                <td className="px-1 py-2.5 font-mono text-[#777]">{index + 1}</td>
                <td className="px-1 py-2.5 wrap-anywhere text-[#222]">{line.description || "—"}</td>
                <td className="px-1 py-2.5 text-center font-mono text-[#444]">{formatQuantity(line.quantity)}</td>
                <td className={`${AMOUNT} hidden text-[#444] @md:table-cell`}>{formatMoney(line.unitPrice)}</td>
                <td className={`${AMOUNT} font-medium text-[#222]`}>{formatMoney(lineTotal(line))}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* The stamp has its own place, so it never covers a figure: here, or beside the title when the sheet is narrow. */}
        <div className="mb-[26px] flex break-inside-avoid flex-wrap-reverse items-center justify-around gap-x-4 gap-y-7">
          {stamp && <Stamp status={stamp} number={number} className="w-[180px] @max-lg:hidden" />}
          <dl className="ml-auto flex w-[250px] max-w-full flex-col gap-[7px] text-[#555]">
            <TotalRow label="Sous-total HT">{formatMoney(totals.subtotal)}</TotalRow>
            <TotalRow label="Droit de timbre (1%)">{formatMoney(totals.timbre)}</TotalRow>
            <TotalRow label="Total TTC" strong>
              {formatMoney(totals.total)} DA
            </TotalRow>
          </dl>
        </div>

        <footer className="break-inside-avoid border-t border-[#eee] pt-3.5 text-[11px] leading-[1.7] text-[#6b6b72]">
          <div className="font-semibold text-[#333]">TVA non applicable — art. 282 du CIDTA</div>
          <div>Régime auto-entrepreneur (ANAE) · Carte {seller?.anae ?? "—"}</div>
        </footer>
      </div>
    </article>
  );
}

function Party({ title, name, children }: { title: string; name?: string; children: React.ReactNode }) {
  return (
    <section className="rounded-lg bg-[#f6f6f8] px-[15px] py-[13px]">
      <h3 className="mb-1.5 text-[10px] tracking-[.06em] text-[#6b6b72] uppercase">{title}</h3>
      <div className="font-semibold wrap-anywhere text-[#222]">{name ?? "—"}</div>
      {children}
    </section>
  );
}

function Ids({ rows }: { rows: [label: string, value: string | undefined][] }) {
  return (
    <div className="mt-[5px] font-mono text-[11px] leading-[1.7] text-[#555]">
      {rows.map(([label, value]) => (
        <div key={label}>
          {label} · {value || "—"}
        </div>
      ))}
    </div>
  );
}

function TotalRow({ label, strong, children }: { label: string; strong?: boolean; children: React.ReactNode }) {
  return (
    <div className={`flex justify-between gap-3 ${strong ? "border-t-2 border-[#1a1a1f] pt-2 text-sm font-bold text-[#111]" : ""}`}>
      <dt>{label}</dt>
      <dd className="font-mono whitespace-nowrap tabular-nums">{children}</dd>
    </div>
  );
}
