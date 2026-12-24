import { initials } from "@/lib/initials";
import { formatMoney } from "@/lib/money";
import type { ClientRow } from "@/lib/types";

type ClientTableProps = { clients: ClientRow[]; onSelect: (client: ClientRow) => void };

export function ClientTable({ clients, onSelect }: ClientTableProps) {
  if (clients.length === 0) {
    return <div className="card px-5 py-12 text-center text-muted">No clients yet. Add the first one to start invoicing.</div>;
  }
  return (
    <div className="card overflow-hidden">
      <table className="w-full border-collapse">
        <thead>
          <tr>
            <th scope="col" className="table-head text-left max-sm:pl-4">Client</th>
            <th scope="col" className="table-head hidden text-left lg:table-cell">NIF</th>
            <th scope="col" className="table-head hidden text-left md:table-cell">Contact</th>
            <th scope="col" className="table-head hidden text-right sm:table-cell">Invoices</th>
            <th scope="col" className="table-head text-right max-sm:pr-4">Total billed</th>
          </tr>
        </thead>
        <tbody>
          {clients.map((client) => (
            <tr key={client.id} data-reveal className="relative border-t border-white/5 hover:bg-white/3">
              <td className="px-5 py-[13px] max-sm:pr-1 max-sm:pl-4">
                <div className="flex items-center gap-[11px]">
                  <span aria-hidden className="flex size-[30px] flex-none items-center justify-center rounded-lg border border-white/7 bg-[#17171d] text-xs font-semibold text-[#a4a4ae]">
                    {initials(client.name)}
                  </span>
                  <button
                    type="button"
                    onClick={() => onSelect(client)}
                    className="text-left text-[13.5px] font-medium wrap-anywhere after:absolute after:inset-0"
                  >
                    {client.name}
                  </button>
                </div>
              </td>
              <td className="hidden px-5 py-[13px] font-mono text-xs text-muted lg:table-cell">{client.nif || "—"}</td>
              <td className="hidden px-5 py-[13px] text-[13px] wrap-anywhere text-[#a4a4ae] md:table-cell">{client.email || "—"}</td>
              <td className="hidden px-5 py-[13px] text-right font-mono text-[13px] text-soft sm:table-cell">{client.invoices}</td>
              <td className="px-5 py-[13px] text-right font-mono text-[13px] whitespace-nowrap tabular-nums max-sm:pr-4">
                {formatMoney(client.billed)} <span className="text-faint">DA</span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
