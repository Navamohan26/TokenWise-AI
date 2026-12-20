
import type {
  Workload,
  ModelPricing,
  CostBreakdown,
  WorkloadCostResult,
  TotalCostResult,
} from "@/types/workload";

const TOKENS_PER_MILLION = 1_000_000;

function roundMoney(value: number): number {
  return Math.round((value + Number.EPSILON) * 1_000_000) / 1_000_000;
}

function calculateBreakdown(
  inputCost: number,
  outputCost: number
): CostBreakdown {
  const input = roundMoney(inputCost);
  const output = roundMoney(outputCost);

  return {
    inputCost: input,
    outputCost: output,
    totalCost: roundMoney(input + output),
  };
}

function validateWorkload(workload: Workload): void {
  if (!workload.model.trim()) {
    throw new Error("Model name is required.");
  }

  if (!workload.provider.trim()) {
    throw new Error("Provider is required.");
  }

  if (
    !Number.isSafeInteger(workload.requests) ||
    workload.requests <= 0
  ) {
    throw new Error("Monthly requests must be a positive integer.");
  }

  if (
    !Number.isSafeInteger(workload.inputTokens) ||
    workload.inputTokens < 0
  ) {
    throw new Error("Input tokens must be a non-negative integer.");
  }

  if (
    !Number.isSafeInteger(workload.outputTokens) ||
    workload.outputTokens < 0
  ) {
    throw new Error("Output tokens must be a non-negative integer.");
  }

  for (const [name, value] of [
    ["Caching", workload.caching],
    ["Batch", workload.batch],
  ] as const) {
    if (!Number.isFinite(value) || value < 0 || value > 100) {
      throw new Error(`${name} percentage must be between 0 and 100.`);
    }
  }
}

function validatePricing(pricing: ModelPricing): void {
  const rates = [
    pricing.inputUsdPerMillion,
    pricing.outputUsdPerMillion,
    pricing.cachedInputUsdPerMillion,
    pricing.batchInputUsdPerMillion,
    pricing.batchOutputUsdPerMillion,
    pricing.batchCachedInputUsdPerMillion,
  ];

  if (
    rates.some(
      (rate) =>
        rate !== undefined &&
        (!Number.isFinite(rate) || rate < 0)
    )
  ) {
    throw new Error("Pricing rates must be finite, non-negative numbers.");
  }

  if (!pricing.provider.trim() || !pricing.model.trim()) {
    throw new Error("Pricing provider and model are required.");
  }
}

function findPricing(
  workload: Workload,
  catalogue: ModelPricing[]
): ModelPricing {
  const pricing = catalogue.find(
    (item) =>
      item.provider.toLowerCase() === workload.provider.toLowerCase() &&
      item.model.toLowerCase() === workload.model.trim().toLowerCase()
  );

  if (!pricing) {
    throw new Error(
      `Pricing not found for ${workload.provider} / ${workload.model}.`
    );
  }

  validatePricing(pricing);

  return pricing;
}

