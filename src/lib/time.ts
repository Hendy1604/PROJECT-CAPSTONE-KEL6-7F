/**
 * Utilitas tanggal berbasis zona waktu pengguna (default Asia/Jakarta).
 * Semua tanggal "hari" direpresentasikan sebagai Date pada 00:00 UTC
 * agar cocok dengan kolom PostgreSQL bertipe DATE.
 */
export const APP_TIME_ZONE = process.env.APP_TIME_ZONE ?? "Asia/Jakarta";

const DAY_MS = 24 * 60 * 60 * 1000;

/** Tanggal lokal hari ini (00:00 UTC pada tanggal tsb). */
export function localToday(now: Date = new Date(), timeZone = APP_TIME_ZONE): Date {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now); // "2026-12-07"
  return new Date(`${parts}T00:00:00.000Z`);
}

/** 1 = Senin … 7 = Minggu */
export function dayOfWeek(date: Date): number {
  const d = date.getUTCDay();
  return d === 0 ? 7 : d;
}

/** Senin pada minggu yang sama. */
export function mondayOf(date: Date): Date {
  return new Date(date.getTime() - (dayOfWeek(date) - 1) * DAY_MS);
}

export function addDays(date: Date, days: number): Date {
  return new Date(date.getTime() + days * DAY_MS);
}

export function weeksBetween(fromMonday: Date, toMonday: Date): number {
  return Math.round((toMonday.getTime() - fromMonday.getTime()) / (7 * DAY_MS));
}

export const DAY_NAMES = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"] as const;
export const DAY_SHORT = ["SEN", "SEL", "RAB", "KAM", "JUM", "SAB", "MIN"] as const;
