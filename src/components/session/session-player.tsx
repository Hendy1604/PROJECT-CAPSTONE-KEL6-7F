"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { Screen } from "@/components/ui/screen";
import type { SessionDetailView } from "@/lib/data/sessions";
import { ExerciseVideo } from "./exercise-video";
import { ReportForm, type ReportOutcome } from "./report-form";
import { ReportOutcomeScreen } from "./report-outcome";
import { HoldTimer } from "./hold-timer";

function dose(e: SessionDetailView["exercises"][number]) {
  return e.isTimed ? `${e.sets} set × tahan ${e.repsOrSeconds} detik` : `${e.sets} set × ${e.repsOrSeconds} ulangan`;
}

/**
 * Alur sesi latihan (FR-04): satu gerakan per layar, sesuai mockup
 * "Gerakan 2 dari 6". Gerakan yang dilewati dikirim bersama laporan
 * pasca-sesi (FR-05).
 */
export function SessionPlayer({ session, title }: { session: SessionDetailView; title: string }) {
  const total = session.exercises.length;
  const [index, setIndex] = useState(0);
  const [skipped, setSkipped] = useState<string[]>([]);
  const [finished, setFinished] = useState(false);
  const [outcome, setOutcome] = useState<ReportOutcome>();

  function next(skip: boolean) {
    const current = session.exercises[index];
    if (skip) setSkipped((s) => [...s, current.id]);
    if (index + 1 >= total) setFinished(true);
    else {
      setIndex(index + 1);
      window.scrollTo({ top: 0 });
    }
  }

  if (outcome) return <ReportOutcomeScreen outcome={outcome} />;
  if (finished) {
    return (
      <ReportForm
        sessionId={session.id}
        skippedExerciseIds={skipped}
        onDone={(o) => {
          setOutcome(o);
          window.scrollTo({ top: 0 });
        }}
      />
    );
  }

  const e = session.exercises[index];
  return (
    <Screen eyebrow={`${title} · Gerakan ${index + 1} dari ${total}`} progress={index / total} title={e.name}>
      <div className="-mt-3 flex flex-1 flex-col gap-5">
        <ExerciseVideo key={e.id} videoUrl={e.videoUrl} posterUrl={e.posterUrl} title={e.name} />
        <p className="font-display text-xl font-extrabold">{dose(e)}</p>
        {e.isTimed && <HoldTimer key={`t-${e.id}`} seconds={e.repsOrSeconds} />}
        <ol className="list-decimal space-y-2 pl-6 text-lg">
          {e.steps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
        <Notice label="Perhatian:">{e.safetyNote}</Notice>
        {e.videoUrl?.startsWith("http") && (
          <p className="text-xs text-ink-soft">
            Video panduan berbahasa Inggris dari YouTube; ikuti langkah berbahasa Indonesia di atas.
          </p>
        )}
        <div className="mt-auto space-y-3 pt-4">
          <Button onClick={() => next(false)}>Selesai gerakan</Button>
          <Button variant="outline" onClick={() => next(true)}>
            Lewati gerakan
          </Button>
          <p className="text-center text-sm">
            <Link href="/jadwal" className="underline underline-offset-4">
              Keluar dari sesi
            </Link>
          </p>
        </div>
      </div>
    </Screen>
  );
}
