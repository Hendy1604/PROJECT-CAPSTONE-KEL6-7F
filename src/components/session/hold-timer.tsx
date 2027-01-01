"use client";

import { useEffect, useState } from "react";

/** Hitung mundur sederhana untuk gerakan tahan (mis. plank, berdiri satu kaki). */
export function HoldTimer({ seconds }: { seconds: number }) {
  const [left, setLeft] = useState<number | null>(null);

  useEffect(() => {
    if (left === null || left <= 0) return;
    const t = setTimeout(() => setLeft(left - 1), 1000);
    return () => clearTimeout(t);
  }, [left]);

  const running = left !== null && left > 0;
  return (
    <div className="flex items-center gap-3 rounded-[var(--radius-card)] border-2 border-ink bg-white p-3">
      <span className="w-20 text-center font-display text-3xl font-black tabular-nums" aria-live="polite">
        {left === null ? seconds : left}
        <span className="text-base">s</span>
      </span>
      <button
        type="button"
        onClick={() => setLeft(running ? null : seconds)}
        className="min-h-12 flex-1 rounded-[var(--radius-card)] bg-accent px-4 font-display text-sm font-extrabold uppercase tracking-[0.15em] text-white"
      >
        {running ? "Ulangi" : left === 0 ? "Selesai! Ulangi" : "Mulai hitung"}
      </button>
    </div>
  );
}
