import { useId } from "react";

type FieldProps = React.ComponentProps<"input"> & { label: string; error?: string };

/** A labelled input that announces its own error to screen readers. */
export function Field({ label, error, className = "", ...input }: FieldProps) {
  const errorId = useId();
  return (
    <label className="block min-w-0">
      <span className="mb-1.5 block text-xs text-muted">{label}</span>
      <input
        className={`field ${className}`}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        {...input}
      />
      {error && (
        <span id={errorId} className="mt-1 block text-xs text-danger">
          {error}
        </span>
      )}
    </label>
  );
}
