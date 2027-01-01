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

Semua ID diverifikasi aktif lewat YouTube oEmbed pada 1 Januari 2027. Bila suatu
video dihapus pemiliknya, halaman sesi tetap menampilkan langkah teks; ganti
`youtubeId` dengan video lain yang sesuai.

| ID gerakan | Nama | Video | Kanal |
| --- | --- | --- | --- |
| wall-push-up | Push-up dinding | [How to do a Wall Pushup for Seniors, Beginner Exercisers](https://www.youtube.com/watch?v=PkFu8ee6IuY) | Yes2Next |
| seated-overhead-press | Tekan ke atas sambil duduk | [Overhead Press:  Upper Body Strengthening Exercise for Senio](https://www.youtube.com/watch?v=wLzMg_6yt44) | mmlearn.org |
| seated-row-band | Dayung sambil duduk | [Seated Row Chair Exercise for Older Adults](https://www.youtube.com/watch?v=aSv45T0FZ3I) | Staying Active Health & Wellness Ltd. |
| incline-push-up | Push-up miring di meja | [Incline Push Ups for 50+](https://www.youtube.com/watch?v=VbzbWcYjeTo) | Build Upper Body Strength at Home | Fitness Over Fifty with Sandra |
| sit-to-stand | Duduk-berdiri dari kursi | [Sit-to Stand Exercise for Seniors](https://www.youtube.com/watch?v=3z9ljxZxJZs) | FitnessResources |
| supported-heel-raise | Jinjit berpegangan kursi | [Seniors: This easy exercise improved my balance and stabilit](https://www.youtube.com/watch?v=1G3YkszbWnI) | Balance Builders by Doug Weiss |
| chair-squat | Squat dengan kursi | [Increase Hip Strength: Modified Chair Squats for Seniors](https://www.youtube.com/watch?v=w2jbtOQ_bdM) | Margaret Martin, Physical Therapist |
| glute-bridge | Angkat pinggul (bridge) | [How To Do Bridge Exercise For Glutes & Hips - Correct Form &](https://www.youtube.com/watch?v=gUmMi4FNeWo) | Live Well With Renu |
| static-lunge | Lunge statis berpegangan | [Supported lunges](https://www.youtube.com/watch?v=qeqtjIjnvHw) | Jonathan Adsit |
| knee-plank | Plank lutut | [How To Plank From Knee (Modified Plank)](https://www.youtube.com/watch?v=iDSHokfXqyA) | PureGym |
| seated-march | Angkat lutut sambil duduk | [Seated March](https://www.youtube.com/watch?v=xxf93bq9-vA) | Institute of Sports and Spines |
| bird-dog | Bird dog | [Bird Dog Exercise for Seniors](https://www.youtube.com/watch?v=4LkJ15zyUXg) | SILVERFOX FITNESS |
| dead-bug | Dead bug modifikasi | [Modified Dead Bug - Great Abdominal Exercise](https://www.youtube.com/watch?v=-DZUChWWJM4) | Physical Therapy & Hand Clinic of Hillsboro |
| supported-single-leg | Berdiri satu kaki berpegangan | [Improve your Balance: Standing on One Leg Using a Chair](https://www.youtube.com/watch?v=L5x0B3uxrSg) | Ex | SIKANA English |
| supported-tandem-stance | Berdiri tandem berpegangan | [Seniors: My balance improved with heel-toe (tandem) standing](https://www.youtube.com/watch?v=U8lBihKCcIc) | Balance Builders by Doug Weiss |
| supported-march | Jalan di tempat berpegangan | [Boost your balance marching in place exercise](https://www.youtube.com/watch?v=6iH_6hsiOTI) | Strive Integrative Health |
| supported-side-leg-raise | Angkat kaki ke samping berpegangan | [Chair Assisted Lateral Leg Raises](https://www.youtube.com/watch?v=HT7_uRcPUDw) | CreekTV |
| single-leg-stand | Berdiri satu kaki | [Single Leg Balance Exercise for Seniors](https://www.youtube.com/watch?v=R1RF1PbYSQQ) | Vive Health |
| heel-to-toe-walk | Jalan tumit ke jari | [Heel-to-Toe Walk Balance Exercise for Older Adults](https://www.youtube.com/watch?v=z_GKdFf3qv4) | National Institute on Aging |
| clock-reach | Jangkauan jam | [Around the Clock Balance](https://www.youtube.com/watch?v=tsANNMN42Ck) | CityofKamloops |
| seated-hamstring-stretch | Peregangan paha belakang sambil duduk | [How To Do Chair Hamstring Stretch|Seated Hamstring Stretch F](https://www.youtube.com/watch?v=E5aUb73j4g4) | Live Well With Renu |
| wall-chest-stretch | Peregangan dada di dinding | [Doorway Chest Stretch](https://www.youtube.com/watch?v=YAtrTy1C2Fs) | Melissa Cormier |
| seated-spinal-twist | Putar badan sambil duduk | [Chair Spinal Twist](https://www.youtube.com/watch?v=uua1qgz5Iro) | Chair Yoga For Seniors and Beginners | Chair Yoga Fitness Tips For Seniors and Beginners |
| wall-calf-stretch | Peregangan betis di dinding | [Stretch Tutorial: Standing Calf Stretch On Wall](https://www.youtube.com/watch?v=YTYQo4WvJHA) | Travis Tarrant |
| shoulder-roll | Putar bahu | [Senior: How to do Shoulder Rolls](https://www.youtube.com/watch?v=Os_VOKPUbFk) | Rehab My Patient |
| standing-side-stretch | Peregangan samping badan | [Standing Side Bend](https://www.youtube.com/watch?v=gTEBlnqcJ2c) | Standing Side Stretch | FITBODY with Julie Lohre |
| cat-cow | Cat-cow | [Cat - Cow Stretch](https://www.youtube.com/watch?v=LIVJZZyZ2qM) | Dr. Dawn | Stronger With Age |
