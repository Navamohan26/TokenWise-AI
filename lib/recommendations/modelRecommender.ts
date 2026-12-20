
import type {
  Workload,
  ModelPricing,
} from "@/types/workload";

import { calculateTotalCosts } from "@/lib/calculations/costCalculator";

export type QualityTier = "frontier" | "balanced" | "economy";

export type ModelProfile = {
  provider: string;
  model: string;
  qualityTier: QualityTier;
};

/**
 * DEVELOPMENT ASSUMPTIONS ONLY.
 *
 * These are provisional categories for testing the recommendation
 * workflow. They are NOT verified quality benchmarks or rankings.
 *
 * Update these classifications after adding benchmark data.
 */
export const modelProfiles: ModelProfile[] = [
  { provider: "OpenAI", model: "gpt-6.3-astra", qualityTier: "frontier" },
  { provider: "OpenAI", model: "gpt-6.1-terra", qualityTier: "balanced" },
  { provider: "OpenAI", model: "gpt-6-luna", qualityTier: "economy" },
  { provider: "Anthropic", model: "claude-opus-5-5", qualityTier: "frontier" },
  { provider: "Anthropic", model: "claude-sonnet-5-5", qualityTier: "balanced" },
  { provider: "Anthropic", model: "claude-haiku-5-5", qualityTier: "economy" },
  { provider: "Google Gemini", model: "gemini-3.5-flash", qualityTier: "frontier" },
  { provider: "Google Gemini", model: "gemini-3.5-flash-lite", qualityTier: "economy" },
  { provider: "Google Gemini", model: "gemini-3.5-flash-lite", qualityTier: "economy" },
  { provider: "Google Gemini", model: "gemini-3.1-flash-lite", qualityTier: "economy" },
  { provider: "Mistral", model: "mistral-large-4", qualityTier: "frontier" },
  { provider: "Mistral", model: "mistral-small-4", qualityTier: "balanced" },
  { provider: "Mistral", model: "ministral-3-3b", qualityTier: "economy" },
  { provider: "DeepSeek", model: "deepseek-v4-pro", qualityTier: "frontier" },
  { provider: "DeepSeek", model: "deepseek-flash", qualityTier: "economy" },
  { provider: "Together AI", model: "moonshotai/Kimi-K3.1-Pro", qualityTier: "frontier" },
  { provider: "Together AI", model: "Qwen/Qwen3.8-Flash", qualityTier: "balanced" },
  { provider: "Together AI", model: "MiniMaxAI/MiniMax-M3.1-Flash", qualityTier: "economy" },
];

export type ModelRecommendation = {
  provider: string;
  model: string;
  qualityTier: QualityTier;
  currentMonthlyCost: number;
  estimatedMonthlyCost: number;
  monthlySavings: number;
  annualSavings: number;
  savingsPercentage: number;
};

export type RecommendationResult = {
  currentProvider: string;
  currentModel: string;
  currentMonthlyCost: number;
  recommendations: ModelRecommendation[];
  message: string;
};

function getAllowedTiers(quality: string): QualityTier[] {
  switch (quality) {
    case "Must stay frontier":
      return ["frontier"];

    case "Good enough is fine":
      return ["frontier", "balanced"];

    case "Cheapest that works":
      return ["frontier", "balanced", "economy"];

    default:
      return ["frontier", "balanced"];
  }
}

export function recommendModels(
  workload: Workload,
  catalogue: ModelPricing[],
  profiles: ModelProfile[] = modelProfiles
): RecommendationResult {
  // Calculate the current model's monthly cost.
  const currentResult = calculateTotalCosts(
    [workload],
    catalogue
  );

  const currentMonthlyCost =
    currentResult.currentMonthlyCost;

  const allowedTiers = getAllowedTiers(workload.quality);

  const recommendations: ModelRecommendation[] = [];

  for (const pricing of catalogue) {
    const sameModel =
      pricing.provider.toLowerCase() ===
        workload.provider.toLowerCase() &&
      pricing.model.toLowerCase() ===
        workload.model.trim().toLowerCase();

    if (sameModel) {
      continue;
    }

    const profile = profiles.find(
      (item) =>
        item.provider.toLowerCase() ===
          pricing.provider.toLowerCase() &&
        item.model.toLowerCase() ===
          pricing.model.toLowerCase()
    );

    // Skip models without an explicit development profile.
    if (!profile || !allowedTiers.includes(profile.qualityTier)) {
      continue;
    }

    try {
      const alternativeWorkload: Workload = {
        ...workload,
        id: `${workload.id}-${pricing.provider}-${pricing.model}`,
        provider: pricing.provider,
        model: pricing.model,
      };

      const alternativeResult = calculateTotalCosts(
        [alternativeWorkload],
        catalogue
      );

      const estimatedMonthlyCost =
        alternativeResult.currentMonthlyCost;

      // Recommend only alternatives that are genuinely cheaper.
      if (estimatedMonthlyCost >= currentMonthlyCost) {
        continue;
      }

      const monthlySavings =
        currentMonthlyCost - estimatedMonthlyCost;

      recommendations.push({
        provider: pricing.provider,
        model: pricing.model,
        qualityTier: profile.qualityTier,
        currentMonthlyCost,
        estimatedMonthlyCost,
        monthlySavings,
        annualSavings: monthlySavings * 12,
        savingsPercentage:
          currentMonthlyCost > 0
            ? (monthlySavings / currentMonthlyCost) * 100
            : 0,
      });
    } catch {
      // Ignore an alternative if its pricing cannot be calculated.
    }
  }

  // Lowest estimated monthly cost first.
  recommendations.sort(
    (a, b) => a.estimatedMonthlyCost - b.estimatedMonthlyCost
  );

  return {
    currentProvider: workload.provider,
    currentModel: workload.model,
    currentMonthlyCost,
    recommendations,
    message:
      recommendations.length > 0
        ? `${recommendations.length} cheaper model alternative(s) found.`
        : "No cheaper alternatives found for the selected quality requirement.",
  };
}
