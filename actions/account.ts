"use server";

import type { z } from "zod";
import type { Plan } from "@/lib/plan";
import { planSchema, sellerSchema } from "@/lib/schemas";
import { setPlan } from "@/server/account";
import { saveSeller } from "@/server/profile";
import { runAction } from "./run-action";

/** Demo only: no money moves and no card is asked for. */
export async function setPlanAction(plan: Plan) {
  return runAction(planSchema, plan, setPlan);
}

export async function saveSellerAction(input: z.input<typeof sellerSchema>) {
  return runAction(sellerSchema, input, saveSeller);
}
