import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { EXERCISES, type ExerciseSeed } from "./data/exercises";
import { existsSync } from "node:fs";
import { join } from "node:path";

/**
 * Sumber video per gerakan:
 * 1. File offline public/videos/<id>.mp4 (dan poster public/videos/<id>.jpg) bila ada.
 * 2. Video YouTube (diputar lewat domain youtube-nocookie.com).
 */
function media(e: ExerciseSeed): { videoUrl: string | null; posterUrl: string | null } {
  const local = join(process.cwd(), "public", "videos", `${e.id}.mp4`);
  if (existsSync(local)) {
    const poster = join(process.cwd(), "public", "videos", `${e.id}.jpg`);
    return { videoUrl: `/videos/${e.id}.mp4`, posterUrl: existsSync(poster) ? `/videos/${e.id}.jpg` : null };
  }
  if (e.youtubeId) {
    return {
      videoUrl: `https://www.youtube-nocookie.com/embed/${e.youtubeId}`,
      posterUrl: `https://i.ytimg.com/vi/${e.youtubeId}/hqdefault.jpg`,
    };
  }
  return { videoUrl: null, posterUrl: null };
}

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }),
});

async function main() {
  for (const e of EXERCISES) {
    const data = {
      name: e.name,
      component: e.component,
      level: e.level,
      timed: e.timed ?? false,
      tags: e.tags,
      priority: e.priority,
      steps: e.steps,
      safetyNote: e.safetyNote,
      ...media(e),
    };
    await prisma.exercise.upsert({ where: { id: e.id }, create: { id: e.id, ...data }, update: data });
  }
  console.log(`Seed selesai: ${EXERCISES.length} latihan.`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
