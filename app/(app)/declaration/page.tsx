import type { Metadata } from "next";
import { UpgradeCard } from "@/components/billing/upgrade-card";
import { DeclarationReport } from "@/components/declaration/declaration-report";
import { Reveal } from "@/components/motion/reveal";
import { addMonths, monthOf, nextDeadline, todayInAlgiers } from "@/lib/dates";
import { getAccount } from "@/server/account";
import { getDeclaration } from "@/server/invoices";
import { requireUser } from "@/server/session";

export const metadata: Metadata = { title: "Declaration" };

export default async function DeclarationPage({ searchParams }: PageProps<"/declaration">) {
  const { id: userId } = await requireUser();
  const { plan } = await getAccount(userId);
  const today = todayInAlgiers();
  const months = Array.from({ length: 12 }, (_, back) => addMonths(monthOf(today), -back));
  const { daysLeft } = nextDeadline(today);

  if (plan === "FREE") {
    // Behind the blur there is only an empty report: the real figure never leaves the server.
    return (
      <div className="relative mx-auto max-w-[820px]">
        <div inert aria-hidden className="blur-[7px] select-none">
          <DeclarationReport month={months[0]} months={months} rows={[]} total={0} daysLeft={daysLeft} />
        </div>
        <div className="absolute inset-0 flex items-center justify-center">
          <UpgradeCard title="Monthly declaration is a Pro feature">
            Let Fatoora sum your month automatically and hand you the exact figure to declare on anae.dz — no spreadsheets.
          </UpgradeCard>
        </div>
      </div>
    );
  }

  const requested = (await searchParams).month;
  const month = months.find((value) => value === requested) ?? months[0];
  const { rows, total } = await getDeclaration(userId, month);
  return (
    <Reveal className="mx-auto max-w-[820px]">
      <DeclarationReport month={month} months={months} rows={rows} total={total} daysLeft={daysLeft} />
    </Reveal>
  );
}
