
import type { ModelPricing } from "@/types/workload";

/**
 * DEVELOPMENT ONLY.
 *
 * These rates are synthetic fixtures created for testing.
 * They are NOT actual provider prices.
 *
 * All rates are USD per 1 million tokens.
 */
export const syntheticPricingCatalogue: ModelPricing[] = [
  {
    provider: "OpenAI",
    model: "gpt-4.1-mini",
    inputUsdPerMillion: 2,
    outputUsdPerMillion: 8,
    cachedInputUsdPerMillion: 0.5,
    batchInputUsdPerMillion: 1,
    batchOutputUsdPerMillion: 4,
    source: "Synthetic development fixture",
  },
  {
    provider: "Anthropic",
    model: "claude-3-5-haiku-latest",
    inputUsdPerMillion: 1,
    outputUsdPerMillion: 5,
    cachedInputUsdPerMillion: 0.25,
    batchInputUsdPerMillion: 0.5,
    batchOutputUsdPerMillion: 2.5,
    source: "Synthetic development fixture",
  },
  {
    provider: "Google Gemini",
    model: "gemini-2.0-flash",
    inputUsdPerMillion: 0.5,
    outputUsdPerMillion: 2,
    cachedInputUsdPerMillion: 0.125,
    batchInputUsdPerMillion: 0.25,
    batchOutputUsdPerMillion: 1,
    source: "Synthetic development fixture",
  },
  {
    provider: "Mistral",
    model: "mistral-small-latest",
    inputUsdPerMillion: 1,
    outputUsdPerMillion: 3,
    cachedInputUsdPerMillion: 0.25,
    source: "Synthetic development fixture",
  },
  {
    provider: "DeepSeek",
    model: "deepseek-chat",
    inputUsdPerMillion: 1.5,
    outputUsdPerMillion: 6,
    batchInputUsdPerMillion: 0.75,
    batchOutputUsdPerMillion: 3,
    source: "Synthetic development fixture",
  },
  {
    provider: "Groq (Llama)",
    model: "llama-3.3-70b-versatile",
    inputUsdPerMillion: 0.8,
    outputUsdPerMillion: 2.4,
    source: "Synthetic development fixture",
  },
];
