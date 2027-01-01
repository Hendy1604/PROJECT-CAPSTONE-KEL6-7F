# Backlog & Progres

Status: `To Do` → `Doing` → `Done`. ID mengikuti System Design & Project Plan Report.

| ID | Task | PIC | Target | Status |
| --- | --- | --- | --- | --- |
| DES-01 | Desain UI/UX 7 layar + System Design | Seluruh tim | Minggu 2 | Done |
| INF-01 | Inisialisasi repo Next.js + TS, Prisma, ESLint, CI | Hendy, Agil | Minggu 3 | Done |
| NFR-04 | Autentikasi, proteksi halaman & endpoint | Vita, Afif | Minggu 3 | Done |
| FR-01 | Wizard assessment 4 langkah + POST /api/assessments | Afif, Vita | Minggu 3–4 | Done |
| FR-02 | Level Scorer + aturan skrining + unit test | Agil | Minggu 3–4 | Done |
| FR-03 | Plan Generator + jadwal mingguan | Agil, Vita, Afif | Minggu 4–5 | Done |
| FR-04 | Halaman sesi latihan + seed latihan | Afif, Vellia | Minggu 4–5 | Done |
| FR-05 | Form laporan pasca-sesi + API | Afif, Vita | Minggu 5 | Done |
| FR-06 | Progression Engine | Agil, Vita | Minggu 5–6 | Done |
| FR-07 | Dashboard riwayat & grafik | Afif, Vita | Minggu 6 | Done |
| NFR-01 | Aksesibilitas + uji SUS | Afif, Vellia | Minggu 6–7 | Doing |
| NFR-02 | Optimasi performa (lazy-load, Lighthouse) | Hendy | Minggu 7 | Doing |
| NFR-03 | Golden test konsistensi rule engine | Vellia, Agil | Minggu 4–6 | Done |
| NFR-05 | Uji kompatibilitas Chrome & Safari | Vellia | Minggu 7 | To Do |
| DOC-01 | Dokumentasi teknis + materi demo | Vellia, Hendy | Minggu 7–8 | Doing |

## Sprint M3 — Prototype v1 (Minggu 3–4)

Target demo: login → isi assessment → hasil level per komponen dan fokus dari data nyata.

- [x] Repository aktif (Next.js + TypeScript + Prisma) dengan CI GitHub Actions
- [x] Registrasi dan login; endpoint data menolak request tanpa sesi (401)
- [x] Wizard assessment 4 langkah menyimpan data melalui `POST /api/assessments`
- [x] Level Scorer + aturan skrining dengan 39 unit test (contoh mockup → Level 2)
- [x] E2E test alur utama (Playwright)
- [ ] Deploy awal Vercel + Neon

## Sprint M4 — Integrated Prototype (Minggu 5–6)

- [x] FR-03 Plan Generator + halaman jadwal mingguan
- [x] FR-04 Halaman sesi latihan + video
- [x] FR-05 Laporan pasca-sesi
- [x] FR-06 Progression Engine (naik/turun/tetap/hentikan)
- [x] FR-07 Dashboard progres

Catatan Sprint M4:

- Jadwal disusun ulang di tempat saat level berubah, sehingga tautan sesi tetap valid.
- Hitungan nyeri berturut-turut dihitung per sesi (lintas komponen) sebagai penafsiran
  paling aman dari Gambar 3.
- 64 unit test dan 13 skenario E2E (dijalankan di Chromium mobile/desktop dan WebKit di CI).

## Sprint M5 — Final (Minggu 7–8)

- [x] NFR-02 Video dimuat hanya saat diputar (poster ringan, youtube-nocookie)
- [x] NFR-03 Uji determinisme rule engine (100× input sama → output sama)
- [x] NFR-04 Sesi milik pengguna lain → 404 (diuji E2E)
- [ ] NFR-01 Uji SUS dengan 5–8 responden perempuan 45–65 tahun
- [ ] NFR-02 Ukur Lighthouse di URL produksi (target Performance ≥ 80)
- [ ] NFR-05 Uji manual di Safari iPhone
- [ ] Deploy produksi Vercel + Neon (lihat docs/DEPLOY.md)
- [ ] Materi demo & laporan akhir
