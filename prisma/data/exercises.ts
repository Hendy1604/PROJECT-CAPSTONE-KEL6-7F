/**
 * Katalog latihan awal (data seed). Dikurasi tim QA & Dokumentasi.
 * Gerakan memakai berat badan / kursi / dinding dan dapat dilakukan di rumah.
 * Konten bersifat edukatif dan mengacu pada pedoman aktivitas fisik WHO 2020
 * (penguatan otot >= 2 hari/minggu, latihan keseimbangan untuk usia lanjut).
 *
 * level: level minimum yang sesuai (1–3).
 * tags : high_impact | deep_knee_flexion | supported | no_support | dumbbell
 * youtubeId: video panduan dari kanal latihan lansia/pemula di YouTube
 * (bahasa Inggris; langkah berbahasa Indonesia tetap ditampilkan).
 * Video offline: letakkan file di public/videos/<id>.mp4 (lihat docs/VIDEO.md).
 */
export interface ExerciseSeed {
  id: string;
  name: string;
  component: "upper_strength" | "lower_strength" | "core" | "balance" | "flexibility";
  level: 1 | 2 | 3;
  timed?: boolean;
  tags: string[];
  priority: number;
  steps: string[];
  safetyNote: string;
  /** ID video YouTube panduan gerakan (ditayangkan lewat youtube-nocookie). */
  youtubeId?: string;
}

