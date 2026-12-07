import { describe, expect, it } from "vitest";
import {
  averageLevel,
  scoreAssessment,
  scoreComponent,
  weeklySummary,
  type FitnessResults,
  type ScreeningAnswers,
} from "@/lib/rules";

const noRisk: ScreeningAnswers = {
  heart_disease: false,
  chest_pain: false,
  dizziness: false,
  bone_joint_issue: false,
  on_medication: false,
  fell_last_12_months: false,
};

/** Contoh dari mockup: L2, L1, L2, L2, L3, L2 → Level 2, fokus kekuatan atas. */
const mockupFitness: FitnessResults = {
  cardio: 80,
  upper_strength: 8,
  lower_strength: 12,
  core: 30,
  balance: 35,
  flexibility: 0,
};

const allSkipped: FitnessResults = {
  cardio: null,
  upper_strength: null,
  lower_strength: null,
  core: null,
  balance: null,
  flexibility: null,
};

describe("scoreComponent — ambang Tabel 5.1", () => {
  it.each([
    ["cardio", 69, 1],
    ["cardio", 70, 2],
    ["cardio", 99, 2],
    ["cardio", 100, 3],
    ["upper_strength", 9, 1],
    ["upper_strength", 10, 2],
    ["upper_strength", 20, 3],
    ["lower_strength", 14, 2],
    ["lower_strength", 15, 3],
    ["core", 19, 1],
    ["core", 44, 2],
    ["core", 45, 3],
    ["balance", 29, 2],
    ["balance", 30, 3],
    ["flexibility", -11, 1],
    ["flexibility", -10, 2],
    ["flexibility", 4, 2],
    ["flexibility", 5, 3],
  ] as const)("%s = %d → L%d", (component, value, expected) => {
    expect(scoreComponent(component, value)).toBe(expected);
  });

  it("tes dilewati (null) dihitung L1", () => {
    expect(scoreComponent("balance", null)).toBe(1);
  });
});

describe("averageLevel — pembulatan 0,5 ke bawah", () => {
  it("rata-rata 2,5 → 2", () => expect(averageLevel([2, 3])).toBe(2));
  it("rata-rata 1,5 → 1", () => expect(averageLevel([1, 2])).toBe(1));
  it("rata-rata 2,67 → 3", () => expect(averageLevel([2, 3, 3])).toBe(3));
  it("rata-rata 1,33 → 1", () => expect(averageLevel([1, 1, 2])).toBe(1));
});

describe("scoreAssessment (FR-02)", () => {
  it("contoh mockup → Level 2, fokus kekuatan atas", () => {
    const r = scoreAssessment({ screening: noRisk, fitness: mockupFitness });
    expect(r.components.map((c) => c.level)).toEqual([2, 1, 2, 2, 3, 2]);
    expect(r.overallLevel).toBe(2);
    expect(r.focusComponent).toBe("upper_strength");
    expect(r.flags).toEqual([]);
    expect(r.cappedByClearance).toBe(false);
  });

  it("semua tes dilewati → semua L1, fokus kekuatan atas (urutan tie-break)", () => {
    const r = scoreAssessment({ screening: noRisk, fitness: allSkipped });
    expect(r.components.every((c) => c.level === 1 && c.skipped)).toBe(true);
    expect(r.overallLevel).toBe(1);
    expect(r.focusComponent).toBe("upper_strength");
  });

  it.each(["heart_disease", "chest_pain", "dizziness"] as const)(
    "skrining %s = Ya → needs_clearance dan level maksimum L1",
    (q) => {
      const strong: FitnessResults = {
        cardio: 120,
        upper_strength: 25,
        lower_strength: 20,
        core: 60,
        balance: 40,
        flexibility: 10,
      };
      const r = scoreAssessment({ screening: { ...noRisk, [q]: true }, fitness: strong });
      expect(r.flags).toEqual(["needs_clearance"]);
      expect(r.cappedByClearance).toBe(true);
      expect(r.overallLevel).toBe(1);
      expect(r.components.every((c) => c.level === 1 && c.measuredLevel === 3)).toBe(true);
    },
  );

  it("masalah sendi → flag joint_issue tanpa mengubah level", () => {
    const r = scoreAssessment({
      screening: { ...noRisk, bone_joint_issue: true },
      fitness: mockupFitness,
    });
    expect(r.flags).toEqual(["joint_issue"]);
    expect(r.overallLevel).toBe(2);
  });

  it("riwayat jatuh + obat → flag fall_history dan on_medication (urutan tetap)", () => {
    const r = scoreAssessment({
      screening: { ...noRisk, fell_last_12_months: true, on_medication: true },
      fitness: mockupFitness,
    });
    expect(r.flags).toEqual(["on_medication", "fall_history"]);
    expect(r.overallLevel).toBe(2);
  });

  it("fokus memakai level terendah: keseimbangan bila hanya keseimbangan L1", () => {
    const r = scoreAssessment({
      screening: noRisk,
      fitness: { ...mockupFitness, upper_strength: 15, balance: 5 },
    });
    expect(r.focusComponent).toBe("balance");
  });
});

describe("NFR-03 — konsistensi rule engine", () => {
  it("input sama dijalankan 100× → output identik", () => {
    const input = { screening: { ...noRisk, bone_joint_issue: true }, fitness: mockupFitness };
    const first = scoreAssessment(input);
    for (let i = 0; i < 100; i++) {
      expect(scoreAssessment(input)).toEqual(first);
    }
  });
});

describe("weeklySummary — Tabel 5.3", () => {
  it("L1: 2 kekuatan, 1 keseimbangan, 1 fleksibilitas", () =>
    expect(weeklySummary(1)).toEqual({ strength: 2, balance: 1, flexibility: 1 }));
  it("L2: 3 kekuatan, 1 keseimbangan, 1 fleksibilitas", () =>
    expect(weeklySummary(2)).toEqual({ strength: 3, balance: 1, flexibility: 1 }));
  it("L3: 3 kekuatan, 2 keseimbangan, 1 fleksibilitas", () =>
    expect(weeklySummary(3)).toEqual({ strength: 3, balance: 2, flexibility: 1 }));
});
