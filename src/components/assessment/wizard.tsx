"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ChoiceCard, YesNo } from "@/components/ui/choice";
import { Field, FormError, inputClass } from "@/components/ui/field";
import { Notice } from "@/components/ui/notice";
import { Screen } from "@/components/ui/screen";
import { deriveFlags } from "@/lib/rules/level-scorer";
import {
  COMPONENTS,
  MENOPAUSE_PHASES,
  SCREENING_QUESTIONS,
  type Component,
  type MenopausePhase,
  type ScreeningQuestion,
} from "@/lib/rules/types";
import {
  COMPONENT_LABELS,
  FITNESS_TESTS,
  FLAG_TEXT,
  PHASE_OPTIONS,
  SCREENING_TEXT,
} from "@/lib/rules/labels";
import { fitnessSchema, profileSchema } from "@/lib/validation/assessment";

type Step = "profile" | "screening" | "screening2" | "fitness";

const STEP_META: Record<Step, { eyebrow: string; progress: number }> = {
  profile: { eyebrow: "Assessment · Langkah 1 dari 4", progress: 0.25 },
  screening: { eyebrow: "Assessment · Langkah 2 dari 4", progress: 0.5 },
  screening2: { eyebrow: "Assessment · Langkah 2 dari 4", progress: 0.5 },
  fitness: { eyebrow: "Assessment · Langkah 3 dari 4", progress: 0.75 },
};

/** "" → undefined; "12,5" → 12.5 */
function toNumber(v: string): number | undefined {
  const t = v.trim().replace(",", ".");
  if (t === "") return undefined;
  const n = Number(t);
  return Number.isFinite(n) ? n : NaN;
}

