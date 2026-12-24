import { redirect } from "next/navigation";
import { InvoiceDocument } from "@/components/invoice/invoice-document";
import { Reveal } from "@/components/motion/reveal";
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
    <main className="grid min-h-dvh lg:grid-cols-2">
      <Reveal className="mx-auto flex w-full max-w-[400px] flex-col justify-center gap-10 px-5 py-10">
        <div data-reveal>
          <Logo />
        </div>
        <div data-reveal>{children}</div>
      </Reveal>
      <div
        aria-hidden
        className="hidden items-center justify-center overflow-hidden border-l border-line bg-[radial-gradient(circle_at_70%_20%,rgba(124,108,246,.22),transparent_60%)] p-12 lg:flex"
      >
        <div className="w-full max-w-[560px] -rotate-2">
          <InvoiceDocument
            number="FAC-2026-001"
            issueDate="2026-07-14"
            seller={{ ...SAMPLE_PARTY, name: "Studio Exemple", anae: "AE-00-0000000" }}
            client={{ ...SAMPLE_PARTY, name: "Client Exemple" }}
            lines={SAMPLE_LINES}
            totals={calculateTotals(SAMPLE_LINES)}
          />
        </div>
      </div>
    </main>
  );
}
