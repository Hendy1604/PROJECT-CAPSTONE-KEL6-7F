import type { ReactNode } from "react";

/** Kotak peringatan berbingkai merah (mis. "Penting:", "Perhatian:"). */
export function Notice({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div role="note" className="rounded-[var(--radius-card)] border-2 border-accent bg-white px-4 py-3 text-sm">
      <strong>{label}</strong> {children}
    </div>
  );
}
