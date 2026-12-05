import type { CheckRequest, CheckResponse } from "@/lib/types";

// Stub: returns the example from docs/idea.md so the UI can be built now.
// Moeen replaces this with the Claude photo check.
export async function POST(request: Request) {
  const body = (await request.json()) as Partial<CheckRequest>;

  if (
    typeof body.image !== "string" ||
    typeof body.gramsPerM2 !== "number" ||
    typeof body.reductionPct !== "number"
  ) {
    return Response.json(
      { error: "image, gramsPerM2 and reductionPct are required" },
      { status: 400 },
    );
  }
  if ((body.verdict as string) === "no_salt") {
    return Response.json({ error: "Don't call check when no salt was found" }, { status: 400 });
  }

  const grams = Math.round(body.gramsPerM2);
  const message =
    body.reductionPct > 0
      ? `About ${grams} g per square metre. That is over the 58 g the Ontario study suggests for a moderate storm, so you could use about ${body.reductionPct}% less next time.`
      : `About ${grams} g per square metre. That is within the 58 g the Ontario study suggests for a moderate storm.`;

  const response: CheckResponse = { usable: true, problem: null, message };
  return Response.json(response);
}
