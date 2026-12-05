import type { CheckRequest, CheckResponse } from "@/lib/types";

// Stub: returns the example from docs/idea.md so the UI can be built now.
// Moeen replaces this with the Claude photo check.
export async function POST(request: Request) {
  const body = (await request.json()) as Partial<CheckRequest>;

  if (typeof body.image !== "string" || typeof body.gramsPerM2 !== "number") {
    return Response.json({ error: "image and gramsPerM2 are required" }, { status: 400 });
  }

  const grams = Math.round(body.gramsPerM2);
  const response: CheckResponse = {
    usable: true,
    problem: null,
    message: `About ${grams} g per square metre. Ontario's study uses 58 g as its benchmark.`,
  };
  return Response.json(response);
}
