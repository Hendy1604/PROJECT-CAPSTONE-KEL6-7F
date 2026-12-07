import { requireUser } from "@/lib/auth/session";
import { Screen } from "@/components/ui/screen";

// Placeholder sementara — wizard assessment dibangun pada FR-01.
export default async function AssessmentPage() {
  const user = await requireUser();
  return (
    <Screen eyebrow="Assessment" title={`Halo, ${user.name}`}>
      <p>Wizard assessment segera hadir.</p>
    </Screen>
  );
}
