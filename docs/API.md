# Kontrak API

Semua endpoint berbasis JSON. Kecuali `/api/auth/*`, setiap endpoint membutuhkan
cookie sesi login (`better-auth.session_token`, httpOnly). Tanpa sesi → `401`.
Data selalu difilter berdasarkan `user.id` dari sesi: data milik pengguna lain
dianggap tidak ada (`404`).

Format galat:

```json
{ "error": "Pesan untuk pengguna", "issues": [{ "path": "profile.age", "message": "Usia minimal 40" }] }
```

## POST /api/assessments (FR-01, FR-02, FR-03)

Menyimpan assessment, menghitung level per komponen, dan menyusun (ulang) jadwal minggu berjalan.

```json
{
  "profile": { "name": "Siti Aminah", "age": 52, "heightCm": 158, "weightKg": 60, "menopausePhase": "post" },
  "screening": { "heart_disease": false, "chest_pain": false, "dizziness": false,
                 "bone_joint_issue": true, "on_medication": false, "fell_last_12_months": false },
  "fitness": { "cardio": 80, "upper_strength": 8, "lower_strength": 12, "core": 30, "balance": 35, "flexibility": 0 },
  "acknowledgedClearance": false
}
```

Nilai `fitness` boleh `null` (tes dilewati → Level 1).

| Status | Arti |
| --- | --- |
| 201 | `{ assessment }`: `overallLevel`, `focusComponent`, `components[]`, `flags[]`, `ruleVersion` |
| 400 | Input tidak valid (`issues`) |
| 422 | Skrining membutuhkan izin dokter tetapi `acknowledgedClearance` belum `true` |

## GET /api/assessments/latest

`200 { assessment }` atau `404` bila belum ada assessment.

## GET /api/plans/current (FR-03)

Jadwal minggu berjalan (zona waktu Asia/Jakarta). Bila minggu sudah berganti,
jadwal minggu baru dibuat otomatis dari level komponen terbaru.

```json
{
  "plan": {
    "id": "…", "weekNo": 1, "startDate": "2026-12-28", "overallLevel": 2,
    "status": "active", "todayDayOfWeek": 5,
    "sessions": [
      { "id": "…", "dayOfWeek": 1, "sessionType": "strength", "focus": "upper_strength",
        "durationMin": 30, "status": "planned", "exerciseCount": 6 }
    ]
  }
}
```

`dayOfWeek`: 1 = Senin … 7 = Minggu. `status` rencana `paused` berarti program
dihentikan karena laporan nyeri. `404` bila belum ada assessment.

## POST /api/plans/resume (FR-06)

Melanjutkan program yang dihentikan. Semua komponen kembali ke Level 1 dan sisa
jadwal disusun ulang. `200 { resumed: true }` · `409` bila program tidak sedang dihentikan.

## GET /api/sessions/:id (FR-04)

```json
{
  "session": {
    "id": "…", "dayOfWeek": 4, "sessionType": "strength", "focus": "lower_strength",
    "durationMin": 30, "status": "planned", "weekNo": 1, "planStatus": "active",
    "exercises": [
      { "id": "…", "orderNo": 1, "exerciseId": "sit-to-stand", "name": "Duduk-berdiri dari kursi",
        "steps": ["…"], "safetyNote": "…",
        "videoUrl": "https://www.youtube-nocookie.com/embed/…", "posterUrl": "https://i.ytimg.com/vi/…/hqdefault.jpg",
        "sets": 2, "repsOrSeconds": 10, "isTimed": false, "skipped": false }
    ],
    "report": null
  }
}
```

`404` bila sesi tidak ada atau milik pengguna lain.

## POST /api/sessions/:id/report (FR-05, FR-06)

```json
{ "difficulty": "easy" | "ok" | "hard", "pain": false, "skippedExerciseIds": [] }
```

| Status | Arti |
| --- | --- |
| 201 | `{ result: { action, component, levelBefore, levelAfter, pauseProgram } }` |
| 400 | `difficulty`/`pain` kosong atau tidak valid |
| 404 | Sesi tidak ada / milik pengguna lain |
| 409 | Sesi sudah dilaporkan, atau program sedang dihentikan |

`action`: `UP`, `DOWN`, `SAME`, `STOP`. Lihat [RULE-ENGINE.md](RULE-ENGINE.md).

## GET /api/progress (FR-07)

```json
{
  "progress": {
    "totalDone": 3, "totalReports": 3, "painReports": 0,
    "currentLevels": { "cardio": 2, "upper_strength": 1, "…": 2 },
    "initialLevels": { "cardio": 2, "…": 3 },
    "weeks": [{ "weekNo": 1, "startDate": "2026-12-28", "planned": 5, "done": 3, "percent": 60 }],
    "levelChanges": [{ "date": "…", "component": "balance", "action": "DOWN", "levelBefore": 3, "levelAfter": 2 }]
  }
}
```
