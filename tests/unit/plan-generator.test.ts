import { describe, expect, it } from "vitest";
import { EXERCISES } from "../../prisma/data/exercises";
import {
  eligibleExercises,
  generateWeeklyPlan,
  programLevel,
  type Component,
  type ExerciseInfo,
  type Level,
  type PlanInput,
} from "@/lib/rules";

const catalog: ExerciseInfo[] = EXERCISES.map((e) => ({
  id: e.id,
  component: e.component,
  level: e.level,
  tags: e.tags,
  priority: e.priority,
  timed: e.timed ?? false,
}));
const byId = new Map(catalog.map((e) => [e.id, e]));

const levels = (l: [Level, Level, Level, Level, Level, Level]): Record<Component, Level> => ({
  cardio: l[0],
  upper_strength: l[1],
  lower_strength: l[2],
  core: l[3],
  balance: l[4],
  flexibility: l[5],
});

const mockup = levels([2, 1, 2, 2, 3, 2]);
const input = (over: Partial<PlanInput> = {}): PlanInput => ({
  weekNo: 1,
  componentLevels: mockup,
  flags: [],
  exercises: catalog,
  ...over,
});

const pattern = (plan: ReturnType<typeof generateWeeklyPlan>) =>
  [1, 2, 3, 4, 5, 6, 7].map((d) => plan.sessions.find((s) => s.dayOfWeek === d)?.sessionType ?? "rest");

describe("FR-03 — komposisi jadwal mingguan (Tabel 5.3)", () => {
  it("L1: Sen K · Rab Kes · Jum K · Sab Fl", () => {
    const plan = generateWeeklyPlan(input({ componentLevels: levels([1, 1, 1, 1, 1, 1]) }));
    expect(plan.overallLevel).toBe(1);
    expect(pattern(plan)).toEqual(["strength", "rest", "balance", "rest", "strength", "flexibility", "rest"]);
  });

  it("L2 (contoh mockup): Sen K · Sel Kes · Kam K · Jum Fl · Sab K", () => {
    const plan = generateWeeklyPlan(input());
    expect(plan.overallLevel).toBe(2);
    expect(pattern(plan)).toEqual(["strength", "balance", "rest", "strength", "flexibility", "strength", "rest"]);
  });

  it("L3: ditambah keseimbangan hari Minggu", () => {
    const plan = generateWeeklyPlan(input({ componentLevels: levels([3, 3, 3, 3, 3, 3]) }));
    expect(pattern(plan)).toEqual(["strength", "balance", "rest", "strength", "flexibility", "strength", "balance"]);
  });

  it("fokus sesi kekuatan: terlemah → lainnya → core (mockup: atas, bawah, core)", () => {
    const plan = generateWeeklyPlan(input());
    const foci = plan.sessions.filter((s) => s.sessionType === "strength").map((s) => s.focus);
    expect(foci).toEqual(["upper_strength", "lower_strength", "core"]);
  });

  it("sesi Kamis L2 = kekuatan tubuh bawah, 6 gerakan, 30 menit (sesuai mockup)", () => {
    const thu = generateWeeklyPlan(input()).sessions.find((s) => s.dayOfWeek === 4)!;
    expect(thu.focus).toBe("lower_strength");
    expect(thu.exercises).toHaveLength(6);
    expect(thu.durationMin).toBe(30);
    const first = thu.exercises[0];
    expect(byId.get(first.exerciseId)!.component).toBe("lower_strength");
  });

  it("dosis kekuatan L2 = 2 set × 10, dibatasi level komponen fokus (atas L1 → 2 × 8)", () => {
    const plan = generateWeeklyPlan(input());
    const mon = plan.sessions.find((s) => s.dayOfWeek === 1)!;
    const thu = plan.sessions.find((s) => s.dayOfWeek === 4)!;
    const reps = (s: typeof mon) => s.exercises.find((e) => !e.isTimed)!;
    expect(reps(thu)).toMatchObject({ sets: 2, repsOrSeconds: 10 });
    expect(reps(mon)).toMatchObject({ sets: 2, repsOrSeconds: 8 });
  });

  it("tidak ada gerakan di atas level komponennya dan tidak ada duplikat dalam satu sesi", () => {
    for (const lv of [1, 2, 3] as Level[]) {
      const lvls = levels([lv, lv, lv, lv, lv, lv]);
      const plan = generateWeeklyPlan(input({ componentLevels: lvls }));
      for (const s of plan.sessions) {
        const ids = s.exercises.map((e) => e.exerciseId);
        expect(new Set(ids).size).toBe(ids.length);
        for (const id of ids) {
          const ex = byId.get(id)!;
          expect(ex.level).toBeLessThanOrEqual(lvls[ex.component]);
        }
        expect(s.exercises.length).toBeGreaterThan(0);
      }
    }
  });
});

describe("FR-03 — aturan keamanan pada pemilihan gerakan", () => {
  const allIds = (plan: ReturnType<typeof generateWeeklyPlan>) =>
    plan.sessions.flatMap((s) => s.exercises.map((e) => byId.get(e.exerciseId)!));

  it("joint_issue: 0 gerakan bertag deep_knee_flexion / high_impact (semua level)", () => {
    for (const lv of [1, 2, 3] as Level[]) {
      for (let week = 1; week <= 4; week++) {
        const plan = generateWeeklyPlan(
          input({ weekNo: week, componentLevels: levels([lv, lv, lv, lv, lv, lv]), flags: ["joint_issue"] }),
        );
        const bad = allIds(plan).filter((e) => e.tags.includes("deep_knee_flexion") || e.tags.includes("high_impact"));
        expect(bad).toEqual([]);
      }
    }
  });

  it("tanpa joint_issue, L3 boleh memakai lunge (deep_knee_flexion)", () => {
    const list = eligibleExercises("lower_strength", 3, [], catalog, 1).map((e) => e.id);
    expect(list).toContain("static-lunge");
  });

  it("fall_history: sesi keseimbangan tanpa gerakan no_support dan +5 menit", () => {
    const plan = generateWeeklyPlan(
      input({ componentLevels: levels([3, 3, 3, 3, 3, 3]), flags: ["fall_history"] }),
    );
    const balance = plan.sessions.filter((s) => s.sessionType === "balance");
    expect(balance.length).toBe(2);
    for (const s of balance) {
      expect(s.durationMin).toBe(25);
      expect(s.exercises.map((e) => byId.get(e.exerciseId)!).filter((e) => e.tags.includes("no_support"))).toEqual([]);
    }
  });
});

describe("NFR-03 — determinisme & rotasi", () => {
  it("input sama → jadwal identik (100×)", () => {
    const first = generateWeeklyPlan(input({ flags: ["joint_issue", "fall_history"] }));
    for (let i = 0; i < 100; i++) {
      expect(generateWeeklyPlan(input({ flags: ["joint_issue", "fall_history"] }))).toEqual(first);
    }
  });

  it("gerakan dirotasi menurut nomor minggu", () => {
    const w1 = generateWeeklyPlan(input({ weekNo: 1 })).sessions[0].exercises.map((e) => e.exerciseId);
    const w2 = generateWeeklyPlan(input({ weekNo: 2 })).sessions[0].exercises.map((e) => e.exerciseId);
    expect(w2).not.toEqual(w1);
  });

  it("programLevel = rata-rata level komponen", () => {
    expect(programLevel(mockup)).toBe(2);
    expect(programLevel(levels([1, 1, 1, 2, 2, 2]))).toBe(1);
  });
});
