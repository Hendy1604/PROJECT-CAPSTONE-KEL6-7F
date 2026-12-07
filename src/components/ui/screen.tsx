import type { ReactNode } from "react";

/**
 * Kerangka satu layar sesuai mockup: label kecil merah, progress bar opsional,
 * judul besar kapital, dan isi. Lebar dibatasi agar nyaman dibaca di desktop.
 */
export function Screen({
  eyebrow,
  title,
  subtitle,
  progress,
  children,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  /** 0–1, menampilkan progress bar di bawah label */
  progress?: number;
  children: ReactNode;
}) {
  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col px-5 py-8 sm:py-12">
      {eyebrow && (
        <p className="font-display text-xs font-extrabold uppercase tracking-[0.2em] text-accent">
          {eyebrow}
        </p>
      )}
      {progress !== undefined && (
        <div
          className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-line"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(progress * 100)}
        >
          <div className="h-full rounded-full bg-accent" style={{ width: `${progress * 100}%` }} />
        </div>
      )}
      <h1 className="mt-5 font-display text-3xl font-black uppercase leading-[1.05] sm:text-4xl">
        {title}
      </h1>
      {subtitle && <p className="mt-3 text-ink-soft">{subtitle}</p>}
      <div className="mt-6 flex flex-1 flex-col">{children}</div>
    </main>
  );
}
