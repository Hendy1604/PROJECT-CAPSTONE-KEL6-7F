# Deploy ke Vercel + Neon

## 1. Database (Neon)

1. Buat project di <https://neon.tech>, region **Asia Pacific (Singapore)**.
2. Salin *connection string* (format `postgresql://…?sslmode=require`).
3. Migrasi dan seed berjalan otomatis saat build di Vercel (script `vercel-build`:
   `prisma migrate deploy && prisma db seed && next build`). Seed aman diulang (upsert).

## 2. Aplikasi (Vercel)

1. Import repository GitHub di <https://vercel.com/new> (framework terdeteksi: Next.js).
2. Isi *Environment Variables*:

| Nama | Nilai |
| --- | --- |
| `DATABASE_URL` | connection string Neon |
| `BETTER_AUTH_SECRET` | string acak ≥ 32 karakter (`openssl rand -base64 32`) |
| `BETTER_AUTH_URL` | URL produksi, mis. `https://menofit.vercel.app` |
| `APP_TIME_ZONE` | `Asia/Jakarta` (opsional) |

3. Deploy. Vercel otomatis memakai script `vercel-build` (migrasi + seed + build);
   `postinstall` menjalankan `prisma generate`.

Fungsi server dijalankan di region Singapura (`sin1`, diatur di `vercel.json`) agar
dekat dengan database Neon dan pengguna di Indonesia.

## 3. Setelah deploy

- Registrasi akun uji dan jalankan alur lengkap.
- Jalankan Lighthouse mode mobile dan catat skornya di laporan.
- Setiap perubahan skema: jalankan `prisma migrate deploy` ke Neon sebelum merge ke `main`.
