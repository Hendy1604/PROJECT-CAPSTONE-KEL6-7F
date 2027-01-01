import { expect, test } from "@playwright/test";
import { currentPlan, onboardMockupUser, register } from "./helpers";

test.describe("FR-03 – FR-07: jadwal, sesi, laporan, progresi, dashboard", () => {
  test("jadwal mingguan Level 2 berisi 5 sesi dan bisa dibuka dari hasil", async ({ page }) => {
    await onboardMockupUser(page);
    await page.getByRole("link", { name: "Lihat jadwal mingguan" }).click();
    await expect(page).toHaveURL(/\/jadwal$/);
    await expect(page.getByRole("heading", { name: "Jadwal latihan minggu ini" })).toBeVisible();
    await expect(page.getByText("Level 2 · Minggu 1")).toBeVisible();
    await expect(page.getByLabel("Sesi hari ini")).toBeVisible();

    const plan = await currentPlan(page);
    expect(plan.sessions.map((s) => s.dayOfWeek)).toEqual([1, 2, 4, 5, 6]);
    expect(plan.sessions.filter((s) => s.sessionType === "strength").map((s) => s.focus)).toEqual([
      "upper_strength",
      "lower_strength",
      "core",
    ]);
  });

  test("sesi latihan → laporan → keputusan progresi, laporan ganda ditolak", async ({ page }) => {
    await onboardMockupUser(page);
    const thursday = (await currentPlan(page)).sessions.find((s) => s.dayOfWeek === 4)!;

    await page.goto(`/sesi/${thursday.id}`);
    await expect(page.getByText(`Gerakan 1 dari ${thursday.exerciseCount}`)).toBeVisible();
    await expect(page.getByRole("button", { name: /Putar video panduan/ })).toBeVisible();
    await expect(page.getByText("Perhatian:")).toBeVisible();

    await page.getByRole("button", { name: "Lewati gerakan" }).click();
    for (let i = 1; i < thursday.exerciseCount; i++) {
      await page.getByRole("button", { name: "Selesai gerakan" }).click();
    }

    await expect(page.getByRole("heading", { name: "Bagaimana sesi tadi?" })).toBeVisible();
    await page.getByRole("button", { name: "Kirim laporan" }).click();
    await expect(page.locator("p[role=alert]")).toHaveText("Mohon jawab kedua pertanyaan terlebih dahulu.");

    await page.getByText("Terlalu berat").click();
    await page.getByRole("radio", { name: "Tidak" }).click();
    await page.getByRole("button", { name: "Kirim laporan" }).click();
    await expect(page.getByRole("heading", { name: "Level disesuaikan" })).toBeVisible();
    await expect(page.getByText(/dari Level 2 ke Level 1/)).toBeVisible();

    const dup = await page.request.post(`/api/sessions/${thursday.id}/report`, { data: { difficulty: "ok", pain: false } });
    expect(dup.status()).toBe(409);
    const bad = await page.request.post(`/api/sessions/${thursday.id}/report`, { data: { pain: false } });
    expect(bad.status()).toBe(400);

    const after = await currentPlan(page);
    expect(after.sessions.find((s) => s.dayOfWeek === 4)!.status).toBe("done");
  });

  test("nyeri dua sesi berturut-turut menghentikan program, lalu dilanjutkan dari Level 1", async ({ page }) => {
    await onboardMockupUser(page);
    const sessions = (await currentPlan(page)).sessions;
    const lower = sessions.find((s) => s.focus === "lower_strength")!;
    const balance = sessions.find((s) => s.focus === "balance")!;
    const flex = sessions.find((s) => s.focus === "flexibility")!;

    let res = await page.request.post(`/api/sessions/${lower.id}/report`, { data: { difficulty: "ok", pain: true } });
    expect((await res.json()).result).toMatchObject({ action: "DOWN", pauseProgram: false });
    res = await page.request.post(`/api/sessions/${balance.id}/report`, { data: { difficulty: "ok", pain: true } });
    expect((await res.json()).result).toMatchObject({ action: "STOP", pauseProgram: true });

    res = await page.request.post(`/api/sessions/${flex.id}/report`, { data: { difficulty: "ok", pain: false } });
    expect(res.status()).toBe(409);

    await page.goto("/jadwal");
    await expect(page.getByRole("heading", { name: "Program dihentikan sementara" })).toBeVisible();
    await expect(page.getByText(/Konsultasikan dengan dokter/)).toBeVisible();
    await page.getByRole("checkbox").check();
    await page.getByRole("button", { name: "Lanjutkan program" }).click();
    await expect(page.getByRole("heading", { name: "Jadwal latihan minggu ini" })).toBeVisible();
    await expect(page.getByText("Level 1 · Minggu 1")).toBeVisible();

    const plan = await currentPlan(page);
    expect(plan.status).toBe("active");
    expect(plan.overallLevel).toBe(1);
  });

  test("dashboard progres menampilkan sesi selesai dan perubahan level", async ({ page }) => {
    await onboardMockupUser(page);
    const sessions = (await currentPlan(page)).sessions;
    const balance = sessions.find((s) => s.focus === "balance")!;
    await page.request.post(`/api/sessions/${balance.id}/report`, { data: { difficulty: "hard", pain: false } });

    await page.getByRole("link", { name: "Progres" }).click();
    await expect(page).toHaveURL(/\/progres$/);
    await expect(page.getByText("sesi selesai", { exact: true })).toBeVisible();
    await expect(page.getByRole("paragraph").filter({ hasText: `1/${sessions.length}` })).toBeVisible();
    await expect(page.getByText(/Keseimbangan\s+turun\s+L3 → L2/)).toBeVisible();

    const res = await page.request.get("/api/progress");
    const { progress } = await res.json();
    expect(progress.totalDone).toBe(1);
    expect(progress.currentLevels.balance).toBe(2);
  });

  test("sesi milik pengguna lain tidak dapat diakses (404)", async ({ page, browser }) => {
    await onboardMockupUser(page);
    const sessionId = (await currentPlan(page)).sessions[0].id;

    const other = await browser.newPage();
    await register(other);
    expect((await other.request.get(`/api/sessions/${sessionId}`)).status()).toBe(404);
    expect(
      (await other.request.post(`/api/sessions/${sessionId}/report`, { data: { difficulty: "ok", pain: false } })).status(),
    ).toBe(404);
    const page404 = await other.goto(`/sesi/${sessionId}`);
    expect(page404?.status()).toBe(404);
    await other.close();
  });
});
