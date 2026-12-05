import Anthropic from "@anthropic-ai/sdk";
import type { CheckRequest, CheckResponse } from "@/lib/types";
import { createRateLimiter } from "@/lib/rate-limit";
import { STORM_RATE_G_PER_M2 } from "@/lib/verdict";

// Claude looks at the photo and judges what pixel counting can't: is the pavement
// dry and dark enough to trust the reading, and is anything odd about how the salt
// is spread. It never sees a request to estimate grams, and every number in the
// reply is written by this file, so the AI can't get a figure wrong.
//
// If Claude is slow, down or not configured, the reading still stands: the route
// answers with the plain verdict and no observation.

// One attempt of up to 12 s, plus at most one more without the fallback option: 24 s worst case.
export const maxDuration = 30;

const MODEL = process.env.PINCH_MODEL ?? "claude-opus-5-5";
const MAX_IMAGE_CHARS = 2_000_000; // about 1.5 MB of JPEG, far above a 1024px photo
// At most 12 photo checks per visitor in 5 minutes. Past that the reading still comes
// back, without the AI's note, so a judge is never blocked but the key can't be drained.
const limiter = createRateLimiter(12, 5 * 60 * 1000);
const VERDICTS = ["within_rate", "too_much", "far_too_much"] as const;

const SYSTEM = `You check photos for Pinch, a tool that measures how much road salt someone spread on pavement. A separate program has already counted the salt and worked out the amount. Your job is only to judge whether the photo can be trusted for that measurement, and to point out anything useful you can see.

The measurement works when white or grey salt grains sit on a dark, dry surface: dark asphalt, or a dark tray or board used for a demonstration. It does not work when:
- the surface is wet, or the salt has dissolved into a white film
- there is snow, slush or ice on the surface
- the surface is light coloured, such as pale concrete, so salt does not stand out
- the photo is too dark or too blurred to see individual grains
- the photo does not show a salted surface at all

Set "usable" to false only when one of those problems is clearly visible. If the photo looks fine or you are unsure, set it to true. A photo with very little salt is still usable.

"problem": when usable is false, one short plain sentence saying why, written to the person who took the photo, for example "The pavement looks wet." When usable is true, an empty string.

"observation": when usable is true, at most one short plain sentence, under 20 words, about something visible that would help them, such as salt piled in one spot, salt spilling onto grass or toward a drain, or a reflection across the surface. If nothing stands out, an empty string. When usable is false, an empty string.

Rules for both sentences: never state or estimate an amount, weight, percentage or any other number. Never say whether the amount is too much or too little; that is decided elsewhere. Describe only what is visible. Use plain everyday words and no dashes.`;

const SCHEMA = {
  type: "object",
  properties: {
    usable: { type: "boolean" },
    problem: { type: "string" },
    observation: { type: "string" },
  },
  required: ["usable", "problem", "observation"],
  additionalProperties: false,
};

type PhotoJudgement = { usable: boolean; problem: string; observation: string };

/** The verdict sentence. Written here so the numbers are always the measured ones. */
function verdictSentence(gramsPerM2: number, reductionPct: number): string {
  const grams = Math.round(gramsPerM2);
  return reductionPct > 0
    ? `About ${grams} g per square metre. That is over the ${STORM_RATE_G_PER_M2} g the Ontario study suggests for a moderate storm, so you could use about ${reductionPct}% less next time.`
    : `About ${grams} g per square metre. That is within the ${STORM_RATE_G_PER_M2} g the Ontario study suggests for a moderate storm.`;
}

/** Keeps one short sentence with no numbers and no dashes. Anything else is dropped. */
function tidy(text: unknown, maxLength: number): string {
  if (typeof text !== "string") return "";
  const clean = text.replace(/\s*[\u2012-\u2015]\s*/g, ", ").replace(/\s+/g, " ").trim();
  if (!clean || clean.length > maxLength || /\d/.test(clean)) return "";
  return clean;
}

