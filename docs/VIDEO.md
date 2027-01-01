# Video Panduan Gerakan

Setiap gerakan di katalog (`prisma/data/exercises.ts`) punya video panduan.

## 1. Video YouTube (default)

- Field `youtubeId` berisi ID video dari kanal latihan untuk lansia/pemula
  (mis. fisioterapis dan pelatih senior fitness). Kebanyakan berbahasa Inggris;
  langkah gerakan berbahasa Indonesia tetap ditampilkan di bawah video.
- Video diputar lewat `youtube-nocookie.com` (mode privasi, tanpa cookie pelacak
  sebelum diputar) dan hanya dimuat saat pengguna menekan **Putar video panduan**,
  sehingga halaman sesi tetap ringan (NFR-02).
- Mengganti video: ubah `youtubeId`, lalu jalankan `npm run db:seed`.

## 2. Video offline (opsional)

Untuk demo tanpa internet atau video rekaman tim sendiri:

1. Simpan video di `public/videos/<id-gerakan>.mp4`, mis. `public/videos/chair-squat.mp4`.
2. (Opsional) simpan poster di `public/videos/<id-gerakan>.jpg`.
3. Jalankan `npm run db:seed`.

Seed otomatis memakai file offline bila ada, dan kembali ke YouTube bila tidak ada.
Gunakan video rekaman sendiri atau berlisensi terbuka dengan atribusi.

## Daftar video

| ID gerakan | Nama | YouTube |
| --- | --- | --- |
| wall-push-up | Push-up dinding | [tonton](https://www.youtube.com/watch?v=PkFu8ee6IuY) |
| seated-overhead-press | Tekan ke atas sambil duduk | [tonton](https://www.youtube.com/watch?v=wLzMg_6yt44) |
| seated-row-band | Dayung sambil duduk | [tonton](https://www.youtube.com/watch?v=aSv45T0FZ3I) |
| incline-push-up | Push-up miring di meja | [tonton](https://www.youtube.com/watch?v=VbzbWcYjeTo) |
| sit-to-stand | Duduk-berdiri dari kursi | [tonton](https://www.youtube.com/watch?v=3z9ljxZxJZs) |
| supported-heel-raise | Jinjit berpegangan kursi | [tonton](https://www.youtube.com/watch?v=1G3YkszbWnI) |
| chair-squat | Squat dengan kursi | [tonton](https://www.youtube.com/watch?v=w2jbtOQ_bdM) |
| glute-bridge | Angkat pinggul (bridge) | [tonton](https://www.youtube.com/watch?v=gUmMi4FNeWo) |
| static-lunge | Lunge statis berpegangan | [tonton](https://www.youtube.com/watch?v=qeqtjIjnvHw) |
| knee-plank | Plank lutut | [tonton](https://www.youtube.com/watch?v=iDSHokfXqyA) |
| seated-march | Angkat lutut sambil duduk | [tonton](https://www.youtube.com/watch?v=xxf93bq9-vA) |
| bird-dog | Bird dog | [tonton](https://www.youtube.com/watch?v=4LkJ15zyUXg) |
| dead-bug | Dead bug modifikasi | [tonton](https://www.youtube.com/watch?v=-DZUChWWJM4) |
| supported-single-leg | Berdiri satu kaki berpegangan | [tonton](https://www.youtube.com/watch?v=L5x0B3uxrSg) |
| supported-tandem-stance | Berdiri tandem berpegangan | [tonton](https://www.youtube.com/watch?v=U8lBihKCcIc) |
| supported-march | Jalan di tempat berpegangan | [tonton](https://www.youtube.com/watch?v=6iH_6hsiOTI) |
| supported-side-leg-raise | Angkat kaki ke samping berpegangan | [tonton](https://www.youtube.com/watch?v=HT7_uRcPUDw) |
| single-leg-stand | Berdiri satu kaki | [tonton](https://www.youtube.com/watch?v=R1RF1PbYSQQ) |
| heel-to-toe-walk | Jalan tumit ke jari | [tonton](https://www.youtube.com/watch?v=z_GKdFf3qv4) |
| clock-reach | Jangkauan jam | [tonton](https://www.youtube.com/watch?v=tsANNMN42Ck) |
| seated-hamstring-stretch | Peregangan paha belakang sambil duduk | [tonton](https://www.youtube.com/watch?v=E5aUb73j4g4) |
| wall-chest-stretch | Peregangan dada di dinding | [tonton](https://www.youtube.com/watch?v=YAtrTy1C2Fs) |
| seated-spinal-twist | Putar badan sambil duduk | [tonton](https://www.youtube.com/watch?v=uua1qgz5Iro) |
| wall-calf-stretch | Peregangan betis di dinding | [tonton](https://www.youtube.com/watch?v=YTYQo4WvJHA) |
| shoulder-roll | Putar bahu | [tonton](https://www.youtube.com/watch?v=UTT194HT78k) |
| standing-side-stretch | Peregangan samping badan | [tonton](https://www.youtube.com/watch?v=gTEBlnqcJ2c) |
| cat-cow | Cat-cow | [tonton](https://www.youtube.com/watch?v=LIVJZZyZ2qM) |
