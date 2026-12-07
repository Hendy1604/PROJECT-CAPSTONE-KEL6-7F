# Backlog & Progres

Status: `To Do` → `Doing` → `Done`. ID mengikuti System Design & Project Plan Report.

| ID | Task | PIC | Target | Status |
| --- | --- | --- | --- | --- |
| DES-01 | Desain UI/UX 7 layar + System Design | Seluruh tim | Minggu 2 | Done |
| INF-01 | Inisialisasi repo Next.js + TS, Prisma, ESLint, CI | Hendy, Agil | Minggu 3 | Done |
| NFR-04 | Autentikasi, proteksi halaman & endpoint | Vita, Afif | Minggu 3 | Done |
| FR-01 | Wizard assessment 4 langkah + POST /api/assessments | Afif, Vita | Minggu 3–4 | Done |
| FR-02 | Level Scorer + aturan skrining + unit test | Agil | Minggu 3–4 | Done |
| FR-03 | Plan Generator + jadwal mingguan | Agil, Vita, Afif | Minggu 4–5 | To Do |
| FR-04 | Halaman sesi latihan + seed latihan | Afif, Vellia | Minggu 4–5 | To Do |
| FR-05 | Form laporan pasca-sesi + API | Afif, Vita | Minggu 5 | To Do |
| FR-06 | Progression Engine | Agil, Vita | Minggu 5–6 | To Do |
| FR-07 | Dashboard riwayat & grafik | Afif, Vita | Minggu 6 | To Do |
| NFR-01 | Aksesibilitas + uji SUS | Afif, Vellia | Minggu 6–7 | To Do |
| NFR-02 | Optimasi performa (lazy-load, Lighthouse) | Hendy | Minggu 7 | To Do |
| NFR-03 | Golden test konsistensi rule engine | Vellia, Agil | Minggu 4–6 | Doing |
| NFR-05 | Uji kompatibilitas Chrome & Safari | Vellia | Minggu 7 | To Do |
| DOC-01 | Dokumentasi teknis + materi demo | Vellia, Hendy | Minggu 7–8 | To Do |

## Sprint M3 — Prototype v1 (Minggu 3–4)

Target demo: login → isi assessment → hasil level per komponen dan fokus dari data nyata.

- [x] Repository aktif (Next.js + TypeScript + Prisma) dengan CI GitHub Actions
- [x] Registrasi dan login; endpoint data menolak request tanpa sesi (401)
- [x] Wizard assessment 4 langkah menyimpan data melalui `POST /api/assessments`
- [x] Level Scorer + aturan skrining dengan 39 unit test (contoh mockup → Level 2)
- [x] E2E test alur utama (Playwright)
- [ ] Deploy awal Vercel + Neon

## Sprint M4 — Integrated Prototype (Minggu 5–6)

- [ ] FR-03 Plan Generator + halaman jadwal mingguan
- [ ] FR-04 Halaman sesi latihan + video
- [ ] FR-05 Laporan pasca-sesi
- [ ] FR-06 Progression Engine (naik/turun/tetap/hentikan)
- [ ] FR-07 Dashboard progres
