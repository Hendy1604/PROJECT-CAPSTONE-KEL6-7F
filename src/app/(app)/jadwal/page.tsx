import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ButtonLink } from "@/components/ui/button";
import { Screen } from "@/components/ui/screen";
import { requireUser } from "@/lib/auth/session";
import { getCurrentPlan, type PlanSessionView } from "@/lib/data/plans";
import { cn } from "@/lib/cn";
import { SESSION_TYPE_SHORT, sessionTitle } from "@/lib/rules/labels";
import { DAY_NAMES, DAY_SHORT } from "@/lib/time";
import { PausedNotice } from "./paused-notice";

export const metadata: Metadata = { title: "Jadwal mingguan" };

function TodayCard({ session, day }: { session?: PlanSessionView; day: number }) {
  return (
    <section className="rounded-[var(--radius-card)] bg-ink p-5 text-paper" aria-label="Sesi hari ini">
      <p className="font-display text-xs font-extrabold uppercase tracking-[0.2em]">
        Hari ini · {DAY_NAMES[day - 1]}
      </p>
      {session ? (
        <>
          <h2 className="mt-2 font-display text-2xl font-black uppercase leading-tight">
            {sessionTitle(session.sessionType, session.focus)}
          </h2>
          <p className="mt-1 text-sm text-paper/80">
            {session.exerciseCount} gerakan · sekitar {session.durationMin} menit
          </p>
          {session.status === "done" ? (
            <p className="mt-4 rounded-[var(--radius-card)] bg-paper/10 px-4 py-3 text-center font-semibold">
              ✓ Sesi hari ini selesai. Hebat!
            </p>
          ) : (
            <Link
              href={`/sesi/${session.id}`}
              className="mt-4 flex min-h-14 items-center justify-center rounded-[var(--radius-card)] bg-paper font-display text-sm font-extrabold uppercase tracking-[0.18em] text-ink hover:bg-white"
            >
              Mulai sesi
            </Link>
          )}
        </>
      ) : (
        <>
          <h2 className="mt-2 font-display text-2xl font-black uppercase">Istirahat</h2>
          <p className="mt-1 text-sm text-paper/80">
            Hari pemulihan otot. Tetap aktif ringan, misalnya jalan santai.
          </p>
        </>
      )}
    </section>
  );
}

function DayRow({ day, session, isPast }: { day: number; session?: PlanSessionView; isPast: boolean }) {
  const inner = (
    <>
      <span className="w-10 font-display text-sm font-extrabold">{DAY_SHORT[day - 1]}</span>
      <span className={cn("flex-1", !session && "text-ink-soft")}>
        {session ? SESSION_TYPE_SHORT[session.sessionType] : "Istirahat"}
        {session?.status === "done" && <span className="ml-2 text-sm font-semibold text-ok">✓ Selesai</span>}
        {session?.status === "planned" && isPast && (
          <span className="ml-2 text-xs text-ink-soft">(terlewat)</span>
        )}
      </span>
      {session && <span className="text-sm text-ink-soft">{session.durationMin} mnt</span>}
    </>
  );
  const cls = "flex min-h-14 items-center gap-3 rounded-[var(--radius-card)] border-2 border-ink bg-white px-4";
  return session ? (
    <Link href={`/sesi/${session.id}`} className={cn(cls, "hover:bg-paper")} aria-label={`${DAY_NAMES[day - 1]}: ${sessionTitle(session.sessionType, session.focus)}`}>
      {inner}
    </Link>
  ) : (
    <div className={cls}>{inner}</div>
  );
}

export default async function JadwalPage() {
  const user = await requireUser();
  const plan = await getCurrentPlan(user.id);
  if (!plan) redirect("/assessment");

  if (plan.status === "paused") {
    return (
      <Screen eyebrow={`Level ${plan.overallLevel} · Minggu ${plan.weekNo}`} title="Program dihentikan sementara">
        <PausedNotice />
      </Screen>
    );
  }

  const byDay = new Map(plan.sessions.map((s) => [s.dayOfWeek, s]));
  const today = plan.todayDayOfWeek;
  const doneCount = plan.sessions.filter((s) => s.status === "done").length;

  return (
    <Screen eyebrow={`Level ${plan.overallLevel} · Minggu ${plan.weekNo}`} title="Jadwal latihan minggu ini">
      <p className="-mt-2 mb-5 text-sm text-ink-soft">
        {doneCount} dari {plan.sessions.length} sesi selesai minggu ini.
      </p>
      <ol className="flex flex-col gap-3">
        {[1, 2, 3, 4, 5, 6, 7].map((day) => (
          <li key={day}>
            {day === today ? (
              <TodayCard session={byDay.get(day)} day={day} />
            ) : (
              <DayRow day={day} session={byDay.get(day)} isPast={day < today} />
            )}
          </li>
        ))}
      </ol>
      <div className="mt-8">
        <ButtonLink href="/progres" variant="outline">
          Lihat progres saya
        </ButtonLink>
      </div>
    </Screen>
  );
}
