"use client";

import { cn } from "@/lib/cn";

/** Kartu pilihan radio besar (fase menopause, tingkat kesulitan). */
export function ChoiceCard({
  name,
  value,
  checked,
  onChange,
  label,
  hint,
}: {
  name: string;
  value: string;
  checked: boolean;
  onChange: (value: string) => void;
  label: string;
  hint?: string;
}) {
  return (
    <label
      className={cn(
        "flex min-h-16 cursor-pointer items-center gap-4 rounded-[var(--radius-card)] border-2 border-ink px-4 py-3 transition-colors",
        checked ? "bg-ink text-paper" : "bg-white hover:bg-paper",
      )}
    >
      <input
        type="radio"
        name={name}
        value={value}
        checked={checked}
        onChange={() => onChange(value)}
        className="peer sr-only"
      />
      <span
        aria-hidden
        className={cn(
          "grid size-6 shrink-0 place-items-center rounded-full border-2 peer-focus-visible:outline-3 peer-focus-visible:outline-accent",
          checked ? "border-paper" : "border-ink-soft",
        )}
      >
        {checked && <span className="size-3 rounded-full bg-accent" />}
      </span>
      <span>
        <span className="block font-semibold">{label}</span>
        {hint && <span className={cn("text-sm", checked ? "text-paper/80" : "text-ink-soft")}>{hint}</span>}
      </span>
    </label>
  );
}

/** Pasangan tombol YA / TIDAK (skrining, laporan nyeri). */
export function YesNo({
  label,
  value,
  onChange,
  id,
}: {
  label: string;
  value: boolean | undefined;
  onChange: (value: boolean) => void;
  id: string;
}) {
  const btn = (selected: boolean) =>
    cn(
      "min-h-12 min-w-16 rounded-[var(--radius-card)] border-2 border-ink px-3 font-display text-sm font-extrabold uppercase",
      selected ? "bg-ink text-paper" : "bg-white text-ink hover:bg-paper",
    );
  return (
    <div role="radiogroup" aria-labelledby={id} className="flex items-center justify-between gap-4 py-3">
      <p id={id} className="flex-1">
        {label}
      </p>
      <div className="flex shrink-0 gap-2">
        <button type="button" role="radio" aria-checked={value === true} className={btn(value === true)} onClick={() => onChange(true)}>
          Ya
        </button>
        <button type="button" role="radio" aria-checked={value === false} className={btn(value === false)} onClick={() => onChange(false)}>
          Tidak
        </button>
      </div>
    </div>
  );
}
