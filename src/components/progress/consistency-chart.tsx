"use client";

import { useState } from "react";
import type { WeekConsistency } from "@/lib/data/progress";

/**
 * Batang konsistensi mingguan (% sesi selesai). Satu seri → satu warna,
 * tanpa legenda; nilai tampil saat batang disentuh/di-hover, dan tabel
 * tersedia sebagai tampilan alternatif (aksesibilitas).
 */
export function ConsistencyChart({ weeks }: { weeks: WeekConsistency[] }) {
  const [active, setActive] = useState<number | null>(weeks.length ? weeks.length - 1 : null);
  const H = 140;
  const shown = active !== null ? weeks[active] : null;

  return (
    <figure>
      <div className="mb-2 h-6 text-sm" aria-live="polite">
        {shown && (
          <span>
            <strong>Minggu {shown.weekNo}</strong>: {shown.done} dari {shown.planned} sesi ({shown.percent}%)
          </span>
        )}
      </div>
      <div className="relative" style={{ height: H + 24 }}>
        {[0, 50, 100].map((g) => (
          <div
            key={g}
            className="absolute inset-x-0 border-t border-line text-[10px] text-ink-soft"
            style={{ top: H - (g / 100) * H }}
          >
            <span className="absolute -top-2 right-0 bg-paper pl-1">{g}%</span>
          </div>
        ))}
        <div className="absolute inset-x-0 top-0 flex items-end gap-2 pr-8" style={{ height: H }}>
          {weeks.map((w, i) => (
            <button
              key={w.weekNo}
              type="button"
              onMouseEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
              onClick={() => setActive(i)}
              aria-label={`Minggu ${w.weekNo}: ${w.done} dari ${w.planned} sesi, ${w.percent} persen`}
              className="group flex h-full flex-1 items-end justify-center"
            >
              <span
                className={`block w-full max-w-10 rounded-t-[4px] transition-colors ${
                  active === i ? "bg-accent" : "bg-accent/70 group-hover:bg-accent"
                }`}
                style={{ height: Math.max(2, (w.percent / 100) * H) }}
              />
            </button>
          ))}
        </div>
        <div className="absolute inset-x-0 flex gap-2 pr-8 text-center text-xs text-ink-soft" style={{ top: H + 6 }}>
          {weeks.map((w) => (
            <span key={w.weekNo} className="flex-1">
              M{w.weekNo}
            </span>
          ))}
        </div>
      </div>
      <figcaption className="sr-only">Persentase sesi selesai per minggu</figcaption>
      <details className="mt-3 text-sm">
        <summary className="cursor-pointer font-semibold">Lihat sebagai tabel</summary>
        <table className="mt-2 w-full text-left">
          <thead>
            <tr className="border-b border-line">
              <th className="py-1 font-semibold">Minggu</th>
              <th className="py-1 font-semibold">Selesai</th>
              <th className="py-1 font-semibold">Konsistensi</th>
            </tr>
          </thead>
          <tbody>
            {weeks.map((w) => (
              <tr key={w.weekNo} className="border-b border-line/60">
                <td className="py-1">Minggu {w.weekNo}</td>
                <td className="py-1">
                  {w.done}/{w.planned}
                </td>
                <td className="py-1">{w.percent}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  );
}
