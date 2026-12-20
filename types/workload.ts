
export type Workload = {
  id: string;
  provider: string;
  model: string;
  requests: number;
  inputTokens: number;
  outputTokens: number;
  task: string;
  quality: string;
  caching: number;
  batch: number;
};

/**
 * All pricing values are USD per 1 million tokens.
 * Optional rates mean that the corresponding optimisation
 * is not available in the pricing configuration.
 */
export type ModelPricing = {
  provider: string;
  model: string;

  inputUsdPerMillion: number;
  outputUsdPerMillion: number;

  cachedInputUsdPerMillion?: number;

  batchInputUsdPerMillion?: number;
  batchOutputUsdPerMillion?: number;

  batchCachedInputUsdPerMillion?: number;

  source?: string;
  verifiedAt?: string;
};

export type CostBreakdown = {
  inputCost: number;
  outputCost: number;
  totalCost: number;
};

export type WorkloadCostResult = {
  workloadId: string;
  provider: string;
  model: string;

  current: CostBreakdown;

  afterCaching: CostBreakdown;

  optimised: CostBreakdown;

  cachingSavings: number;
  batchSavings: number;
  totalSavings: number;
  savingsPercentage: number;

  inputTokenVolume: number;
  outputTokenVolume: number;

  cachingApplied: boolean;
  batchApplied: boolean;
};

export type TotalCostResult = {
  currentMonthlyCost: number;
  afterCachingMonthlyCost: number;
  optimisedMonthlyCost: number;

  monthlySavings: number;
  annualSavings: number;
  savingsPercentage: number;

  cachingSavings: number;
  batchSavings: number;

  workloads: WorkloadCostResult[];
};
