"use client";

import { useRouter } from "next/navigation";

type MonthSelectProps = { month: string; options: { value: string; label: string }[] };

/** The month lives in the URL, so it survives a refresh and the server loads the right data. */
export function MonthSelect({ month, options }: MonthSelectProps) {
  const router = useRouter();
  return (
    <label className="mb-[18px] flex items-center gap-3 text-[13px] text-muted">
      Declaration period
      <select
        value={month}
        onChange={(event) => router.push(`/declaration?month=${event.target.value}`)}
        className="field w-auto font-medium"
      >
        {options.map(({ value, label }) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </select>
    </label>
  );
}
