import type { Metadata } from "next";
import Link from "next/link";
import { ClientsView } from "@/components/clients/clients-view";
import { Reveal } from "@/components/motion/reveal";
import { Notice } from "@/components/ui/notice";
import { canAddClient, FREE_LIMITS } from "@/lib/plan";
import { getAccount } from "@/server/account";
import { listClientRows } from "@/server/clients";
import { requireUser } from "@/server/session";

export const metadata: Metadata = { title: "Clients" };

export default async function ClientsPage() {
  const { id: userId } = await requireUser();
  const [{ plan }, clients] = await Promise.all([getAccount(userId), listClientRows(userId)]);
  const canAdd = canAddClient(plan, clients.length);
  return (
    <Reveal className="mx-auto max-w-[1120px]">
      {!canAdd && (
        <div className="mb-4">
          <Notice>
            The Free plan includes {FREE_LIMITS.clients} clients.{" "}
            <Link href="/billing" className="font-semibold underline">
              Upgrade to add more
            </Link>
          </Notice>
        </div>
      )}
      <ClientsView clients={clients} canAdd={canAdd} />
    </Reveal>
  );
}
