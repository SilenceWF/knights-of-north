"use client";

import { useState } from "react";

/* Repeater for the jsonb list columns — a player's stat lines, an org's
   social links. Edited as rows, submitted as a single JSON string that
   the server action parses back out. */

type Pair = Record<string, string>;

export function KeyValueField({
  name,
  label,
  valueKey,
  defaultValue,
  help,
}: {
  name: string;
  label: string;
  valueKey: string;
  defaultValue: Pair[];
  help?: string;
}) {
  const [rows, setRows] = useState<Pair[]>(
    defaultValue?.length ? defaultValue.map((r) => ({ ...r })) : [],
  );

  const update = (index: number, key: string, value: string) => {
    setRows((prev) => prev.map((r, i) => (i === index ? { ...r, [key]: value } : r)));
  };

  const add = () => setRows((prev) => [...prev, { label: "", [valueKey]: "" }]);
  const remove = (index: number) => setRows((prev) => prev.filter((_, i) => i !== index));

  // Empty rows are dropped rather than saved as blanks.
  const serialised = JSON.stringify(
    rows.filter((r) => (r.label ?? "").trim() !== "" || (r[valueKey] ?? "").trim() !== ""),
  );

  return (
    <div>
      <label className="label-micro mb-2 block text-lilac/75">{label}</label>
      <input type="hidden" name={name} value={serialised} />

      <div className="space-y-2">
        {rows.map((row, i) => (
          <div key={i} className="flex gap-2">
            <input
              value={row.label ?? ""}
              onChange={(e) => update(i, "label", e.target.value)}
              placeholder="Label"
              aria-label={`${label} ${i + 1} label`}
              className="glass glass-edge min-w-0 flex-1 rounded-lg px-3 py-2.5 text-sm text-frost placeholder:text-lilac/70 focus:outline-none focus-visible:ring-1 focus-visible:ring-ember"
            />
            <input
              value={row[valueKey] ?? ""}
              onChange={(e) => update(i, valueKey, e.target.value)}
              placeholder={valueKey === "href" ? "https://…" : "Value"}
              aria-label={`${label} ${i + 1} ${valueKey}`}
              className="glass glass-edge min-w-0 flex-1 rounded-lg px-3 py-2.5 text-sm text-frost placeholder:text-lilac/70 focus:outline-none focus-visible:ring-1 focus-visible:ring-ember"
            />
            <button
              type="button"
              onClick={() => remove(i)}
              aria-label={`Remove ${label} row ${i + 1}`}
              className="shrink-0 rounded-lg px-3 text-lilac/70 transition-colors hover:bg-live/12 hover:text-live"
            >
              ×
            </button>
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={add}
        className="mt-2 rounded-lg bg-orchid/15 px-3 py-2 font-mono text-[0.625rem] font-bold uppercase tracking-[0.14em] text-frost transition-colors hover:bg-orchid/25"
      >
        + Add row
      </button>

      {help && <p className="mt-1.5 text-xs text-lilac/70">{help}</p>}
    </div>
  );
}
