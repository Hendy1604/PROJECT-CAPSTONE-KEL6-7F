import { expect, test } from "@playwright/test";
import { register, uniqueEmail } from "./helpers";

test.describe("NFR-04 — autentikasi", () => {
  test("halaman aplikasi tanpa login diarahkan ke /login", async ({ page }) => {
    await page.goto("/hasil");
    await expect(page).toHaveURL(/\/login\?next=%2Fhasil$/);
  });

  test("endpoint data tanpa sesi mengembalikan 401", async ({ request }) => {
    expect((await request.get("/api/assessments/latest")).status()).toBe(401);
    expect((await request.post("/api/assessments", { data: {} })).status()).toBe(401);
  });

  test("registrasi menolak form kosong dengan pesan jelas", async ({ page }) => {
    await page.goto("/register");
    await page.getByRole("button", { name: "Daftar" }).click();
    await expect(page.getByText("Nama minimal 2 huruf")).toBeVisible();
    await expect(page.getByText("Anda perlu menyetujui penggunaan data")).toBeVisible();
  });

  test("registrasi, keluar, lalu login kembali", async ({ page }) => {
    const email = uniqueEmail();
    await register(page, email);

    await page.goto("/login");
    await page.getByLabel("Email").fill(email);
    await page.getByLabel("Kata sandi").fill("salah-sekali");
    await page.getByRole("button", { name: "Masuk" }).click();
    await expect(page.locator("p[role=alert]")).toHaveText("Email atau kata sandi salah.");

    await page.getByLabel("Kata sandi").fill("rahasia123");
    await page.getByRole("button", { name: "Masuk" }).click();
    // Belum ada assessment → /hasil mengarahkan ke /assessment
    await expect(page).toHaveURL(/\/assessment$/);
  });

  test("email yang sudah terdaftar ditolak", async ({ page, browser }) => {
    const email = await register(page);
    const other = await browser.newPage();
    await other.goto("/register");
    await other.getByLabel("Nama lengkap").fill("Orang Lain");
    await other.getByLabel("Email").fill(email);
    await other.getByLabel(/Kata sandi/).fill("rahasia123");
    await other.getByRole("checkbox").check();
    await other.getByRole("button", { name: "Daftar" }).click();
    await expect(other.locator("p[role=alert]")).toHaveText("Email sudah terdaftar. Silakan masuk.");
  });
});
