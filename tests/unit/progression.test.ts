import { describe, expect, it } from "vitest";
import { decideProgression, type ProgressionInput } from "@/lib/rules";

const base: ProgressionInput = { difficulty: "ok", pain: false, level: 2, consecutiveEasy: 0, consecutivePain: 0 };

/** Jalankan beberapa laporan berurutan, meneruskan state counter. */
function run(reports: Array<Pick<ProgressionInput, "difficulty" | "pain">>, start: Partial<ProgressionInput> = {}) {
  let state = { ...base, ...start };
  const actions: string[] = [];
  let last;
  for (const r of reports) {
    last = decideProgression({ ...state, ...r });
    actions.push(last.action);
    state = { ...state, level: last.levelAfter, consecutiveEasy: last.consecutiveEasy, consecutivePain: last.consecutivePain };
  }
  return { actions, state, last: last! };
}

describe("FR-06 — skenario uji (System Design Report Bagian 10)", () => {
  it("(a) 2 sesi 'Terlalu mudah' berturut-turut → naik 1 level", () => {
    const r = run([
      { difficulty: "easy", pain: false },
      { difficulty: "easy", pain: false },
    ]);
    expect(r.actions).toEqual(["SAME", "UP"]);
    expect(r.state.level).toBe(3);
    expect(r.state.consecutiveEasy).toBe(0);
  });

  it("(b) 'Terlalu berat' → turun 1 level", () => {
    const r = decideProgression({ ...base, difficulty: "hard" });
    expect(r).toMatchObject({ action: "DOWN", levelAfter: 1, pauseProgram: false });
  });

  it("(c) nyeri = Ya dua sesi berturut-turut → program dihentikan", () => {
    const r = run(
      [
        { difficulty: "ok", pain: true },
        { difficulty: "ok", pain: true },
      ],
      { level: 3 },
    );
    expect(r.actions).toEqual(["DOWN", "STOP"]);
    expect(r.last.pauseProgram).toBe(true);
  });

  it("(d) level tidak pernah keluar dari rentang 1–3", () => {
    expect(decideProgression({ ...base, level: 1, difficulty: "hard" })).toMatchObject({ action: "SAME", levelAfter: 1 });
    expect(decideProgression({ ...base, level: 3, difficulty: "easy", consecutiveEasy: 5 })).toMatchObject({
      action: "SAME",
      levelAfter: 3,
    });
  });
});

describe("FR-06 — cabang diagram Gambar 3", () => {
  it("nyeri pertama pada L1 → langsung HENTIKAN", () => {
    expect(decideProgression({ ...base, level: 1, pain: true })).toMatchObject({ action: "STOP", pauseProgram: true });
  });

  it("nyeri pertama pada L2 → TURUN 1", () => {
    expect(decideProgression({ ...base, pain: true })).toMatchObject({ action: "DOWN", levelAfter: 1, consecutivePain: 1 });
  });

  it("nyeri mengalahkan jawaban kesulitan (nyeri + terlalu mudah → TURUN)", () => {
    expect(decideProgression({ ...base, pain: true, difficulty: "easy" }).action).toBe("DOWN");
  });

  it("'Pas' → TETAP dan me-reset hitungan", () => {
    expect(decideProgression({ ...base, consecutiveEasy: 1, consecutivePain: 1 })).toEqual({
      action: "SAME",
      levelAfter: 2,
      consecutiveEasy: 0,
      consecutivePain: 0,
      pauseProgram: false,
    });
  });

  it("'Terlalu mudah' yang diselingi 'Pas' tidak menaikkan level", () => {
    const r = run([
      { difficulty: "easy", pain: false },
      { difficulty: "ok", pain: false },
      { difficulty: "easy", pain: false },
    ]);
    expect(r.actions).toEqual(["SAME", "SAME", "SAME"]);
    expect(r.state.level).toBe(2);
  });

  it("nyeri yang diselingi sesi tanpa nyeri tidak dihitung berturut-turut", () => {
    const r = run(
      [
        { difficulty: "ok", pain: true },
        { difficulty: "ok", pain: false },
        { difficulty: "ok", pain: true },
      ],
      { level: 3 },
    );
    expect(r.actions).toEqual(["DOWN", "SAME", "DOWN"]);
    expect(r.last.pauseProgram).toBe(false);
  });

  it("needs_clearance (maxLevel 1): 'Terlalu mudah' berulang tetap L1", () => {
    const r = run(
      [
        { difficulty: "easy", pain: false },
        { difficulty: "easy", pain: false },
        { difficulty: "easy", pain: false },
      ],
      { level: 1, maxLevel: 1 },
    );
    expect(r.actions).toEqual(["SAME", "SAME", "SAME"]);
    expect(r.state.level).toBe(1);
  });

  it("NFR-03: keputusan identik untuk input yang sama (100×)", () => {
    const input: ProgressionInput = { ...base, difficulty: "easy", consecutiveEasy: 1 };
    const first = decideProgression(input);
    for (let i = 0; i < 100; i++) expect(decideProgression(input)).toEqual(first);
  });
});
