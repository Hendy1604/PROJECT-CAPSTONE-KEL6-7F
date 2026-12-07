import { NextResponse } from "next/server";
import { withUser } from "@/lib/auth/api";
import { ClearanceRequiredError, createAssessment } from "@/lib/data/assessments";
import { assessmentSchema } from "@/lib/validation/assessment";

/**
 * POST /api/assessments — FR-01, FR-02
 * Simpan assessment, hitung level per komponen dan level keseluruhan.
 */
export const POST = withUser(async (req, user) => {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Body harus berupa JSON" }, { status: 400 });
  }

  const parsed = assessmentSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Data assessment tidak valid",
        issues: parsed.error.issues.map((i) => ({ path: i.path.join("."), message: i.message })),
      },
      { status: 400 },
    );
  }

  try {
    const assessment = await createAssessment(user.id, parsed.data);
    return NextResponse.json({ assessment }, { status: 201 });
  } catch (err) {
    if (err instanceof ClearanceRequiredError) {
      return NextResponse.json({ error: err.message }, { status: 422 });
    }
    throw err;
  }
});
