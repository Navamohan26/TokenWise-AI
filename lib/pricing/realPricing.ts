
import type { ModelPricing } from "@/types/workload";

/**
 * All prices are USD per 1 million tokens.
 * Standard API rates are used unless otherwise noted.
 * verifiedAt is the date this catalogue was checked.
 */
export const realPricingCatalogue: ModelPricing[] = [
  // OPENAI
  {
    provider: "OpenAI",
    model: "gpt-6.3-astra",
    inputUsdPerMillion: 8,
    outputUsdPerMillion: 40,
    cachedInputUsdPerMillion: 0.4,
    source: "https://developers.openai.com/api/docs/pricing",
    verifiedAt: "2026-12-17",
  },
  {
    provider: "OpenAI",
    model: "gpt-6.1-terra",
    inputUsdPerMillion: 1,
    outputUsdPerMillion: 5,
    cachedInputUsdPerMillion: 0.05,
    source: "https://developers.openai.com/api/docs/pricing",
    verifiedAt: "2026-12-17",
  },
  {
    provider: "OpenAI",
    model: "gpt-6-luna",
    inputUsdPerMillion: 0.1,
    outputUsdPerMillion: 0.5,
    cachedInputUsdPerMillion: 0.01,
    source: "https://developers.openai.com/api/docs/pricing",
    verifiedAt: "2026-12-17",
  },

  // ANTHROPIC
  {
    provider: "Anthropic",
    model: "claude-opus-5-5",
    inputUsdPerMillion: 4,
    outputUsdPerMillion: 20,
    cachedInputUsdPerMillion: 0.2,
    source: "https://platform.claude.com/docs/en/about-claude/pricing",
    verifiedAt: "2026-12-17",
  },
  {
    provider: "Anthropic",
    model: "claude-sonnet-5-5",
    inputUsdPerMillion: 2,
    outputUsdPerMillion: 10,
    cachedInputUsdPerMillion: 0.1,
    source: "https://platform.claude.com/docs/en/about-claude/pricing",
    verifiedAt: "2026-12-17",
  },
  {
    provider: "Anthropic",
    model: "claude-haiku-5-5",
    inputUsdPerMillion: 0.1,
    outputUsdPerMillion: 0.5,
    cachedInputUsdPerMillion: 0.01,
    source: "https://platform.claude.com/docs/en/about-claude/pricing",
    verifiedAt: "2026-12-17",
  },

  // GOOGLE GEMINI
  {
    provider: "Google Gemini",
    model: "gemini-3.5-flash",
    inputUsdPerMillion: 1.5,
    outputUsdPerMillion: 9,
    cachedInputUsdPerMillion: 0.15,
    source: "https://cloud.google.com/model-garden/pricing",
    verifiedAt: "2026-12-17",
  },
  {
    provider: "Google Gemini",
    model: "gemini-3.5-flash-lite",
    inputUsdPerMillion: 0.3,
    outputUsdPerMillion: 2.5,
    cachedInputUsdPerMillion: 0.03,
    source: "https://cloud.google.com/model-garden/pricing",
    verifiedAt: "2026-12-17",
  },
  {
    provider: "Google Gemini",
    model: "gemini-3.1-flash-lite",
    inputUsdPerMillion: 0.25,
    outputUsdPerMillion: 1.5,
    cachedInputUsdPerMillion: 0.025,
    source: "https://cloud.google.com/model-garden/pricing",
    verifiedAt: "2026-12-17",
  },

  // MISTRAL
  {
    provider: "Mistral",
    model: "mistral-large-4",
    inputUsdPerMillion: 0.7,
    outputUsdPerMillion: 2.1,
    cachedInputUsdPerMillion: 0.07,
    source: "https://docs.mistral.ai/inference/pricing",
    verifiedAt: "2026-12-17",
  },
  {
    provider: "Mistral",
    model: "mistral-small-4",
    inputUsdPerMillion: 0.15,
    outputUsdPerMillion: 0.6,
    source: "https://docs.mistral.ai/inference/pricing",
    verifiedAt: "2026-12-17",
  },
  {
    provider: "Mistral",
    model: "ministral-3-3b",
    inputUsdPerMillion: 0.1,
    outputUsdPerMillion: 0.1,
    source: "https://docs.mistral.ai/inference/pricing",
    verifiedAt: "2026-12-17",
  },

  // DEEPSEEK
  // Peak rates are used as a conservative estimate.
  // Off-peak rates are lower and depend on UTC schedule.
  {
    provider: "DeepSeek",
    model: "deepseek-v4-pro",
    inputUsdPerMillion: 1.32,
    outputUsdPerMillion: 3.96,
    cachedInputUsdPerMillion: 0.044,
    source: "https://api-docs.deepseek.com/quick_start/pricing/",
    verifiedAt: "2026-12-17",
  },
  {
    provider: "DeepSeek",
    model: "deepseek-flash",
    inputUsdPerMillion: 0.3,
    outputUsdPerMillion: 1.2,
    cachedInputUsdPerMillion: 0.006,
    source: "https://api-docs.deepseek.com/quick_start/pricing/",
    verifiedAt: "2026-12-17",
  },

  // TOGETHER AI — HOSTED OPEN-WEIGHT MODELS
  {
    provider: "Together AI",
    model: "Qwen/Qwen3.8-Flash",
    inputUsdPerMillion: 0.15,
    outputUsdPerMillion: 0.47,
    source: "https://www.together.ai/pricing",
    verifiedAt: "2026-12-17",
  },
  {
    provider: "Together AI",
    model: "moonshotai/Kimi-K3.1-Pro",
    inputUsdPerMillion: 2,
    outputUsdPerMillion: 10,
    cachedInputUsdPerMillion: 0.2,
    source: "https://www.together.ai/pricing",
    verifiedAt: "2026-12-17",
  },
  {
    provider: "Together AI",
    model: "MiniMaxAI/MiniMax-M3.1-Flash",
    inputUsdPerMillion: 0.15,
    outputUsdPerMillion: 0.6,
    cachedInputUsdPerMillion: 0.015,
    source: "https://www.together.ai/pricing",
    verifiedAt: "2026-12-17",
  },
];
