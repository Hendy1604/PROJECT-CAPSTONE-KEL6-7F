"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth/session";
import { resumeProgram } from "@/lib/data/reports";

export async function resumeAction(formData: FormData) {
  if (formData.get("confirm") !== "on") return;
  const user = await requireUser();
  await resumeProgram(user.id);
  revalidatePath("/jadwal");
  redirect("/jadwal");
}
