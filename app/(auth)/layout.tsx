import { redirect } from "next/navigation";
import { InvoiceDocument } from "@/components/invoice/invoice-document";
import { Reveal } from "@/components/motion/reveal";
import { Guilloche } from "@/components/ui/guilloche";
import { Logo } from "@/components/ui/logo";
import { calculateTotals } from "@/lib/invoice-math";
import { getUser } from "@/server/session";

const SAMPLE_LINES = [
  { description: "Développement site vitrine", quantity: 100, unitPrice: 85_000_00 },
  { description: "Maintenance mensuelle (forfait)", quantity: 300, unitPrice: 8_000_00 },
];
const SAMPLE_PARTY = { address: "1 Rue de l'Exemple, Alger", email: "contact@studio.example", phone: "", nif: "000000000000000", nis: "000000000000" };

export default async function AuthLayout({ children }: { children: React.ReactNode }) {
  if (await getUser()) redirect("/dashboard");
  return (
    <main className="grid min-h-dvh max-lg:grid-rows-[auto_1fr] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
      <Reveal className="mx-auto flex w-full max-w-[400px] flex-col gap-9 px-5 py-9 max-lg:row-start-2 lg:justify-center">
        <div data-reveal>
          <Logo />
        </div>
        <div data-reveal>{children}</div>
      </Reveal>
      {/* The counter: on a small screen only the top of the invoice shows over the edge. */}
      <div
        aria-hidden
        className="relative flex justify-center overflow-hidden bg-linear-160 from-[#16855c] to-[#07382a] px-6 max-lg:h-[170px] max-lg:pt-9 lg:items-center lg:p-12"
      >
        <Guilloche className="text-white/16" />
        <div className="relative w-full max-w-[560px] -rotate-3">
          <InvoiceDocument
            number="FAC-2026-001"
            issueDate="2026-07-14"
            seller={{ ...SAMPLE_PARTY, name: "Studio Exemple", anae: "AE-00-0000000" }}
            client={{ ...SAMPLE_PARTY, name: "Client Exemple" }}
            lines={SAMPLE_LINES}
            totals={calculateTotals(SAMPLE_LINES)}
            stamp="PAID"
          />
        </div>
      </div>
    </main>
  );
}
