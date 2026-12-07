import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { EXERCISES } from "./data/exercises";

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
