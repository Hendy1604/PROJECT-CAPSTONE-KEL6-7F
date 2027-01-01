# Muscle Body Goals (MBG)

**Program Latihan Kekuatan Adaptif untuk Wanita Menopause**
Project Capstone — Kelas 7F · Kelompok **SQUAD SINERGI** · 2026/2027 Genap
Mata Kuliah Proyek Capstone (STI2547177)

MBG (nama antarmuka: **MenoFit**) adalah aplikasi web responsif yang menyusun dan
menyesuaikan program latihan kekuatan, keseimbangan, dan fleksibilitas secara personal
bagi perempuan usia 45–65 tahun (perimenopause hingga pascamenopause).

1. **Assessment** — profil & fase menopause, skrining kesehatan (adaptasi PAR-Q+), tes kebugaran di rumah.
2. **Rule engine** — menghitung level awal dan menyusun jadwal mingguan (kekuatan, keseimbangan, fleksibilitas).
3. **Sesi latihan harian** — panduan gerakan video/gambar, set × ulangan, peringatan keselamatan.
4. **Progresi/regresi otomatis** — level naik/turun/tetap/dihentikan dari laporan pasca-sesi.
5. **Dashboard progres** — riwayat sesi dan grafik perubahan level.

## Anggota Tim

| Nama | NPM | Peran |
| --- | --- | --- |
| Hendy Rizki | 233510819 | Koordinator & Integrator (DevOps) |
| Agil Tirta Pradinata | 233510506 | Technical Lead / Rule Engine |
| Mohd Afif Naufal | 233510518 | Frontend Developer |
| Nurul Vita Liviah | 233510808 | Backend Developer |
| Vellia Al Vadila | 233510614 | QA & Dokumentasi |

## Teknologi

| Layer | Teknologi |
| --- | --- |
| Bahasa | TypeScript (strict) |
| Frontend | Next.js 16 (App Router) + React 19 |
| UI | Tailwind CSS 4 |
| Backend | Next.js Route Handlers |
| Rule engine | Modul TypeScript murni + konfigurasi berversi |
| Database | PostgreSQL + Prisma ORM |
| Autentikasi | Better Auth (email + password, cookie httpOnly) |
| Testing | Vitest, Playwright |
| CI/CD | GitHub Actions, Vercel |

## Menjalankan Secara Lokal

Prasyarat: Node.js 20.9+ dan PostgreSQL 14+ (lokal atau Neon).

```bash
cp .env.example .env      # lalu sesuaikan DATABASE_URL
npm install               # otomatis menjalankan prisma generate
npm run db:migrate        # membuat tabel sesuai ERD
npm run db:seed           # mengisi katalog latihan
npm run dev
```

| Script | Fungsi |
| --- | --- |
| `npm run dev` | Server pengembangan |
| `npm test` | Unit test rule engine & validasi (Vitest) |
| `npm run test:e2e` | E2E test alur utama (Playwright: Chromium + WebKit) |
| `npm run lint` | ESLint |
| `npm run typecheck` | Pemeriksaan tipe TypeScript |
| `npm run db:studio` | Melihat isi database (Prisma Studio) |

Buka <http://localhost:3000>.

## Struktur Kode

```
src/
├── app/                  # halaman & Route Handler (Next.js App Router)
│   ├── (auth)/           # /login, /register, Server Action auth
│   ├── (app)/            # halaman setelah login + navigasi
│   │   ├── assessment/   # wizard assessment 4 langkah
│   │   ├── hasil/        # hasil level per komponen
│   │   ├── jadwal/       # jadwal mingguan, layar program dihentikan
│   │   ├── sesi/[id]/    # sesi latihan + video + laporan pasca-sesi
│   │   └── progres/      # dashboard progres
│   └── api/              # Route Handler REST (lihat docs/API.md)
├── components/           # komponen UI (design system MenoFit)
├── lib/
│   ├── rules/            # RULE ENGINE: level-scorer, plan-generator, progression
│   ├── validation/       # skema Zod bersama klien & server
│   ├── auth/             # Better Auth + Data Access Layer
│   └── data/             # akses database per fitur
└── proxy.ts              # proteksi halaman (pengganti middleware)
prisma/                   # skema, migrasi, seed katalog latihan
tests/unit, tests/e2e     # Vitest & Playwright
```

## API

| Method | Endpoint | Fungsi |
| --- | --- | --- |
| POST | `/api/auth/*` | Registrasi dan login (Better Auth) |
| POST | `/api/assessments` | Simpan assessment, hitung level, susun jadwal |
| GET | `/api/assessments/latest` | Hasil assessment terakhir |
| GET | `/api/plans/current` | Jadwal minggu berjalan (dibuat otomatis tiap minggu) |
| POST | `/api/plans/resume` | Lanjutkan program yang dihentikan (mulai dari L1) |
| GET | `/api/sessions/:id` | Detail sesi latihan |
| POST | `/api/sessions/:id/report` | Laporan pasca-sesi + keputusan progresi |
| GET | `/api/progress` | Ringkasan progres & riwayat level |

Semua endpoint selain `/api/auth/*` mewajibkan sesi login (401 bila tidak).
Detail request/response: [docs/API.md](docs/API.md).

## Dokumentasi

- [docs/API.md](docs/API.md): kontrak API
- [docs/RULE-ENGINE.md](docs/RULE-ENGINE.md): aturan Level Scorer, Plan Generator, Progression Engine
- [docs/TESTING.md](docs/TESTING.md): strategi & cara menjalankan pengujian
- [docs/VIDEO.md](docs/VIDEO.md): daftar video panduan & cara memakai video offline
- [docs/DEPLOY.md](docs/DEPLOY.md): deploy ke Vercel + Neon
- [docs/WINDOWS.md](docs/WINDOWS.md): menjalankan di laptop Windows

## Progres

Lihat [docs/BACKLOG.md](docs/BACKLOG.md) untuk status setiap task.
