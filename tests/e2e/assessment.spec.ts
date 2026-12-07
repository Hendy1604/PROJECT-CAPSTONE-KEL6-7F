import { expect, test } from "@playwright/test";
import { answerScreening, fillProfile, register } from "./helpers";

test.describe("FR-01 / FR-02 — assessment", () => {
  test("contoh mockup → Level 2, fokus kekuatan tubuh atas", async ({ page }) => {
    await register(page);

    // Langkah 1: input tidak valid ditolak
    await page.getByLabel("Usia").fill("16");
    await page.getByRole("button", { name: "Lanjut" }).click();
    await expect(page.getByText("Usia minimal 40")).toBeVisible();

    await fillProfile(page);
    await answerScreening(page, [3]); // masalah sendi = Ya
    await expect(page.getByText(/tekuk lutut dalam dihindari/)).toBeVisible();
    await page.getByRole("button", { name: "Lanjut" }).click();

    const values: Record<string, string> = {
      "fit-cardio": "80",
      "fit-upper_strength": "8",
      "fit-lower_strength": "12",
      "fit-core": "30",
      "fit-balance": "35",
      "fit-flexibility": "0",
    };
    for (const [id, v] of Object.entries(values)) await page.locator(`#${id}`).fill(v);
    await page.getByRole("button", { name: "Hitung level saya" }).click();

    await expect(page).toHaveURL(/\/hasil$/);
    await expect(page.getByText("Level 2", { exact: true })).toBeVisible();
    await expect(page.getByText("Fokus utama: kekuatan tubuh atas")).toBeVisible();
    await expect(page.getByLabel("Level 1")).toHaveCount(1);
    await expect(page.getByLabel("Level 3")).toHaveCount(1);

    // Data tersimpan dan dapat diambil lewat API dengan sesi yang sama
    const res = await page.request.get("/api/assessments/latest");
    expect(res.status()).toBe(200);
    const { assessment } = await res.json();
    expect(assessment.overallLevel).toBe(2);
    expect(assessment.flags).toEqual(["joint_issue"]);
  });

  test("lewati semua tes → Level 1", async ({ page }) => {
    await register(page);
    await fillProfile(page);
    await answerScreening(page);
    await page.getByRole("button", { name: "Lanjut" }).click();
    await page.getByRole("button", { name: "Lewati tes" }).click();
    await expect(page).toHaveURL(/\/hasil$/);
    await expect(page.getByText("Level 1", { exact: true })).toBeVisible();
  });

  test("skrining jantung = Ya wajib konfirmasi dan dibatasi Level 1", async ({ page }) => {
    await register(page);
    await fillProfile(page);
    await answerScreening(page, [0]);

    const lanjut = page.getByRole("button", { name: "Lanjut" });
    await expect(lanjut).toBeDisabled();
    await page.getByRole("checkbox").check();
    await lanjut.click();

    for (const id of ["cardio", "upper_strength", "lower_strength", "core", "balance", "flexibility"]) {
      await page.locator(`#fit-${id}`).fill(id === "cardio" ? "120" : "40");
    }
    await page.getByRole("button", { name: "Hitung level saya" }).click();
    await expect(page).toHaveURL(/\/hasil$/);
    await expect(page.getByText("Level 1", { exact: true })).toBeVisible();
    await expect(page.getByText(/konsultasi dengan dokter/)).toBeVisible();
  });
});
