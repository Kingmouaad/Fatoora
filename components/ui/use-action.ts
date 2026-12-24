import { useState, useTransition } from "react";
import type { ActionResult } from "@/lib/types";

/** Runs a server action and keeps its pending and error state for the component. */
export function useAction<Input, Data>(
  action: (input: Input) => Promise<ActionResult<Data>>,
  onSuccess?: (data: Data) => void,
) {
  const [pending, startTransition] = useTransition();
  const [failure, setFailure] = useState<{ error: string; fieldErrors?: Record<string, string> }>();

  function run(input: Input) {
    startTransition(async () => {
      try {
        const result = await action(input);
        setFailure(result.ok ? undefined : result);
        if (result.ok) onSuccess?.(result.data);
      } catch {
        setFailure({ error: "Could not reach the server. Check your connection and try again." });
      }
    });
  }

  return { run, pending, error: failure?.error, fieldErrors: failure?.fieldErrors ?? {} };
}
