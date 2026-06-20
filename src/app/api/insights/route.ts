import { GoogleGenAI } from "@google/genai";
import { NextResponse } from "next/server";
import type {
  BaselineFootprint,
  CompletedActionsByDate,
  EmissionCategory
} from "@/types/footprint";

export const runtime = "nodejs";

const MODEL_NAME = "gemini-1.5-flash";
const REQUEST_TIMEOUT_MS = 12_000;

type InsightsRequest = {
  baseline: BaselineFootprint;
  completedActionsByDate: CompletedActionsByDate;
};

type Difficulty = "Easy" | "Medium" | "Hard";

type AiInsight = {
  category: string;
  title: string;
  reductionEstimateKg: number;
  difficulty: Difficulty;
};

const categories: EmissionCategory[] = ["transport", "diet", "energy"];
const difficulties: Difficulty[] = ["Easy", "Medium", "Hard"];

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function isBaselineFootprint(value: unknown): value is BaselineFootprint {
  if (!isRecord(value)) {
    return false;
  }

  return categories.every((category) => {
    const categoryValue = value[category];
    return typeof categoryValue === "number" && Number.isFinite(categoryValue);
  });
}

function isCompletedActionsByDate(
  value: unknown
): value is CompletedActionsByDate {
  if (!isRecord(value)) {
    return false;
  }

  return Object.values(value).every((actions) => {
    return (
      Array.isArray(actions) &&
      actions.every((actionId) => typeof actionId === "string")
    );
  });
}

function isAiInsight(value: unknown): value is AiInsight {
  if (!isRecord(value)) {
    return false;
  }

  return (
    typeof value.category === "string" &&
    typeof value.title === "string" &&
    typeof value.reductionEstimateKg === "number" &&
    Number.isFinite(value.reductionEstimateKg) &&
    difficulties.includes(value.difficulty as Difficulty)
  );
}

function parseInsights(rawText: string): AiInsight[] {
  const parsed = JSON.parse(rawText);

  if (!Array.isArray(parsed) || !parsed.every(isAiInsight)) {
    throw new Error("Gemini response did not match the required insight schema.");
  }

  return parsed;
}

function getSystemPrompt() {
  return `You are a climate science expert for a consumer carbon footprint app.

Your job:
- Analyze a user's weekly carbon footprint by category.
- Consider completed daily actions so you do not repeat actions they already do often.
- Recommend realistic, science-backed, non-exaggerated reduction actions.
- Use concise titles only.

CRITICAL OUTPUT RULES:
- Output ONLY a strict JSON array.
- Do not include markdown, prose, code fences, comments, or explanations.
- Each array item MUST match exactly:
  { "category": string, "title": string, "reductionEstimateKg": number, "difficulty": "Easy" | "Medium" | "Hard" }
- The category must be one of: "transport", "diet", "energy".
- reductionEstimateKg is estimated weekly kg CO2e saved.
- Return 2 or 3 items.

Few-shot examples:

User profile:
{
  "baseline": { "transport": 85, "diet": 22, "energy": 18 },
  "completedActionsByDate": {
    "2026-06-18": ["plant-based-meal"],
    "2026-06-19": ["cold-wash"]
  }
}
Response:
[
  { "category": "transport", "title": "Replace two short solo drives with transit", "reductionEstimateKg": 4.8, "difficulty": "Medium" },
  { "category": "transport", "title": "Batch errands into one weekly route", "reductionEstimateKg": 3.2, "difficulty": "Easy" },
  { "category": "energy", "title": "Use a thermostat schedule overnight", "reductionEstimateKg": 1.6, "difficulty": "Easy" }
]

User profile:
{
  "baseline": { "transport": 18, "diet": 62, "energy": 24 },
  "completedActionsByDate": {
    "2026-06-18": ["public-transit"],
    "2026-06-19": ["walk-bike-short-trip"]
  }
}
Response:
[
  { "category": "diet", "title": "Swap three beef meals for lentil or bean meals", "reductionEstimateKg": 6.5, "difficulty": "Medium" },
  { "category": "diet", "title": "Plan two plant-based lunches before shopping", "reductionEstimateKg": 3.4, "difficulty": "Easy" },
  { "category": "energy", "title": "Run laundry on cold with full loads", "reductionEstimateKg": 1.1, "difficulty": "Easy" }
]`;
}

function buildUserPrompt(request: InsightsRequest) {
  return `Generate personalized carbon reduction insights for this user profile:
${JSON.stringify(request, null, 2)}`;
}

async function withTimeout<T>(promise: Promise<T>, timeoutMs: number) {
  let timeoutId: ReturnType<typeof setTimeout> | undefined;

  const timeout = new Promise<never>((_, reject) => {
    timeoutId = setTimeout(() => {
      reject(new Error("Gemini request timed out."));
    }, timeoutMs);
  });

  try {
    return await Promise.race([promise, timeout]);
  } finally {
    if (timeoutId) {
      clearTimeout(timeoutId);
    }
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Partial<InsightsRequest>;

    if (
      !isBaselineFootprint(body.baseline) ||
      !isCompletedActionsByDate(body.completedActionsByDate)
    ) {
      return NextResponse.json(
        { error: "Invalid insights request payload." },
        { status: 400 }
      );
    }

    const apiKey = process.env.GEMINI_API_KEY ?? process.env.GOOGLE_API_KEY;

    if (!apiKey) {
      throw new Error("Missing Gemini API key.");
    }

    const ai = new GoogleGenAI({ apiKey });
    const response = await withTimeout(
      ai.models.generateContent({
        model: MODEL_NAME,
        contents: buildUserPrompt({
          baseline: body.baseline,
          completedActionsByDate: body.completedActionsByDate
        }),
        config: {
          systemInstruction: getSystemPrompt(),
          temperature: 0.4,
          responseMimeType: "application/json"
        }
      }),
      REQUEST_TIMEOUT_MS
    );

    const text = response.text;

    if (!text) {
      throw new Error("Gemini returned an empty response.");
    }

    return NextResponse.json(parseInsights(text));
  } catch {
    return NextResponse.json(
      { error: "AI insights generation failed." },
      { status: 500 }
    );
  }
}
