"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { PlusIcon } from "@/components/ui/icons";
import type { Client, ClientRow } from "@/lib/types";
import { ClientPanel } from "./client-panel";
import { ClientTable } from "./client-table";

/** Owns one piece of state: which client the panel shows. */
export function ClientsView({ clients, canAdd }: { clients: ClientRow[]; canAdd: boolean }) {
  const [panel, setPanel] = useState<{ client: Client | null }>();

  return (
    <>
      <div className="mb-4 flex items-center gap-4">
        <p className="text-[13px] text-muted">
          <span className="font-semibold text-ink">{clients.length}</span> {clients.length === 1 ? "client" : "clients"}
        </p>
        <Button onClick={() => setPanel({ client: null })} disabled={!canAdd} className="ml-auto">
          <PlusIcon size={15} />
          Add client
        </Button>
      </div>
      <ClientTable clients={clients} onSelect={(client) => setPanel({ client })} />
      {panel && <ClientPanel client={panel.client} onClose={() => setPanel(undefined)} />}
    </>
  );
}