function calculateWorkloadCost(
  workload: Workload,
  pricing: ModelPricing
): WorkloadCostResult {
  validateWorkload(workload);

  const totalInputTokens =
    workload.requests * workload.inputTokens;

  const totalOutputTokens =
    workload.requests * workload.outputTokens;

  const cacheFraction = workload.caching / 100;
  const batchFraction = workload.batch / 100;

  const cachedInputTokens = totalInputTokens * cacheFraction;
  const regularInputTokens = totalInputTokens - cachedInputTokens;

  const batchCachedTokens = cachedInputTokens * batchFraction;
  const nonBatchCachedTokens = cachedInputTokens - batchCachedTokens;

  const batchRegularTokens = regularInputTokens * batchFraction;
  const nonBatchRegularTokens = regularInputTokens - batchRegularTokens;

  const batchOutputTokens = totalOutputTokens * batchFraction;
  const regularOutputTokens = totalOutputTokens - batchOutputTokens;

  // Current cost: no caching or batch optimisation.
  const current = calculateBreakdown(
    (totalInputTokens / TOKENS_PER_MILLION) *
      pricing.inputUsdPerMillion,
    (totalOutputTokens / TOKENS_PER_MILLION) *
      pricing.outputUsdPerMillion
  );

  // Caching-only scenario.
  // Without a configured caching rate, normal input pricing applies.
  const cachedInputRate =
    pricing.cachedInputUsdPerMillion ??
    pricing.inputUsdPerMillion;

  const afterCaching = calculateBreakdown(
    (regularInputTokens / TOKENS_PER_MILLION) *
        pricing.inputUsdPerMillion +
      (cachedInputTokens / TOKENS_PER_MILLION) *
        cachedInputRate,
    current.outputCost
  );

  // Optimised input cost:
  // Normal uncached tokens use the standard rate.
  // Cached tokens use the cached rate.
  // Batch-only tokens use the batch rate when configured.
  // Cached + batch tokens require an explicitly configured combined rate.
  const batchRegularInputRate =
    pricing.batchInputUsdPerMillion ??
    pricing.inputUsdPerMillion;

  const batchCachedInputRate =
    pricing.batchCachedInputUsdPerMillion ??
    cachedInputRate;

  const optimisedInputCost =
    (nonBatchRegularTokens / TOKENS_PER_MILLION) *
      pricing.inputUsdPerMillion +
    (nonBatchCachedTokens / TOKENS_PER_MILLION) *
      cachedInputRate +
    (batchRegularTokens / TOKENS_PER_MILLION) *
      batchRegularInputRate +
    (batchCachedTokens / TOKENS_PER_MILLION) *
      batchCachedInputRate;

  // Output batch pricing is independent of input caching.
  const batchOutputRate =
    pricing.batchOutputUsdPerMillion ??
    pricing.outputUsdPerMillion;

  const optimisedOutputCost =
    (regularOutputTokens / TOKENS_PER_MILLION) *
      pricing.outputUsdPerMillion +
    (batchOutputTokens / TOKENS_PER_MILLION) *
      batchOutputRate;

  const optimised = calculateBreakdown(
    optimisedInputCost,
    optimisedOutputCost
  );

  const cachingSavings = roundMoney(
    Math.max(0, current.totalCost - afterCaching.totalCost)
  );

  const batchSavings = roundMoney(
    Math.max(0, afterCaching.totalCost - optimised.totalCost)
  );

  const totalSavings = roundMoney(
    Math.max(0, current.totalCost - optimised.totalCost)
  );

  const savingsPercentage =
    current.totalCost > 0
      ? roundMoney((totalSavings / current.totalCost) * 100)
      : 0;

  return {
    workloadId: workload.id,
    provider: workload.provider,
    model: workload.model,

    current,
    afterCaching,
    optimised,

    cachingSavings,
    batchSavings,
    totalSavings,
    savingsPercentage,

    inputTokenVolume: totalInputTokens,
    outputTokenVolume: totalOutputTokens,

    cachingApplied:
      workload.caching > 0 &&
      pricing.cachedInputUsdPerMillion !== undefined,

    batchApplied:
      workload.batch > 0 &&
      (
        pricing.batchInputUsdPerMillion !== undefined ||
        pricing.batchOutputUsdPerMillion !== undefined ||
        pricing.batchCachedInputUsdPerMillion !== undefined
      ),
  };
}

export function calculateTotalCosts(
  workloads: Workload[],
  catalogue: ModelPricing[]
): TotalCostResult {
  if (workloads.length === 0) {
    throw new Error("At least one workload is required.");
  }

  const results = workloads.map((workload) => {
    const pricing = findPricing(workload, catalogue);

    return calculateWorkloadCost(workload, pricing);
  });

  const currentMonthlyCost = roundMoney(
    results.reduce((sum, item) => sum + item.current.totalCost, 0)
  );

  const afterCachingMonthlyCost = roundMoney(
    results.reduce((sum, item) => sum + item.afterCaching.totalCost, 0)
  );

  const optimisedMonthlyCost = roundMoney(
    results.reduce((sum, item) => sum + item.optimised.totalCost, 0)
  );

  const monthlySavings = roundMoney(
    currentMonthlyCost - optimisedMonthlyCost
  );

  const cachingSavings = roundMoney(
    results.reduce((sum, item) => sum + item.cachingSavings, 0)
  );

  const batchSavings = roundMoney(
    results.reduce((sum, item) => sum + item.batchSavings, 0)
  );

  return {
    currentMonthlyCost,
    afterCachingMonthlyCost,
    optimisedMonthlyCost,

    monthlySavings,
    annualSavings: roundMoney(monthlySavings * 12),

    savingsPercentage:
      currentMonthlyCost > 0
        ? roundMoney((monthlySavings / currentMonthlyCost) * 100)
        : 0,

    cachingSavings,
    batchSavings,

    workloads: results,
  };
}
