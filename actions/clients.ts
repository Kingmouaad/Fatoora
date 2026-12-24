"use server";

import { z } from "zod";
import { clientSchema } from "@/lib/schemas";
import { createClient, deleteClient, updateClient } from "@/server/clients";
import { runAction } from "./run-action";

export async function createClientAction(input: z.input<typeof clientSchema>) {
  return runAction(clientSchema, input, createClient);
}

const updateSchema = clientSchema.extend({ id: z.string() });

export async function updateClientAction(input: z.input<typeof updateSchema>) {
  return runAction(updateSchema, input, (userId, { id, ...details }) => updateClient(userId, id, details));
}

export async function deleteClientAction(id: string) {
  return runAction(z.string(), id, deleteClient);
}