export function AssessmentWizard({ defaultName }: { defaultName: string }) {
  const router = useRouter();
  const [step, setStep] = useState<Step>("profile");

  // Langkah 1 — profil
  const [profile, setProfile] = useState({ name: defaultName, age: "", heightCm: "", weightKg: "" });
  const [phase, setPhase] = useState<MenopausePhase | undefined>();
  const [profileErrors, setProfileErrors] = useState<Record<string, string>>({});

  // Langkah 2 — skrining
  const [screening, setScreening] = useState<Partial<Record<ScreeningQuestion, boolean>>>({});
  const [screeningError, setScreeningError] = useState<string>();
  const [acknowledged, setAcknowledged] = useState(false);

  // Langkah 3 — tes kebugaran
  const [fitness, setFitness] = useState<Record<Component, string>>(
    Object.fromEntries(COMPONENTS.map((c) => [c, ""])) as Record<Component, string>,
  );
  const [fitnessErrors, setFitnessErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string>();
  const [submitting, setSubmitting] = useState(false);

  const allAnswered = SCREENING_QUESTIONS.every((q) => screening[q] !== undefined);
  const flags = allAnswered ? deriveFlags(screening as Record<ScreeningQuestion, boolean>) : [];
  const needsClearance = flags.includes("needs_clearance");

  function parsedProfile() {
    return profileSchema.safeParse({
      name: profile.name,
      age: toNumber(profile.age),
      heightCm: toNumber(profile.heightCm),
      weightKg: toNumber(profile.weightKg),
      menopausePhase: phase,
    });
  }

  function nextFromProfile() {
    const r = parsedProfile();
    if (!r.success) {
      const errs: Record<string, string> = {};
      for (const i of r.error.issues) errs[String(i.path[0])] ??= i.message;
      setProfileErrors(errs);
      return;
    }
    setProfileErrors({});
    setStep("screening");
  }

  function nextFromScreening() {
    if (!allAnswered) {
      setScreeningError("Jawab semua pertanyaan terlebih dahulu.");
      return;
    }
    setScreeningError(undefined);
    setStep("screening2");
  }

  async function submit(skipAll: boolean) {
    setSubmitError(undefined);
    const fitnessValues = Object.fromEntries(
      COMPONENTS.map((c) => [c, skipAll ? null : (toNumber(fitness[c]) ?? null)]),
    );
    const fr = fitnessSchema.safeParse(fitnessValues);
    if (!fr.success) {
      const errs: Record<string, string> = {};
      for (const i of fr.error.issues) errs[String(i.path[0])] ??= i.message;
      setFitnessErrors(errs);
      return;
    }
    setFitnessErrors({});

    const p = parsedProfile();
    if (!p.success) {
      setStep("profile");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/assessments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          profile: p.data,
          screening,
          fitness: fr.data,
          acknowledgedClearance: acknowledged,
        }),
      });
      if (res.status === 401) {
        router.push("/login?next=/assessment");
        return;
      }
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        setSubmitError(data.error ?? "Gagal menyimpan assessment. Coba lagi.");
        return;
      }
      router.push("/hasil");
      router.refresh();
    } catch {
      setSubmitError("Koneksi terputus. Periksa internet Anda lalu coba lagi.");
    } finally {
      setSubmitting(false);
    }
  }

  const back = (to: Step) => (
    <button
      type="button"
      onClick={() => setStep(to)}
      className="mb-4 self-start text-sm font-semibold underline underline-offset-4"
    >
      ← Kembali
    </button>
  );

  const meta = STEP_META[step];

  if (step === "profile") {
    return (
      <Screen eyebrow={meta.eyebrow} progress={meta.progress} title="Kenalan dulu">
        <div className="flex flex-1 flex-col gap-5">
          <Field
            id="name"
            label="Nama lengkap"
            value={profile.name}
            onChange={(e) => setProfile({ ...profile, name: e.target.value })}
            error={profileErrors.name}
            autoComplete="name"
          />
          <div className="grid grid-cols-3 gap-3">
            <Field id="age" label="Usia" inputMode="numeric" value={profile.age} onChange={(e) => setProfile({ ...profile, age: e.target.value })} error={profileErrors.age} />
            <Field id="heightCm" label="Tinggi (cm)" inputMode="decimal" value={profile.heightCm} onChange={(e) => setProfile({ ...profile, heightCm: e.target.value })} error={profileErrors.heightCm} />
            <Field id="weightKg" label="Berat (kg)" inputMode="decimal" value={profile.weightKg} onChange={(e) => setProfile({ ...profile, weightKg: e.target.value })} error={profileErrors.weightKg} />
          </div>
          <fieldset className="flex flex-col gap-3">
            <legend className="mb-3 font-semibold">Fase Anda saat ini</legend>
            {MENOPAUSE_PHASES.map((p) => (
              <ChoiceCard
                key={p}
                name="phase"
                value={p}
                checked={phase === p}
                onChange={(v) => setPhase(v as MenopausePhase)}
                label={PHASE_OPTIONS[p].label}
                hint={PHASE_OPTIONS[p].hint}
              />
            ))}
            {profileErrors.menopausePhase && (
              <p className="text-sm font-medium text-accent">{profileErrors.menopausePhase}</p>
            )}
          </fieldset>
          <div className="mt-auto pt-6">
            <Button onClick={nextFromProfile}>Lanjut</Button>
          </div>
        </div>
      </Screen>
    );
  }

  if (step === "screening") {
    return (
      <Screen
        eyebrow={meta.eyebrow}
        progress={meta.progress}
        title="Skrining kesehatan"
        subtitle="Bagian 1 dari 2. Jawab dengan jujur agar latihan aman."
      >
        {back("profile")}
        <div className="flex flex-1 flex-col">
          <div className="divide-y divide-line">
            {SCREENING_QUESTIONS.map((q, i) => (
              <YesNo
                key={q}
                id={`q-${q}`}
                label={`${i + 1}. ${SCREENING_TEXT[q]}`}
                value={screening[q]}
                onChange={(v) => setScreening({ ...screening, [q]: v })}
              />
            ))}
          </div>
          <div className="mt-4">
            <Notice label="Penting:">
              jika jawaban nomor 1–3 adalah Ya, kami menyarankan konsultasi dokter sebelum mulai latihan.
            </Notice>
          </div>
          <div className="mt-auto space-y-3 pt-6">
            <FormError message={screeningError} />
            <Button onClick={nextFromScreening}>Lanjut</Button>
          </div>
        </div>
      </Screen>
    );
  }

  if (step === "screening2") {
    return (
      <Screen
        eyebrow={meta.eyebrow}
        progress={meta.progress}
        title="Catatan keamanan"
        subtitle="Bagian 2 dari 2. Program akan disesuaikan dengan jawaban Anda."
      >
        {back("screening")}
        <div className="flex flex-1 flex-col gap-3">
          {flags.length === 0 ? (
            <div className="rounded-[var(--radius-card)] border-2 border-ink bg-white p-4">
              Tidak ada catatan khusus. Anda dapat mulai dengan program sesuai hasil tes kebugaran.
            </div>
          ) : (
            flags.map((f) => (
              <Notice key={f} label={f === "needs_clearance" ? "Penting:" : "Catatan:"}>
                {FLAG_TEXT[f]}
              </Notice>
            ))
          )}

          {needsClearance && (
            <label className="mt-2 flex cursor-pointer gap-3 rounded-[var(--radius-card)] border-2 border-ink bg-white p-4 text-sm">
              <input
                type="checkbox"
                checked={acknowledged}
                onChange={(e) => setAcknowledged(e.target.checked)}
                className="mt-0.5 size-6 shrink-0 accent-[var(--color-accent)]"
              />
              <span>
                Saya memahami saran untuk berkonsultasi dengan dokter dan akan berlatih dengan
                intensitas rendah.
              </span>
            </label>
          )}

          <div className="mt-auto pt-6">
            <Button onClick={() => setStep("fitness")} disabled={needsClearance && !acknowledged}>
              Lanjut
            </Button>
          </div>
        </div>
      </Screen>
    );
  }

  return (
    <Screen
      eyebrow={meta.eyebrow}
      progress={meta.progress}
      title="Tes kebugaran di rumah"
      subtitle="Isi hasil tes Anda. Kosongkan tes yang tidak nyaman."
    >
      {back("screening2")}
      <div className="flex flex-1 flex-col">
        <div className="flex flex-col gap-4">
          {COMPONENTS.map((c) => (
            <div key={c}>
              <div className="flex items-center justify-between gap-4">
                <label htmlFor={`fit-${c}`} className="flex-1">
                  <span className="block font-semibold">{COMPONENT_LABELS[c]}</span>
                  <span className="text-sm text-ink-soft">
                    {FITNESS_TESTS[c].test} · {FITNESS_TESTS[c].unit}
                  </span>
                </label>
                <input
                  id={`fit-${c}`}
                  inputMode={c === "flexibility" ? "text" : "numeric"}
                  value={fitness[c]}
                  onChange={(e) => setFitness({ ...fitness, [c]: e.target.value })}
                  aria-invalid={fitnessErrors[c] ? true : undefined}
                  className={`${inputClass} w-24 shrink-0 text-center`}
                  placeholder="–"
                />
              </div>
              {fitnessErrors[c] && <p className="mt-1 text-sm font-medium text-accent">{fitnessErrors[c]}</p>}
            </div>
          ))}
        </div>
        <div className="mt-auto space-y-3 pt-8">
          <FormError message={submitError} />
          <Button onClick={() => submit(false)} disabled={submitting}>
            {submitting ? "Menghitung…" : "Hitung level saya"}
          </Button>
          <Button variant="outline" onClick={() => submit(true)} disabled={submitting}>
            Lewati tes
          </Button>
        </div>
      </div>
    </Screen>
  );
}
