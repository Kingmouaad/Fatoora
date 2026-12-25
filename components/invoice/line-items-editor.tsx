import { useRef } from "react";
import { flushSync } from "react-dom";
import { MinusIcon, PlusIcon } from "@/components/ui/icons";
import type { InvoiceFormValues } from "@/lib/schemas";

/** Number fields stay text while typing. The key only identifies the row for React. */
export type EditableLine = InvoiceFormValues["lines"][number] & { key: string };

type LineItemsEditorProps = {
  lines: EditableLine[];
  /** Formatted, in the same order as the lines. */
  lineTotals: string[];
  errors: Record<string, string>;
  onChange: (lines: EditableLine[]) => void;
};

const COLUMNS = "sm:grid-cols-[1fr_58px_96px_96px_30px]";

export function emptyLine(): EditableLine {
  return { key: crypto.randomUUID(), description: "", quantity: "1", unitPrice: "" };
}

export function LineItemsEditor({ lines, lineTotals, errors, onChange }: LineItemsEditorProps) {
  const list = useRef<HTMLUListElement>(null);
  const update = (key: string, change: Partial<EditableLine>) =>
    onChange(lines.map((line) => (line.key === key ? { ...line, ...change } : line)));

  function addLine() {
    flushSync(() => onChange([...lines, emptyLine()]));
    list.current?.lastElementChild?.querySelector("input")?.focus(); // ready to type
  }

  return (
    <fieldset className="min-w-0">
      <legend className="mb-2 text-xs text-muted">Line items</legend>
      <div aria-hidden className={`hidden gap-2 px-0.5 pb-1.5 text-[10.5px] tracking-wider text-faint uppercase sm:grid ${COLUMNS}`}>
        <span>Description</span>
        <span className="text-center">Qty</span>
        <span className="text-right">Unit price</span>
        <span className="text-right">Total</span>
      </div>
      <ul ref={list} className="flex flex-col gap-2">
        {lines.map((line, index) => {
          const n = index + 1;
          const invalid = (field: string) => (errors[`lines.${index}.${field}`] ? true : undefined);
          return (
            <li
              key={line.key}
              className={`grid grid-cols-[60px_1fr_1fr_44px] items-center gap-2 max-sm:border-b max-sm:border-line max-sm:pb-3 ${COLUMNS}`}
            >
              <input
                aria-label={`Line ${n} description`}
                aria-invalid={invalid("description")}
                value={line.description}
                onChange={(event) => update(line.key, { description: event.target.value })}
                placeholder="What did you do?"
                maxLength={200}
                className="field text-[13px] max-sm:col-span-4"
              />
              <input
                aria-label={`Line ${n} quantity`}
                aria-invalid={invalid("quantity")}
                type="number"
                min="0.01"
                step="0.01"
                value={line.quantity}
                onChange={(event) => update(line.key, { quantity: event.target.value })}
                className="field px-1.5 text-center font-mono text-[13px]"
              />
              <input
                aria-label={`Line ${n} unit price in dinars`}
                aria-invalid={invalid("unitPrice")}
                type="number"
                min="0"
                step="0.01"
                placeholder="Price"
                value={line.unitPrice}
                onChange={(event) => update(line.key, { unitPrice: event.target.value })}
                className="field px-2 text-right font-mono text-[13px]"
              />
              <output className="overflow-hidden text-right font-mono text-[13px] text-ellipsis whitespace-nowrap text-soft tabular-nums">
                {lineTotals[index]}
              </output>
              <button
                type="button"
                aria-label={`Remove line ${n}`}
                disabled={lines.length === 1}
                onClick={() => onChange(lines.filter((other) => other.key !== line.key))}
                className="flex size-[30px] items-center max-sm:size-11 justify-center rounded-[7px] border border-white/8 text-faint not-disabled:hover:border-rose-500/30 not-disabled:hover:bg-rose-500/12 not-disabled:hover:text-danger disabled:opacity-40"
              >
                <MinusIcon size={14} />
              </button>
            </li>
          );
        })}
      </ul>
      <button
        type="button"
        onClick={addLine}
        className="mt-3 flex w-full items-center justify-center gap-[7px] rounded-[9px] border border-dashed border-white/14 p-[9px] text-[13px] font-medium max-sm:min-h-11 text-muted hover:border-accent/40 hover:text-mint"
      >
        <PlusIcon size={14} />
        Add line
      </button>
    </fieldset>
  );
}
