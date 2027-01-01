# Rule Engine

Kode: `src/lib/rules/`. Seluruh modul adalah fungsi TypeScript murni: tanpa akses
database, waktu, atau angka acak. Input yang sama selalu menghasilkan output yang
sama (NFR-03). Ambang dan konfigurasi ada di `config.ts` dengan versi
`RULE_VERSION`, yang ikut disimpan di setiap assessment.

## 1. Level Scorer (FR-02), `level-scorer.ts`

| Komponen | Tes di rumah | L2 mulai | L3 mulai |
| --- | --- | --- | --- |
| Kardio | Jalan di tempat 2 menit (langkah) | 70 | 100 |
| Kekuatan atas | Push-up dinding 30 detik (ulangan) | 10 | 20 |
| Kekuatan bawah | Duduk-berdiri kursi 30 detik (ulangan) | 10 | 15 |
| Core | Plank lutut (detik) | 20 | 45 |
| Keseimbangan | Berdiri satu kaki (detik) | 10 | 30 |
| Fleksibilitas | Sit and reach (cm) | −10 | 5 |

- Tes dilewati → Level 1.
- Level keseluruhan = rata-rata level komponen, dibulatkan (x,5 ke bawah).
- Fokus utama = komponen level terendah (tie-break: atas, bawah, core, keseimbangan, fleksibilitas, kardio).
- Flag skrining:
  - `needs_clearance` (jantung, nyeri dada, pusing): semua level dibatasi L1 dan wajib ada konfirmasi.
  - `joint_issue`, `on_medication`, `fall_history`: masing-masing memicu aturan tambahan.

## 2. Plan Generator (FR-03), `plan-generator.ts`

Pola hari per level keseluruhan (K = kekuatan, Kes = keseimbangan, Fl = fleksibilitas):

| Level | Sen | Sel | Rab | Kam | Jum | Sab | Min |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | K | – | Kes | – | K | Fl | – |
| 2 | K | Kes | – | K | Fl | K | – |
| 3 | K | Kes | – | K | Fl | K | Kes |

Dosis:

| Level | Kekuatan | Kes/Fl | Set × ulangan | Gerakan per sesi | Tahan |
| --- | --- | --- | --- | --- | --- |
| 1 | 20 mnt | 15 mnt | 2 × 8 | 5 | 20 dtk |
| 2 | 30 mnt | 20 mnt | 2 × 10 | 6 | 30 dtk |
| 3 | 40 mnt | 20 mnt | 3 × 10 | 7 | 40 dtk |

Sesi kekuatan:

- Ke-1 fokus pada komponen kekuatan terlemah (atas/bawah), ke-2 pada komponen lainnya, ke-3 seluruh tubuh + core.
- Dosis tidak melebihi level komponen fokus.

Pemilihan gerakan:

- Hanya gerakan dengan level ≤ level komponennya.
- Urutan: prioritas, lalu id, lalu dirotasi menurut nomor minggu agar bervariasi.
- Tidak ada duplikat dalam satu sesi.

Aturan keamanan:

- `joint_issue` mengecualikan tag `deep_knee_flexion` dan `high_impact`.
- `fall_history` mengecualikan tag `no_support` dan menambah 5 menit ke sesi keseimbangan.

Saat level berubah, sesi yang belum dikerjakan minggu itu disusun ulang di tempat
(ID sesi tetap sama); sesi yang sudah selesai tidak diubah.

## 3. Progression Engine (FR-06), `progression.ts`

Mengikuti Gambar 3 System Design Report:

```
Nyeri = Ya   ─┬─ nyeri di ≥ 2 sesi berturut-turut, ATAU level sudah L1 → HENTIKAN
              └─ selain itu                                          → TURUN 1
Nyeri = Tidak ─┬─ Terlalu berat                                       → TURUN 1
               ├─ Pas                                                 → TETAP
               └─ Terlalu mudah ─┬─ 2× berturut-turut dan level < 3   → NAIK 1
                                 └─ selain itu                         → TETAP
```

- Komponen yang disesuaikan adalah komponen fokus sesi:
  - sesi kekuatan: atas/bawah/core
  - sesi keseimbangan: keseimbangan
  - sesi fleksibilitas: fleksibilitas
- Hitungan "terlalu mudah" disimpan per komponen.
- Hitungan nyeri berturut-turut dihitung per sesi lintas komponen. Ini penafsiran paling
  aman: nyeri di dua sesi berurutan menghentikan program walau komponennya berbeda.
- Level dibatasi 1–3 (maksimum 1 bila `needs_clearance`).
- HENTIKAN:
  - Program dijeda, pengguna disarankan ke dokter, dan laporan sesi lain ditolak (409).
  - Pengguna melanjutkan dengan konfirmasi; semua komponen kembali ke Level 1.
