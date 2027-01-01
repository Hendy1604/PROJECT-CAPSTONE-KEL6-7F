import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ConsistencyChart } from "@/components/progress/consistency-chart";
import { ButtonLink } from "@/components/ui/button";
import { Screen } from "@/components/ui/screen";
import { requireUser } from "@/lib/auth/session";
import { getLatestAssessment } from "@/lib/data/assessments";
import { getProgress } from "@/lib/data/progress";
import { cn } from "@/lib/cn";
import { COMPONENTS } from "@/lib/rules";
import { COMPONENT_LABELS } from "@/lib/rules/labels";

export const metadata: Metadata = { title: "Progres saya" };

const ACTION_TEXT = { UP: "naik", DOWN: "turun", STOP: "dihentikan", SAME: "tetap" } as const;
const dateFmt = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", timeZone: "Asia/Jakarta" });

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div className="rounded-[var(--radius-card)] border-2 border-ink bg-white p-4">
      <p className="font-display text-3xl font-black tabular-nums">{value}</p>
      <p className="text-sm text-ink-soft">{label}</p>
    </div>
  );
}

function Dots({ level }: { level: number }) {
  return (
    <span className="flex gap-1" aria-hidden>
      {[1, 2, 3].map((n) => (
        <span key={n} className={cn("size-3 rounded-full border-2 border-ink", n <= level && "bg-ink")} />
      ))}
    </span>
  );
}

export default async function ProgresPage() {
  const user = await requireUser();
  if (!(await getLatestAssessment(user.id))) redirect("/assessment");
  const p = await getProgress(user.id);
  const thisWeek = p.weeks.at(-1);

  return (
    <Screen eyebrow="Dashboard" title="Progres saya">
      <div className="grid grid-cols-2 gap-3">
        <Stat value={String(p.totalDone)} label="sesi selesai" />
        <Stat value={thisWeek ? `${thisWeek.done}/${thisWeek.planned}` : "0"} label="sesi minggu ini" />
      </div>

      <section className="mt-8" aria-labelledby="konsistensi">
        <h2 id="konsistensi" className="mb-3 font-display text-lg font-extrabold uppercase">
          Konsistensi mingguan
        </h2>
        {p.weeks.length > 0 ? <ConsistencyChart weeks={p.weeks} /> : <p className="text-ink-soft">Belum ada jadwal.</p>}
      </section>

      <section className="mt-8" aria-labelledby="level">
        <h2 id="level" className="mb-3 font-display text-lg font-extrabold uppercase">
          Level per komponen
        </h2>
        <ul className="divide-y-2 divide-line rounded-[var(--radius-card)] border-2 border-ink bg-white">
          {COMPONENTS.map((c) => {
            const now = p.currentLevels[c];
            const start = p.initialLevels?.[c];
            return (
              <li key={c} className="flex items-center gap-3 px-4 py-3">
                <span className="flex-1">{COMPONENT_LABELS[c]}</span>
                {start !== undefined && start !== now && (
                  <span className="text-xs text-ink-soft">
                    awal L{start} {now > start ? "↑" : "↓"}
                  </span>
                )}
                <Dots level={now} />
                <span className="w-6 text-right font-display font-extrabold">L{now}</span>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="mt-8" aria-labelledby="riwayat">
        <h2 id="riwayat" className="mb-3 font-display text-lg font-extrabold uppercase">
          Riwayat perubahan level
        </h2>
        {p.levelChanges.length === 0 ? (
          <p className="text-ink-soft">
            Belum ada perubahan level. Level menyesuaikan otomatis dari laporan setelah setiap sesi.
          </p>
        ) : (
          <ol className="space-y-2">
            {p.levelChanges.slice(0, 10).map((ch) => (
              <li key={ch.date} className="flex items-baseline gap-3 text-sm">
                <span className="w-14 shrink-0 text-ink-soft">{dateFmt.format(new Date(ch.date))}</span>
                <span>
                  {COMPONENT_LABELS[ch.component]} <strong>{ACTION_TEXT[ch.action]}</strong>
                  {ch.action === "STOP" ? " (laporan nyeri)" : ` L${ch.levelBefore} → L${ch.levelAfter}`}
                </span>
              </li>
            ))}
          </ol>
        )}
        <p className="mt-4 text-sm text-ink-soft">
          {p.totalReports} laporan sesi · {p.painReports} dengan keluhan nyeri
        </p>
      </section>

      <div className="mt-8 space-y-3">
        <ButtonLink href="/jadwal">Ke jadwal minggu ini</ButtonLink>
        <ButtonLink href="/assessment" variant="outline">
          Ulangi assessment
        </ButtonLink>
      </div>
    </Screen>
  );
}
