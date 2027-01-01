import type { Metadata } from "next";
import { AssessmentWizard } from "@/components/assessment/wizard";
import { requireUser } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Assessment" };

export default async function AssessmentPage() {
  const user = await requireUser();
  return <AssessmentWizard defaultName={user.name} />;
}
