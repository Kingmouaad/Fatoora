import type { Metadata } from "next";
import { Reveal } from "@/components/motion/reveal";
import { SellerForm } from "@/components/settings/seller-form";
import { getSeller } from "@/server/profile";
import { requireUser } from "@/server/session";

export const metadata: Metadata = { title: "Business details" };

export default async function SettingsPage() {
  const user = await requireUser();
  const seller = await getSeller(user.id);
  return (
    <Reveal className="mx-auto max-w-[640px]">
      <SellerForm seller={seller ?? { email: user.email }} />
    </Reveal>
  );
}
