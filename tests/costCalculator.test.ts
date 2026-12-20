
import { describe, it, expect } from "vitest";

import { calculateTotalCosts } from "../lib/calculations/costCalculator";

import type { Workload, ModelPricing } from "../types/workload";

const testWorkload: Workload = {
  id: "test-1",
  provider: "OpenAI",
  model: "test-model",
  requests: 10000,
  inputTokens: 1000,
  outputTokens: 500,
  task: "Chat",
  quality: "Good enough is fine",
  caching: 25,
  batch: 50,
};

// These are synthetic test prices, NOT real provider prices.
const testPricing: ModelPricing = {
  provider: "OpenAI",
  model: "test-model",
  inputUsdPerMillion: 2,
  outputUsdPerMillion: 8,
  cachedInputUsdPerMillion: 0.5,
  batchInputUsdPerMillion: 1,
  batchOutputUsdPerMillion: 4,
};

describe("TokenWise AI Cost Calculator", () => {
  it("calculates current monthly expenditure", () => {
    const result = calculateTotalCosts(
      [testWorkload],
      [testPricing]
    );

    expect(result.currentMonthlyCost).toBe(60);
  });

  it("calculates caching savings", () => {
    const result = calculateTotalCosts(
      [testWorkload],
      [testPricing]
    );

    expect(result.cachingSavings).toBe(3.75);
  });

  it("calculates batch processing savings", () => {
    const result = calculateTotalCosts(
      [testWorkload],
      [testPricing]
    );

    expect(result.batchSavings).toBe(13.75);
  });

  it("calculates optimised monthly expenditure", () => {
    const result = calculateTotalCosts(
      [testWorkload],
      [testPricing]
    );

    expect(result.optimisedMonthlyCost).toBe(42.5);
  });

  it("calculates annual savings", () => {
    const result = calculateTotalCosts(
      [testWorkload],
      [testPricing]
    );

    expect(result.annualSavings).toBe(210);
  });

  it("rejects workloads without pricing", () => {
    expect(() =>
      calculateTotalCosts([testWorkload], [])
    ).toThrow("Pricing not found");
  });

  it("rejects negative token counts", () => {
    const invalidWorkload = {
      ...testWorkload,
      inputTokens: -100,
    };

    expect(() =>
      calculateTotalCosts(
        [invalidWorkload],
        [testPricing]
      )
    ).toThrow("Input tokens must be a non-negative integer");
  });

  it("rejects caching percentages above 100", () => {
    const invalidWorkload = {
      ...testWorkload,
      caching: 150,
    };

    expect(() =>
      calculateTotalCosts(
        [invalidWorkload],
        [testPricing]
      )
    ).toThrow("Caching percentage must be between 0 and 100");
  });

  it("does not double-count caching and batch savings", () => {
    const result = calculateTotalCosts([testWorkload], [testPricing]);

    expect(result.cachingSavings + result.batchSavings).toBeCloseTo(
      result.monthlySavings,
      6
    );
    expect(result.currentMonthlyCost - result.optimisedMonthlyCost).toBeCloseTo(
      result.monthlySavings,
      6
    );
  });

  it("does not claim caching savings when no cached rate exists", () => {
    const pricingWithoutCache: ModelPricing = {
      ...testPricing,
      cachedInputUsdPerMillion: undefined,
    };
    const result = calculateTotalCosts([testWorkload], [pricingWithoutCache]);

    expect(result.cachingSavings).toBe(0);
    expect(result.workloads[0].cachingApplied).toBe(false);
  });
});
