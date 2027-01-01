"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ChoiceCard, YesNo } from "@/components/ui/choice";
import { FormError } from "@/components/ui/field";
import { Screen } from "@/components/ui/screen";
import type { Level, ProgressionAction, TrainingComponent } from "@/lib/rules";

export interface ReportOutcome {
  action: ProgressionAction;
  component: TrainingComponent;
  levelBefore: Level;
  levelAfter: Level;
  pauseProgram: boolean;
}

const DIFFICULTY = [
  { value: "easy", label: "Terlalu mudah", hint: "Saya bisa melakukan lebih banyak" },
  { value: "ok", label: "Pas", hint: "Menantang tetapi bisa diselesaikan" },
  { value: "hard", label: "Terlalu berat", hint: "Saya kesulitan menyelesaikannya" },
] as const;

/** FR-05: laporan pasca-sesi sesuai mockup "Bagaimana sesi tadi?". */
export function ReportForm({
  sessionId,
  skippedExerciseIds,
  onDone,
}: {
  sessionId: string;
  skippedExerciseIds: string[];
  onDone: (outcome: ReportOutcome) => void;
}) {
  const [difficulty, setDifficulty] = useState<string>();
  const [pain, setPain] = useState<boolean>();
  const [error, setError] = useState<string>();
  const [pending, setPending] = useState(false);

  async function submit() {
    if (!difficulty || pain === undefined) {
      setError("Mohon jawab kedua pertanyaan terlebih dahulu.");
      return;
    }
    setError(undefined);
    setPending(true);
    try {
      const res = await fetch(`/api/sessions/${sessionId}/report`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ difficulty, pain, skippedExerciseIds }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Laporan gagal dikirim. Coba lagi.");
        return;
      }
      onDone(data.result);
    } catch {
      setError("Tidak dapat terhubung. Periksa koneksi internet Anda.");
    } finally {
      setPending(false);
    }
  }

  return (
    <Screen eyebrow="Sesi selesai" progress={1} title="Bagaimana sesi tadi?">
      <fieldset className="flex flex-col gap-3">
        <legend className="sr-only">Tingkat kesulitan</legend>
        {DIFFICULTY.map((d) => (
          <ChoiceCard
            key={d.value}
            name="difficulty"
            value={d.value}
            checked={difficulty === d.value}
            onChange={(v) => {
              setDifficulty(v);
              setError(undefined);
            }}
            label={d.label}
            hint={d.hint}
          />
        ))}
      </fieldset>
      <div className="mt-6 border-t-2 border-line pt-3">
        <YesNo id="pain" label="Apakah Anda merasa nyeri saat atau setelah latihan?" value={pain} onChange={(v) => {
            setPain(v);
            setError(undefined);
          }} />
      </div>
      <FormError message={error} />
      <div className="mt-auto pt-8">
        <Button onClick={submit} disabled={pending}>
          {pending ? "Mengirim…" : "Kirim laporan"}
        </Button>
      </div>
    </Screen>
  );
}
