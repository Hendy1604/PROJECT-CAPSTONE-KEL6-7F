# Menjalankan di Laptop Windows

## Prasyarat (sekali saja)

1. **Node.js 22 LTS**: <https://nodejs.org> (centang "Add to PATH").
2. **Git**: <https://git-scm.com/download/win>.
3. **PostgreSQL 16**: <https://www.postgresql.org/download/windows/>.
   Catat password user `postgres` saat instalasi.

## Buat database

Buka **SQL Shell (psql)** dari Start Menu, login sebagai `postgres`, lalu:

```sql
CREATE USER mbg WITH PASSWORD 'mbg' CREATEDB;
CREATE DATABASE mbg OWNER mbg;
```

## Ambil kode dan jalankan

Buka **PowerShell**:

```powershell
cd C:\
git clone https://github.com/Hendy1604/PROJECT-CAPSTONE-KEL6-7F.git capstone
cd capstone
git checkout develop
copy .env.example .env
npm install
npx prisma migrate deploy
npm run db:seed
npm run dev
```

Buka <http://localhost:3000>, daftar akun, lalu isi assessment.

> Ganti `BETTER_AUTH_SECRET` di file `.env` dengan teks acak minimal 32 karakter.

## Masalah umum

| Gejala | Solusi |
| --- | --- |
| `P1001: Can't reach database server` | Pastikan service PostgreSQL berjalan (Services → postgresql-x64-16) |
| `password authentication failed` | Cek user/password di `DATABASE_URL` pada `.env` |
| Port 3000 dipakai | `npm run dev -- -p 3001` lalu buka `http://localhost:3001` |
| Video tidak muncul | Butuh koneksi internet (YouTube); atau pakai video offline, lihat `docs/VIDEO.md` |
