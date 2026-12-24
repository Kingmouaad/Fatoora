import "server-only";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import type { ActionResult } from "@/lib/types";
import { RuleError } from "@/server/rule-error";
import { requireUser } from "@/server/session";

/**
 * The steps every mutation shares: session, validation, work, refresh, errors.
 * `work` only runs for a signed-in user with valid data.
 */
export async function runAction<S extends z.ZodType, T>(
  schema: S,
  input: unknown,
  work: (userId: string, data: z.output<S>) => Promise<T>,
): Promise<ActionResult<T>> {
  const user = await requireUser();
  const parsed = schema.safeParse(input);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) fieldErrors[issue.path.join(".")] ??= issue.message;
    return { ok: false, error: Object.values(fieldErrors)[0], fieldErrors };
  }
  try {
    const data = await work(user.id, parsed.data);
    revalidatePath("/", "layout");
    return { ok: true, data };
  } catch (error) {
    if (error instanceof RuleError) return { ok: false, error: error.message };
    console.error(error);
    return { ok: false, error: "Something went wrong. Nothing was saved, please try again." };
  }
}
