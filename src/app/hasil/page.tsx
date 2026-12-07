import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { logoutAction } from "@/app/(auth)/actions";
import { Button, ButtonLink } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { Screen } from "@/components/ui/screen";
import { requireUser } from "@/lib/auth/session";
import { getLatestAssessment } from "@/lib/data/assessments";
import { weeklySummary, type Level } from "@/lib/rules";
import { COMPONENT_LABELS, FLAG_TEXT, FOCUS_LABELS } from "@/lib/rules/labels";

export const metadata: Metadata = { title: "Hasil assessment" };

function LevelDots({ level }: { level: Level }) {
  return (
    <span className="flex gap-1" aria-hidden>
      {[1, 2, 3].map((i) => (
        <span key={i} className={`h-1.5 w-6 rounded-full ${i <= level ? "bg-accent" : "bg-line"}`} />
      ))}
    </span>
  );
}

export default async function HasilPage() {
  const user = await requireUser();
  const assessment = await getLatestAssessment(user.id);
  if (!assessment) redirect("/assessment");

  const summary = weeklySummary(assessment.overallLevel);

  return (
    <Screen eyebrow="Assessment selesai" progress={1} title="Hasil assessment">
      <section className="rounded-[var(--radius-card)] bg-ink p-5 text-paper">
        <p className="font-display text-xs font-extrabold uppercase tracking-[0.2em]">Level awal Anda</p>
        <p className="mt-1 font-display text-5xl font-black uppercase">Level {assessment.overallLevel}</p>
        <p className="mt-2 text-sm">Fokus utama: {FOCUS_LABELS[assessment.focusComponent]}</p>
      </section>

      <h2 className="mt-8 font-semibold">Hasil per komponen</h2>
      <ul className="mt-2 divide-y divide-line">
        {assessment.components.map((c) => (
          <li key={c.component} className="flex items-center justify-between py-3.5">
            <span>
              {COMPONENT_LABELS[c.component]}
              {c.skipped && <span className="ml-2 text-xs text-ink-soft">(dilewati)</span>}
            </span>
            <span className="flex items-center gap-4">
              <LevelDots level={c.level} />
              <span className="w-6 font-display font-extrabold" aria-label={`Level ${c.level}`}>
                L{c.level}
              </span>
            </span>
          </li>
        ))}
      </ul>

      {assessment.flags.length > 0 && (
        <div className="mt-6 space-y-3">
          {assessment.flags.map((f) => (
            <Notice key={f} label={f === "needs_clearance" ? "Penting:" : "Catatan:"}>
              {FLAG_TEXT[f]}
            </Notice>
          ))}
        </div>
      )}

      <p className="mt-6 text-sm text-ink-soft">
        Program minggu ini: {summary.strength}× kekuatan, {summary.balance}× keseimbangan,{" "}
        {summary.flexibility}× fleksibilitas.
      </p>

      <div className="mt-auto space-y-3 pt-8">
        <ButtonLink href="/jadwal" aria-disabled className="pointer-events-none opacity-50">
          Jadwal · segera hadir
        </ButtonLink>
        <ButtonLink href="/assessment" variant="outline">
          Ulangi assessment
        </ButtonLink>
        <form action={logoutAction}>
          <Button type="submit" variant="outline">
            Keluar
          </Button>
        </form>
        <p className="pt-1 text-center text-xs text-ink-soft">
          Aturan versi {assessment.ruleVersion} ·{" "}
          <Link href="/" className="underline underline-offset-4">
            Beranda
          </Link>
        </p>
      </div>
    </Screen>
  );
}
