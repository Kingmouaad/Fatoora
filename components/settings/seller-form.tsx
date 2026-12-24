"use client";

import { useState } from "react";
import { saveSellerAction } from "@/actions/account";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Notice } from "@/components/ui/notice";
import { useAction } from "@/components/ui/use-action";
import type { Seller } from "@/lib/types";

export function SellerForm({ seller }: { seller: Partial<Seller> }) {
  const [saved, setSaved] = useState(false);
  const { run, pending, error, fieldErrors } = useAction(saveSellerAction, () => setSaved(true));

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaved(false);
    run(Object.fromEntries(new FormData(event.currentTarget)) as Seller);
  }

  const field = (name: keyof Seller) => ({ name, defaultValue: seller[name], error: fieldErrors[name] });

  return (
    <form data-reveal onSubmit={submit} onChange={() => setSaved(false)} noValidate className="card flex flex-col gap-4 p-4 sm:p-[22px]">
      <p className="text-[13px] text-muted">
        These details appear on new invoices. Invoices you already issued keep the details they were issued with.
      </p>
      <Field label="Business name" placeholder="Your name — Studio" required {...field("name")} />
      <Field label="Address" placeholder="Street, city, wilaya" required {...field("address")} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="NIF" placeholder="15 digits" inputMode="numeric" required className="font-mono" {...field("nif")} />
        <Field label="NIS" placeholder="Statistical ID" required className="font-mono" {...field("nis")} />
        <Field label="ANAE card number" placeholder="AE-00-0000000" required className="font-mono" {...field("anae")} />
        <Field label="Phone (optional)" type="tel" placeholder="+213 ..." className="font-mono" {...field("phone")} />
      </div>
      <Field label="Email (optional)" type="email" placeholder="name@company.dz" {...field("email")} />
      {error && <Notice tone="error">{error}</Notice>}
      <div className="flex items-center gap-4">
        <Button type="submit" disabled={pending}>
          {pending ? "Saving…" : "Save details"}
        </Button>
        <span aria-live="polite" className="text-[13px] text-[#86efac]">
          {saved && "✓ Saved"}
        </span>
      </div>
    </form>
  );
}
