import "server-only";
import type { Prisma } from "@/generated/prisma/client";
import { COMPONENTS, type Component, type Level } from "@/lib/rules";

type Db = Pick<Prisma.TransactionClient, "userComponentLevel">;

/** Level terkini tiap komponen milik user (default L1 bila belum ada). */
export async function getComponentLevels(db: Db, userId: string): Promise<Record<Component, Level>> {
  const rows = await db.userComponentLevel.findMany({ where: { userId } });
  const map = Object.fromEntries(COMPONENTS.map((c) => [c, 1])) as Record<Component, Level>;
  for (const r of rows) {
    if ((COMPONENTS as readonly string[]).includes(r.component)) {
      map[r.component as Component] = Math.min(3, Math.max(1, r.level)) as Level;
    }
  }
  return map;
}
