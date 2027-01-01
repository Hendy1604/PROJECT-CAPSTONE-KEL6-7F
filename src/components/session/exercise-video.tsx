"use client";

import { useState } from "react";

/**
 * Pemutar video panduan yang ringan (NFR-02): hanya poster yang dimuat,
 * iframe YouTube baru dibuat saat pengguna menekan putar. Mendukung juga
 * video offline (.mp4 di folder public/videos).
 */
export function ExerciseVideo({
  videoUrl,
  posterUrl,
  title,
}: {
  videoUrl: string | null;
  posterUrl: string | null;
  title: string;
}) {
  const [playing, setPlaying] = useState(false);
  const frame = "relative aspect-video w-full overflow-hidden rounded-[var(--radius-card)] bg-ink";

  if (!videoUrl) {
    return (
      <div className={`${frame} grid place-items-center text-center text-sm uppercase tracking-[0.2em] text-paper/80`}>
        <span className="px-6">Ikuti langkah gerakan di bawah</span>
      </div>
    );
  }

  if (videoUrl.startsWith("/")) {
    return (
      <video
        className={frame}
        src={videoUrl}
        poster={posterUrl ?? undefined}
        controls
        preload="none"
        playsInline
        aria-label={`Video panduan: ${title}`}
      />
    );
  }

  if (playing) {
    return (
      <div className={frame}>
        <iframe
          className="absolute inset-0 size-full"
          src={`${videoUrl}?autoplay=1&rel=0&modestbranding=1&playsinline=1`}
          title={`Video panduan: ${title}`}
          allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      </div>
    );
  }

  return (
    <button type="button" onClick={() => setPlaying(true)} className={`${frame} group block`} aria-label={`Putar video panduan: ${title}`}>
      {posterUrl && (
        // eslint-disable-next-line @next/next/no-img-element -- poster eksternal ringan, lazy-load
        <img src={posterUrl} alt="" loading="lazy" className="absolute inset-0 size-full object-cover opacity-80" />
      )}
      <span className="absolute inset-0 grid place-items-center">
        <span className="flex items-center gap-2 rounded-full bg-paper px-5 py-3 font-display text-sm font-extrabold uppercase tracking-[0.15em] text-ink shadow-lg group-hover:bg-white">
          <svg aria-hidden viewBox="0 0 24 24" className="size-5 fill-current">
            <path d="M8 5v14l11-7z" />
          </svg>
          Putar video panduan
        </span>
      </span>
    </button>
  );
}
