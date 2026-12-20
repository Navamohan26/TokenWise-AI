
import { GoogleGenAI } from "@google/genai";
import { Redis } from "@upstash/redis";
import { IntakeRequestSchema, IntakeSchema } from "@/lib/intake/schema";
import { NextResponse } from "next/server";

const redis = Redis.fromEnv();

const DAILY_BUDGET_USD = 5;
const USD_SCALE = 1_000_000;

// Standard Gemini 3.5 Flash-Lite rates, USD per million tokens.
// Override these through environment variables if your model changes.
const INPUT_PRICE = Number(
  process.env.GEMINI_INPUT_USD_PER_MILLION ?? "0.30"
);
const OUTPUT_PRICE = Number(
  process.env.GEMINI_OUTPUT_USD_PER_MILLION ?? "2.50"
);

// Conservative maximum usage reserved for each request.
// Increase these if your prompt or output limits increase.
const MAX_INPUT_TOKENS = 4000;
const MAX_OUTPUT_TOKENS = 1500;

const outputSchema = {
  type: "OBJECT",
  properties: {
    workloads: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          provider: {
            type: "STRING",
            enum: [
              "OpenAI",
              "Anthropic",
              "Google Gemini",
              "Mistral",
              "DeepSeek",
              "Together AI",
            ],
          },
          model: { type: "STRING" },
          requests: { type: "INTEGER" },
          inputTokens: { type: "INTEGER" },
          outputTokens: { type: "INTEGER" },
          task: {
            type: "STRING",
            enum: [
              "Chat",
              "Classification / Extraction",
              "Summarisation",
              "Code Generation",
              "RAG / Q&A",
              "Agentic / Multi-step",
            ],
          },
          quality: {
            type: "STRING",
            enum: [
              "Must stay frontier",
              "Good enough is fine",
              "Cheapest that works",
            ],
          },
          caching: { type: "NUMBER" },
          batch: { type: "NUMBER" },
          inferredFields: {
            type: "ARRAY",
            items: { type: "STRING" },
          },
        },
        required: [
          "provider",
          "model",
          "requests",
          "inputTokens",
          "outputTokens",
          "task",
          "quality",
          "caching",
          "batch",
          "inferredFields",
        ],
      },
    },
  },
  required: ["workloads"],
};

const systemPrompt = `
You are the workload intake assistant for TokenWise AI.

Convert the user's description into structured workload data.

IMPORTANT EXTRACTION RULES:

1. MODEL NAMES
- Preserve the exact model name when the user explicitly provides one.
- Example: "OpenAI gpt-5.4-mini" must produce:
  provider: "OpenAI"
  model: "gpt-5.4-mini"
- Never replace a supplied model name with "Unknown model".
- Use "Unknown model" only when no model is provided.

2. PERCENTAGES
- All percentage fields must be numbers from 0 to 100.
- If the user says 30%, return 30, NOT 0.3.
- If the user says 50 percent, return 50.
- Use 0 when caching or batch eligibility is not mentioned.
- Do not convert percentages into decimal fractions.

3. WORKLOAD DETAILS
- Requests means requests per month.
- inputTokens and outputTokens mean average tokens per request.
- Use only the allowed provider, task and quality values.
- Return between 1 and 20 workload lines.
- Use reasonable estimates only when necessary.
- Mark every estimated or assumed field in inferredFields.
- Do not calculate costs or recommend cheaper models.
- Never present estimates as verified facts.

4. VALIDATION
- requests must be a positive integer.
- inputTokens and outputTokens must be nonnegative integers.
- caching and batch must be between 0 and 100.
`;

function getDailyKey() {
  const date = new Date().toISOString().slice(0, 10);
  return `tokenwise:gemini:daily:${date}`;
}

function getReservationMicros() {
  const usd =
    (MAX_INPUT_TOKENS * INPUT_PRICE +
      MAX_OUTPUT_TOKENS * OUTPUT_PRICE) /
    1_000_000;

  return Math.ceil(usd * USD_SCALE);
}

function getActualCostMicros(inputTokens: number, outputTokens: number) {
  const usd =
    (inputTokens * INPUT_PRICE + outputTokens * OUTPUT_PRICE) /
    1_000_000;

  return Math.ceil(usd * USD_SCALE);
}

// Atomically reserve budget so concurrent requests cannot bypass the cap.
const reserveScript = `
local current = tonumber(redis.call("GET", KEYS[1]) or "0")
local reserve = tonumber(ARGV[1])
local budget = tonumber(ARGV[2])
local ttl = tonumber(ARGV[3])

if current + reserve > budget then
  return 0
end

redis.call("INCRBY", KEYS[1], reserve)
redis.call("EXPIRE", KEYS[1], ttl)

return 1
`;

