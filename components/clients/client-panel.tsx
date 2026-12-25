"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { useRef, useState } from "react";
import { createClientAction, deleteClientAction, updateClientAction } from "@/actions/clients";
import { MOTION_OK } from "@/components/motion/reveal";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { CloseIcon } from "@/components/ui/icons";
import { Notice } from "@/components/ui/notice";
import { useAction } from "@/components/ui/use-action";
import type { ActionResult, Client, ClientDetails } from "@/lib/types";

type ClientPanelProps = {
  /** null = add a new client */
  client: Client | null;
  onClose: () => void;
};

/** A native <dialog>: the browser traps focus, handles Escape and gives focus back. */
export function ClientPanel({ client, onClose }: ClientPanelProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [closing, setClosing] = useState(false);
  const close = () => setClosing(true);

  useGSAP(() => {
    dialog.current?.showModal();
    gsap.matchMedia().add(MOTION_OK, () => {
      gsap.from(dialog.current, { xPercent: 100, duration: 0.35, ease: "power3.out" });
    });
  });

  // The parent removes the panel only after it has slid out.
  useGSAP(
    () => {
      if (!closing) return;
      const duration = window.matchMedia(MOTION_OK).matches ? 0.22 : 0;
      gsap.to(dialog.current, {
        xPercent: 100,
        duration,
        ease: "power2.in",
        overwrite: true,
        onComplete: () => {
          dialog.current?.close(); // this is what sends focus back to the row
          onClose();
        },
      });
    },
    { dependencies: [closing] },
  );

  const save = useAction(
    (details: ClientDetails): Promise<ActionResult<unknown>> =>
      client ? updateClientAction({ ...details, id: client.id }) : createClientAction(details),
    close,
  );
  const remove = useAction(deleteClientAction, close);
  const pending = save.pending || remove.pending;
  const error = save.error ?? remove.error;

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    save.run(Object.fromEntries(new FormData(event.currentTarget)) as ClientDetails);
  }

  const field = (name: keyof ClientDetails) => ({
    name,
    defaultValue: client?.[name],
    error: save.fieldErrors[name],
  });

  return (
    <dialog
      ref={dialog}
      aria-labelledby="client-panel-title"
      onCancel={(event) => {
        event.preventDefault();
        close();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) close();
      }}
      className="fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-none w-[420px] max-w-full border-l border-white/8 bg-field p-0 text-ink shadow-[-30px_0_60px_rgba(0,0,0,.5)] backdrop:bg-black/50"
    >
      <form onSubmit={submit} noValidate className="px-5 py-[26px] sm:px-7">
        <div className="mb-[22px] flex items-center">
          <h2 id="client-panel-title" className="text-[17px] font-[650]">
            {client ? "Edit client" : "New client"}
          </h2>
          <button
            type="button"
            onClick={close}
            aria-label="Close"
            className="ml-auto flex size-8 max-sm:size-11 items-center justify-center rounded-lg border border-white/8 text-muted hover:bg-white/5"
          >
            <CloseIcon size={15} />
          </button>
        </div>
        <div className="flex flex-col gap-[15px]">
          <Field label="Business / client name" placeholder="e.g. Atlas Technologies" required {...field("name")} />
          <div className="grid grid-cols-2 gap-3">
            <Field label="NIF" placeholder="15 digits" inputMode="numeric" className="font-mono" {...field("nif")} />
            <Field label="NIS" placeholder="Statistical ID" className="font-mono" {...field("nis")} />
          </div>
          <Field label="Address" placeholder="Street, city, wilaya" {...field("address")} />
          <Field label="Email" type="email" placeholder="name@company.dz" {...field("email")} />
          <Field label="Phone" type="tel" placeholder="+213 ..." className="font-mono" {...field("phone")} />
          {error && <Notice tone="error">{error}</Notice>}
        </div>
        <div className="mt-[26px] flex gap-2.5">
          <Button variant="ghost" onClick={close} className="flex-1">
            Cancel
          </Button>
          <Button type="submit" disabled={pending} className="flex-1">
            {save.pending ? "Saving…" : "Save client"}
          </Button>
        </div>
        {client && (
          <Button
            variant="danger"
            disabled={pending}
            onClick={() => {
              if (window.confirm(`Delete ${client.name}?`)) remove.run(client.id);
            }}
            className="mt-2.5 w-full"
          >
            Delete client
          </Button>
        )}
      </form>
    </dialog>
  );
}
