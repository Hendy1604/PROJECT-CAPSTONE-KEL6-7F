# Pengujian

| Jenis | Alat | Lokasi | Jumlah |
| --- | --- | --- | --- |
| Unit (rule engine, validasi) | Vitest | `tests/unit/` | 64 test |
| End-to-end (alur pengguna) | Playwright | `tests/e2e/` | 13 skenario × 3 perangkat |
| Statis | ESLint, TypeScript strict | — | — |

## Menjalankan

```bash
npm test                  # unit test
npm run lint && npm run typecheck
npm run test:e2e          # butuh PostgreSQL berjalan + db:migrate + db:seed
```

Perangkat E2E: `chromium-mobile` (Pixel 7), `chromium-desktop`, dan `webkit-mobile`
(iPhone 14, mewakili Safari). Di CI ketiganya dijalankan; secara lokal WebKit
membutuhkan `npx playwright install webkit`.

## Cakupan skenario utama

| Kebutuhan | Bukti pengujian |
| --- | --- |
| FR-01 | Validasi input (usia 16 ditolak), skrining jantung wajib konfirmasi |
| FR-02 | Contoh mockup → Level 2 fokus kekuatan atas; tes dilewati → Level 1; batas ambang |
| FR-03 | Pola hari L1/L2/L3, fokus sesi kekuatan, filter `joint_issue`/`fall_history`, rotasi mingguan |
| FR-04 | Halaman sesi: urutan gerakan, video, peringatan; sesi orang lain → 404 |
| FR-05 | Validasi form laporan, 201/400/404/409 |
| FR-06 | Skenario (a)–(d) System Design Report Bagian 10 + cabang diagram Gambar 3 |
| FR-07 | Dashboard menampilkan sesi selesai & perubahan level |
| NFR-03 | Input sama diulang 100× → output identik (Level Scorer, Plan Generator, Progression) |
| NFR-04 | Tanpa login → 401/redirect; akses data pengguna lain → 404 |

## Uji manual (NFR-01, NFR-05)

- SUS: 5–8 responden perempuan 45–65 tahun menyelesaikan alur
  assessment → jadwal → sesi → laporan. Target skor SUS ≥ 70.
- Safari iPhone: buka URL produksi, selesaikan satu sesi dan putar video.
- Lighthouse (mode mobile) pada `/`, `/jadwal`, `/sesi/:id`. Target Performance ≥ 80.