export const EXERCISES: ExerciseSeed[] = [
  // ── Kekuatan tubuh atas ──────────────────────────────────────────────
  {
    id: "wall-push-up",
    name: "Push-up dinding",
    component: "upper_strength",
    level: 1,
    tags: ["supported"],
    priority: 10,
    steps: [
      "Berdiri satu lengan dari dinding, telapak tangan menempel setinggi bahu.",
      "Tekuk siku perlahan hingga dada mendekati dinding.",
      "Dorong kembali hingga lengan lurus tanpa mengunci siku.",
    ],
    youtubeId: "PkFu8ee6IuY",
    safetyNote: "Hentikan gerakan jika bahu atau pergelangan tangan terasa nyeri.",
  },
  {
    id: "seated-overhead-press",
    name: "Tekan ke atas sambil duduk",
    component: "upper_strength",
    level: 1,
    tags: ["supported", "dumbbell"],
    priority: 20,
    steps: [
      "Duduk tegak di kursi, pegang botol air atau dumbbell ringan setinggi bahu.",
      "Dorong kedua tangan ke atas hingga lengan hampir lurus.",
      "Turunkan perlahan kembali ke setinggi bahu.",
    ],
    youtubeId: "wLzMg_6yt44",
    safetyNote: "Gunakan beban ringan; jangan melengkungkan punggung bawah.",
  },
  {
    id: "seated-row-band",
    name: "Dayung sambil duduk",
    component: "upper_strength",
    level: 2,
    tags: ["supported", "dumbbell"],
    priority: 30,
    steps: [
      "Duduk di tepi kursi, condongkan badan sedikit ke depan dengan punggung lurus.",
      "Tarik kedua siku ke belakang sambil merapatkan tulang belikat.",
      "Luruskan lengan kembali secara perlahan.",
    ],
    youtubeId: "aSv45T0FZ3I",
    safetyNote: "Jaga punggung tetap lurus; hentikan jika punggung terasa nyeri.",
  },
  {
    id: "incline-push-up",
    name: "Push-up miring di meja",
    component: "upper_strength",
    level: 3,
    tags: [],
    priority: 40,
    steps: [
      "Letakkan tangan di tepi meja yang kokoh, selebar bahu.",
      "Mundurkan kaki hingga badan membentuk garis lurus.",
      "Tekuk siku hingga dada mendekati meja, lalu dorong kembali.",
    ],
    youtubeId: "VbzbWcYjeTo",
    safetyNote: "Pastikan meja tidak bergeser; hentikan jika bahu terasa nyeri.",
  },

  // ── Kekuatan tubuh bawah ─────────────────────────────────────────────
  {
    id: "sit-to-stand",
    name: "Duduk-berdiri dari kursi",
    component: "lower_strength",
    level: 1,
    tags: ["supported"],
    priority: 10,
    steps: [
      "Duduk di tepi kursi, kaki rata di lantai selebar pinggul.",
      "Silangkan tangan di dada atau pegang sandaran tangan.",
      "Berdiri perlahan, lalu duduk kembali dengan terkendali.",
    ],
    youtubeId: "3z9ljxZxJZs",
    safetyNote: "Gunakan kursi yang tidak beroda dan menempel ke dinding.",
  },
  {
    id: "supported-heel-raise",
    name: "Jinjit berpegangan kursi",
    component: "lower_strength",
    level: 1,
    tags: ["supported"],
    priority: 20,
    steps: [
      "Berdiri di belakang kursi dan pegang sandarannya.",
      "Angkat tumit perlahan hingga bertumpu pada ujung kaki.",
      "Turunkan tumit kembali secara perlahan.",
    ],
    youtubeId: "1G3YkszbWnI",
    safetyNote: "Tetap berpegangan; hentikan jika betis kram.",
  },
  {
    id: "chair-squat",
    name: "Squat dengan kursi",
    component: "lower_strength",
    level: 2,
    tags: ["supported"],
    priority: 30,
    steps: [
      "Berdiri di depan kursi, kaki selebar bahu.",
      "Turunkan pinggul perlahan hingga hampir duduk.",
      "Dorong tumit untuk berdiri kembali.",
    ],
    youtubeId: "w2jbtOQ_bdM",
    safetyNote: "Hentikan gerakan jika sendi terasa nyeri.",
  },
  {
    id: "glute-bridge",
    name: "Angkat pinggul (bridge)",
    component: "lower_strength",
    level: 2,
    tags: [],
    priority: 40,
    steps: [
      "Berbaring telentang, lutut ditekuk, telapak kaki rata di lantai.",
      "Angkat pinggul hingga badan lurus dari bahu ke lutut.",
      "Tahan sejenak, lalu turunkan perlahan.",
    ],
    youtubeId: "gUmMi4FNeWo",
    safetyNote: "Jangan mendorong pinggul terlalu tinggi hingga punggung melengkung.",
  },
  {
    id: "static-lunge",
    name: "Lunge statis berpegangan",
    component: "lower_strength",
    level: 3,
    tags: ["deep_knee_flexion"],
    priority: 50,
    steps: [
      "Berdiri dengan satu kaki di depan dan satu di belakang, pegang sandaran kursi.",
      "Tekuk kedua lutut hingga lutut belakang mendekati lantai.",
      "Dorong kaki depan untuk kembali naik. Ganti sisi.",
    ],
    youtubeId: "qeqtjIjnvHw",
    safetyNote: "Lutut depan tidak melewati ujung jari kaki; hentikan jika lutut nyeri.",
  },

  // ── Core ─────────────────────────────────────────────────────────────
  {
    id: "knee-plank",
    name: "Plank lutut",
    component: "core",
    level: 1,
    timed: true,
    tags: [],
    priority: 10,
    steps: [
      "Bertumpu pada lengan bawah dan lutut, siku tepat di bawah bahu.",
      "Kencangkan perut sehingga punggung lurus dari kepala ke lutut.",
      "Tahan sambil tetap bernapas normal.",
    ],
    youtubeId: "iDSHokfXqyA",
    safetyNote: "Jangan menahan napas; hentikan jika punggung bawah nyeri.",
  },
  {
    id: "seated-march",
    name: "Angkat lutut sambil duduk",
    component: "core",
    level: 1,
    tags: ["supported"],
    priority: 20,
    steps: [
      "Duduk tegak di tepi kursi, tangan memegang sisi kursi.",
      "Angkat satu lutut perlahan sambil mengencangkan perut.",
      "Turunkan dan ganti kaki secara bergantian.",
    ],
    youtubeId: "xxf93bq9-vA",
    safetyNote: "Jaga punggung tetap tegak dan tidak bersandar.",
  },
  {
    id: "bird-dog",
    name: "Bird dog",
    component: "core",
    level: 2,
    tags: [],
    priority: 30,
    steps: [
      "Posisi merangkak, tangan di bawah bahu dan lutut di bawah pinggul.",
      "Luruskan satu tangan ke depan dan kaki berlawanan ke belakang.",
      "Tahan sejenak, kembali, lalu ganti sisi.",
    ],
    youtubeId: "4LkJ15zyUXg",
    safetyNote: "Gunakan alas empuk di bawah lutut.",
  },
  {
    id: "dead-bug",
    name: "Dead bug modifikasi",
    component: "core",
    level: 3,
    tags: [],
    priority: 40,
    steps: [
      "Berbaring telentang, angkat kedua lutut membentuk sudut 90 derajat.",
      "Turunkan satu kaki perlahan hingga tumit menyentuh lantai.",
      "Kembalikan dan ganti kaki; punggung bawah tetap menempel lantai.",
    ],
    youtubeId: "-DZUChWWJM4",
    safetyNote: "Hentikan jika punggung bawah terangkat atau terasa nyeri.",
  },

  // ── Keseimbangan ─────────────────────────────────────────────────────
  {
    id: "supported-single-leg",
    name: "Berdiri satu kaki berpegangan",
    component: "balance",
    level: 1,
    timed: true,
    tags: ["supported"],
    priority: 10,
    steps: [
      "Berdiri di belakang kursi dan pegang sandarannya dengan dua tangan.",
      "Angkat satu kaki sedikit dari lantai.",
      "Tahan, lalu ganti kaki.",
    ],
    youtubeId: "L5x0B3uxrSg",
    safetyNote: "Selalu berlatih di dekat pegangan yang kokoh.",
  },
  {
    id: "supported-tandem-stance",
    name: "Berdiri tandem berpegangan",
    component: "balance",
    level: 1,
    timed: true,
    tags: ["supported"],
    priority: 20,
    steps: [
      "Berpegangan pada sandaran kursi atau meja dapur.",
      "Letakkan tumit satu kaki tepat di depan ujung jari kaki lainnya.",
      "Tahan posisi, lalu tukar posisi kaki.",
    ],
    youtubeId: "U8lBihKCcIc",
    safetyNote: "Hentikan jika terasa pusing.",
  },
  {
    id: "supported-march",
    name: "Jalan di tempat berpegangan",
    component: "balance",
    level: 1,
    tags: ["supported"],
    priority: 25,
    steps: [
      "Berdiri di belakang kursi dan pegang sandarannya.",
      "Angkat lutut kanan perlahan setinggi yang nyaman, lalu turunkan.",
      "Ganti dengan lutut kiri; lakukan bergantian dengan tempo pelan.",
    ],
    youtubeId: "6iH_6hsiOTI",
    safetyNote: "Tetap berpegangan dan berhenti bila terasa pusing.",
  },
  {
    id: "supported-side-leg-raise",
    name: "Angkat kaki ke samping berpegangan",
    component: "balance",
    level: 1,
    tags: ["supported"],
    priority: 27,
    steps: [
      "Berdiri tegak di belakang kursi, kedua tangan memegang sandaran.",
      "Angkat satu kaki lurus ke samping tanpa memiringkan badan.",
      "Turunkan perlahan, ulangi, lalu ganti kaki.",
    ],
    youtubeId: "HT7_uRcPUDw",
    safetyNote: "Angkat kaki secukupnya; jaga badan tetap tegak.",
  },
  {
    id: "single-leg-stand",
    name: "Berdiri satu kaki",
    component: "balance",
    level: 2,
    timed: true,
    tags: ["no_support"],
    priority: 30,
    steps: [
      "Berdiri di samping kursi sebagai cadangan pegangan.",
      "Angkat satu kaki tanpa berpegangan.",
      "Tahan, lalu ganti kaki. Pegang kursi bila mulai goyah.",
    ],
    youtubeId: "R1RF1PbYSQQ",
    safetyNote: "Pastikan area sekitar bebas dari benda yang dapat membuat tersandung.",
  },
  {
    id: "heel-to-toe-walk",
    name: "Jalan tumit ke jari",
    component: "balance",
    level: 2,
    tags: ["no_support"],
    priority: 40,
    steps: [
      "Berdiri di sepanjang dinding atau lorong.",
      "Melangkah dengan tumit menyentuh ujung jari kaki belakang.",
      "Pandang lurus ke depan; lanjutkan 10 langkah lalu berbalik.",
    ],
    youtubeId: "z_GKdFf3qv4",
    safetyNote: "Berjalanlah di dekat dinding agar mudah berpegangan.",
  },
  {
    id: "clock-reach",
    name: "Jangkauan jam",
    component: "balance",
    level: 3,
    tags: ["no_support"],
    priority: 50,
    steps: [
      "Berdiri dengan satu kaki, tangan di pinggang, kursi di samping.",
      "Jangkaukan satu tangan ke arah jam 12, 3, lalu 6 secara perlahan.",
      "Kembali ke tengah dan ganti kaki.",
    ],
    youtubeId: "tsANNMN42Ck",
    safetyNote: "Hentikan dan berpegangan jika kehilangan keseimbangan.",
  },

  // ── Fleksibilitas ────────────────────────────────────────────────────
  {
    id: "seated-hamstring-stretch",
    name: "Peregangan paha belakang sambil duduk",
    component: "flexibility",
    level: 1,
    timed: true,
    tags: ["supported"],
    priority: 10,
    steps: [
      "Duduk di tepi kursi, luruskan satu kaki dengan tumit di lantai.",
      "Condongkan badan ke depan dengan punggung lurus.",
      "Tahan peregangan, lalu ganti kaki.",
    ],
    youtubeId: "E5aUb73j4g4",
    safetyNote: "Regangkan hingga terasa tarikan ringan, bukan nyeri.",
  },
  {
    id: "wall-chest-stretch",
    name: "Peregangan dada di dinding",
    component: "flexibility",
    level: 1,
    timed: true,
    tags: ["supported"],
    priority: 20,
    steps: [
      "Letakkan lengan bawah di dinding atau kusen pintu setinggi bahu.",
      "Putar badan perlahan menjauhi dinding.",
      "Tahan, lalu ganti sisi.",
    ],
    youtubeId: "YAtrTy1C2Fs",
    safetyNote: "Hentikan jika bahu terasa nyeri.",
  },
  {
    id: "seated-spinal-twist",
    name: "Putar badan sambil duduk",
    component: "flexibility",
    level: 1,
    timed: true,
    tags: ["supported"],
    priority: 30,
    steps: [
      "Duduk tegak, kaki rata di lantai.",
      "Putar badan perlahan ke satu sisi, pegang sandaran kursi.",
      "Tahan, kembali ke tengah, lalu ganti sisi.",
    ],
    youtubeId: "uua1qgz5Iro",
    safetyNote: "Putar secara perlahan tanpa menyentak.",
  },
  {
    id: "wall-calf-stretch",
    name: "Peregangan betis di dinding",
    component: "flexibility",
    level: 1,
    timed: true,
    tags: ["supported"],
    priority: 40,
    steps: [
      "Berdiri menghadap dinding, kedua tangan menempel di dinding.",
      "Mundurkan satu kaki, tumit tetap di lantai.",
      "Tekuk lutut depan hingga betis belakang terasa tertarik. Ganti kaki.",
    ],
    youtubeId: "YTYQo4WvJHA",
    safetyNote: "Tumit belakang tetap menempel lantai.",
  },
  {
    id: "shoulder-roll",
    name: "Putar bahu",
    component: "flexibility",
    level: 1,
    tags: ["supported"],
    priority: 5,
    steps: [
      "Duduk atau berdiri tegak dengan lengan rileks di samping badan.",
      "Angkat bahu ke arah telinga, putar ke belakang, lalu turunkan.",
      "Ulangi perlahan, kemudian putar ke arah depan.",
    ],
    youtubeId: "UTT194HT78k",
    safetyNote: "Gerakkan perlahan dalam rentang yang nyaman.",
  },
  {
    id: "standing-side-stretch",
    name: "Peregangan samping badan",
    component: "flexibility",
    level: 1,
    timed: true,
    tags: ["supported"],
    priority: 45,
    steps: [
      "Berdiri di samping kursi dan pegang sandarannya dengan satu tangan.",
      "Angkat tangan lainnya ke atas lalu condongkan badan perlahan ke arah kursi.",
      "Tahan, kembali tegak, lalu ganti sisi.",
    ],
    youtubeId: "gTEBlnqcJ2c",
    safetyNote: "Jangan memutar badan; regangkan hingga terasa tarikan ringan.",
  },
  {
    id: "cat-cow",
    name: "Cat-cow",
    component: "flexibility",
    level: 2,
    tags: [],
    priority: 50,
    steps: [
      "Posisi merangkak di atas alas.",
      "Tarik napas sambil melengkungkan punggung ke bawah dan mengangkat kepala.",
      "Buang napas sambil membulatkan punggung ke atas.",
    ],
    youtubeId: "LIVJZZyZ2qM",
    safetyNote: "Gerakkan dalam rentang yang nyaman.",
  },
];
