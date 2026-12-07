import { expect, type Page } from "@playwright/test";

export function uniqueEmail(prefix = "uji") {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}@example.com`;
}

export async function register(page: Page, email = uniqueEmail(), name = "Siti Aminah") {
  await page.goto("/register");
  await page.getByLabel("Nama lengkap").fill(name);
  await page.getByLabel("Email").fill(email);
  await page.getByLabel(/Kata sandi/).fill("rahasia123");
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Daftar" }).click();
  await expect(page).toHaveURL(/\/assessment$/);
  return email;
}

export async function fillProfile(page: Page) {
  await page.getByLabel("Usia").fill("52");
  await page.getByLabel("Tinggi (cm)").fill("158");
  await page.getByLabel("Berat (kg)").fill("60");
  await page.getByText("12 bulan tanpa haid").click();
  await page.getByRole("button", { name: "Lanjut" }).click();
}

/** answers: indeks pertanyaan (0–5) yang dijawab Ya; sisanya Tidak. */
export async function answerScreening(page: Page, yes: number[] = []) {
  const groups = page.getByRole("radiogroup");
  for (let i = 0; i < 6; i++) {
    await groups
      .nth(i)
      .getByRole("radio", { name: yes.includes(i) ? "Ya" : "Tidak" })
      .click();
  }
  await page.getByRole("button", { name: "Lanjut" }).click();
}