function readBody(raw: unknown): CheckRequest | string {
  const body = (raw ?? {}) as Partial<Record<keyof CheckRequest, unknown>>;
  if (typeof body.image !== "string" || !body.image.startsWith("data:image/jpeg;base64,")) {
    return "image must be a JPEG data URL";
  }
  if (body.image.length > MAX_IMAGE_CHARS) return "image is too large";
  if (typeof body.gramsPerM2 !== "number" || !Number.isFinite(body.gramsPerM2) || body.gramsPerM2 < 0) {
    return "gramsPerM2 must be a number";
  }
  if (typeof body.reductionPct !== "number" || body.reductionPct < 0 || body.reductionPct > 100) {
    return "reductionPct must be a number from 0 to 100";
  }
  if (body.verdict === "no_salt") return "Don't call check when no salt was found";
  if (!VERDICTS.includes(body.verdict as (typeof VERDICTS)[number])) return "verdict is not valid";
  return {
    image: body.image,
    gramsPerM2: body.gramsPerM2,
    coverage: typeof body.coverage === "number" ? body.coverage : 0,
    verdict: body.verdict as CheckRequest["verdict"],
    reductionPct: Math.round(body.reductionPct),
  };
}

async function judgePhoto(image: string): Promise<PhotoJudgement | null> {
  if (!process.env.ANTHROPIC_API_KEY) return null;
  const client = new Anthropic({ timeout: 12_000, maxRetries: 0 });
  const base = {
    model: MODEL,
    max_tokens: 4000,
    system: SYSTEM,
    output_config: { effort: "low" as const, format: { type: "json_schema" as const, schema: SCHEMA } },
    messages: [
      {
        role: "user" as const,
        content: [
          {
            type: "image" as const,
            source: {
              type: "base64" as const,
              media_type: "image/jpeg" as const,
              data: image.slice("data:image/jpeg;base64,".length),
            },
          },
          { type: "text" as const, text: "Check this photo." },
        ],
      },
    ],
  };

  let response;
  try {
    // If the model declines, the API reruns the request on a fallback model in the same call.
    response = await client.beta.messages.create({
      ...base,
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
    });
  } catch (error) {
    if (!(error instanceof Anthropic.BadRequestError)) throw error;
    // The fallback option isn't accepted for this model or account: ask once without it.
    response = await client.messages.create(base);
  }

  if (response.stop_reason !== "end_turn") return null;
  for (const block of response.content) {
    if (block.type !== "text") continue;
    const parsed = JSON.parse(block.text) as Partial<PhotoJudgement>;
    if (typeof parsed.usable !== "boolean") return null;
    return {
      usable: parsed.usable,
      problem: tidy(parsed.problem, 140),
      observation: tidy(parsed.observation, 160),
    };
  }
  return null;
}

export async function POST(request: Request) {
  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return Response.json({ error: "The request body must be JSON" }, { status: 400 });
  }
  const body = readBody(raw);
  if (typeof body === "string") return Response.json({ error: body }, { status: 400 });

  const sentence = verdictSentence(body.gramsPerM2, body.reductionPct);

  const visitor = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (!limiter.allow(visitor)) {
    console.warn("Photo check skipped: too many requests from one visitor.");
    const limited: CheckResponse = { usable: true, problem: null, message: sentence };
    return Response.json(limited);
  }

  let judgement: PhotoJudgement | null = null;
  try {
    judgement = await judgePhoto(body.image);
  } catch (error) {
    if (error instanceof Anthropic.AuthenticationError) {
      console.error("Photo check skipped: the Claude API key was rejected.");
    } else if (error instanceof Anthropic.RateLimitError) {
      console.error("Photo check skipped: rate limited.");
    } else if (error instanceof Anthropic.APIError) {
      console.error(`Photo check skipped: API error ${error.status}.`);
    } else {
      console.error("Photo check skipped:", error instanceof Error ? error.message : error);
    }
  }

  let response: CheckResponse;
  if (!judgement) {
    response = { usable: true, problem: null, message: sentence };
  } else if (!judgement.usable) {
    response = {
      usable: false,
      problem: judgement.problem || "This photo can't be measured reliably. Try again on dry, dark pavement.",
      message: null,
    };
  } else {
    response = {
      usable: true,
      problem: null,
      message: judgement.observation ? `${sentence} ${judgement.observation}` : sentence,
    };
  }
  return Response.json(response);
}