// Adjust the reservation to the actual reported token cost.
const settleScript = `
local current = tonumber(redis.call("GET", KEYS[1]) or "0")
local delta = tonumber(ARGV[1])
local ttl = tonumber(ARGV[2])

local updated = current + delta

if updated < 0 then
  updated = 0
end

redis.call("SET", KEYS[1], updated, "EX", ttl)

return updated
`;

async function settleBudget(
  key: string,
  reservedMicros: number,
  actualMicros: number
) {
  const now = new Date();
  const midnight = Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate() + 1
  );

  const ttl = Math.max(
    3600,
    Math.ceil((midnight - now.getTime()) / 1000) + 3600
  );

  await redis.eval(
    settleScript,
    [key],
    [actualMicros - reservedMicros, ttl]
  );
}

export async function POST(request: Request) {
  let budgetKey: string | null = null;
  let reservedMicros = 0;

  try {
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { error: "Gemini API is not configured. Please use manual entry." },
        { status: 503 }
      );
    }

    if (
      !Number.isFinite(INPUT_PRICE) ||
      !Number.isFinite(OUTPUT_PRICE) ||
      INPUT_PRICE < 0 ||
      OUTPUT_PRICE < 0
    ) {
      return NextResponse.json(
        { error: "Gemini pricing configuration is invalid." },
        { status: 500 }
      );
    }

    const contentLength = Number(
      request.headers.get("content-length") ?? 0
    );

    if (contentLength > 16_384) {
      return NextResponse.json(
        { error: "Request body is too large." },
        { status: 413 }
      );
    }

    const rawBody = await request.text();

    if (new TextEncoder().encode(rawBody).byteLength > 16_384) {
      return NextResponse.json(
        { error: "Request body is too large." },
        { status: 413 }
      );
    }

    let body: unknown;

    try {
      body = JSON.parse(rawBody);
    } catch {
      return NextResponse.json(
        { error: "Request must contain valid JSON." },
        { status: 400 }
      );
    }

    const parsedBody = IntakeRequestSchema.safeParse(body);

    if (!parsedBody.success) {
      return NextResponse.json(
        {
          error: "Enter a description between 10 and 2,000 characters.",
        },
        { status: 400 }
      );
    }

    // Calculate a conservative reservation before calling Gemini.
    reservedMicros = getReservationMicros();
    budgetKey = getDailyKey();

    const now = new Date();
    const nextMidnight = Date.UTC(
      now.getUTCFullYear(),
      now.getUTCMonth(),
      now.getUTCDate() + 1
    );

    const ttl = Math.max(
      3600,
      Math.ceil((nextMidnight - now.getTime()) / 1000) + 3600
    );

    const reserved = await redis.eval(
  reserveScript,
  [budgetKey],
  [
    reservedMicros,
    DAILY_BUDGET_USD * USD_SCALE,
    ttl,
  ]
);

    if (Number(reserved) !== 1) {
      return NextResponse.json(
        {
          error:
            "The daily Gemini AI budget of $5 has been reached. Please try again tomorrow or use manual entry.",
        },
        { status: 429 }
      );
    }

    const ai = new GoogleGenAI({ apiKey });

    const response = await ai.models.generateContent({
      model: process.env.GEMINI_MODEL || "gemini-3.5-flash-lite",
      contents: parsedBody.data.description,
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
        responseJsonSchema: outputSchema,
        temperature: 0.1,
        maxOutputTokens: MAX_OUTPUT_TOKENS,
      },
    });

    // Settle the reservation using Gemini's reported token usage.
    const usage = response.usageMetadata;

    if (
      typeof usage?.promptTokenCount === "number" &&
      typeof usage?.candidatesTokenCount === "number"
    ) {
      const actualMicros = getActualCostMicros(
        usage.promptTokenCount,
        usage.candidatesTokenCount
      );

      await settleBudget(budgetKey, reservedMicros, actualMicros);
    }

    if (!response.text) {
      return NextResponse.json(
        {
          error: "Gemini returned an empty response. Please use manual entry.",
        },
        { status: 502 }
      );
    }

    let rawOutput: unknown;

    try {
      rawOutput = JSON.parse(response.text);
    } catch {
      return NextResponse.json(
        {
          error: "Gemini returned invalid JSON. Please use manual entry.",
        },
        { status: 502 }
      );
    }

    const validated = IntakeSchema.safeParse(rawOutput);

    if (!validated.success) {
      console.error("Gemini output validation failed:", validated.error);

      return NextResponse.json(
        {
          error: "AI output failed validation. Please use manual entry.",
        },
        { status: 502 }
      );
    }

    return NextResponse.json({
      success: true,
      workloads: validated.data.workloads,
    });
  } catch (error) {
    console.error(
      "Gemini intake error:",
      error instanceof Error ? error.message : "Unknown error"
    );

    // If usage was not reported, retain the reservation conservatively.
    // This avoids accidentally exceeding the daily budget.
    return NextResponse.json(
      {
        error:
          "Gemini intake is temporarily unavailable. Please enter details manually.",
      },
      { status: 502 }
    );
  }
}
