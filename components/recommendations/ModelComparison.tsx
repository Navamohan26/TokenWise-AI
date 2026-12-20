
"use client";

import { useEffect, useState } from "react";

import type { Workload } from "@/types/workload";

import {
  recommendModels,
  type RecommendationResult,
} from "@/lib/recommendations/modelRecommender";

import { realPricingCatalogue } from "@/lib/pricing/realPricing";

const STORAGE_KEY = "tokenwise-workloads-v1";

const currency = (value: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 4,
  }).format(value);

function isSupportedModel(workload: Workload): boolean {
  return realPricingCatalogue.some(
    (pricing) =>
      pricing.provider.toLowerCase() ===
        workload.provider.toLowerCase() &&
      pricing.model.toLowerCase() ===
        workload.model.trim().toLowerCase()
  );
}

export default function ModelComparison() {
  const [workloads, setWorkloads] = useState<Workload[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [result, setResult] = useState<RecommendationResult | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  // Load saved workloads.
  useEffect(() => {
    function loadWorkloads() {
      setLoading(true);
      setError("");

      try {
        const saved = localStorage.getItem(STORAGE_KEY);

        if (!saved) {
          setWorkloads([]);
          setResult(null);
          setSelectedId("");
          setError("No saved workloads found. Save a workload first.");
          return;
        }

        const parsed: unknown = JSON.parse(saved);

        if (!Array.isArray(parsed) || parsed.length === 0) {
          setWorkloads([]);
          setResult(null);
          setSelectedId("");
          setError("Saved workload data is empty or invalid.");
          return;
        }

        const valid = parsed.filter(
          (item): item is Workload =>
            typeof item === "object" &&
            item !== null &&
            "id" in item &&
            "provider" in item &&
            "model" in item &&
            "quality" in item &&
            typeof item.id === "string" &&
            typeof item.provider === "string" &&
            typeof item.model === "string" &&
            typeof item.quality === "string"
        );

        if (valid.length === 0) {
          setWorkloads([]);
          setResult(null);
          setSelectedId("");
          setError("No valid workloads were found.");
          return;
        }

        setWorkloads(valid);

        setSelectedId((previous) =>
          valid.some((item) => item.id === previous)
            ? previous
            : valid[0].id
        );
      } catch (err) {
        console.error("Unable to load workloads:", err);
        setWorkloads([]);
        setResult(null);
        setSelectedId("");
        setError("Unable to read saved workloads.");
      } finally {
        setLoading(false);
      }
    }

    // Browser storage is an external source; defer hydration beyond this effect.
    queueMicrotask(() => loadWorkloads());

    window.addEventListener(
      "tokenwise:workloads-updated",
      loadWorkloads
    );

    window.addEventListener("storage", loadWorkloads);

    return () => {
      window.removeEventListener(
        "tokenwise:workloads-updated",
        loadWorkloads
      );

      window.removeEventListener("storage", loadWorkloads);
    };
  }, []);

  // Generate recommendations after the render/effect cycle. The result is
  // still refreshed whenever the selected workload or saved workloads change.
  useEffect(() => {
    let cancelled = false;

    queueMicrotask(() => {
      if (cancelled) return;

      if (!selectedId || workloads.length === 0) {
        setResult(null);
        return;
      }

      const selected = workloads.find((item) => item.id === selectedId);

      if (!selected) {
        setResult(null);
        setError("Selected workload could not be found.");
        return;
      }

      if (!isSupportedModel(selected)) {
        setResult(null);
        setError(
          `Pricing is not yet available for ${selected.provider} / ${selected.model}. Your saved workload is preserved. Select a workload using a supported model to view recommendations.`
        );
        return;
      }

      try {
        const recommendation = recommendModels(selected, realPricingCatalogue);
        setResult(recommendation);
        setError("");
      } catch (err) {
        setResult(null);
        setError(
          err instanceof Error
            ? err.message
            : "Unable to generate recommendations."
        );
      }
    });

    return () => {
      cancelled = true;
    };
  }, [selectedId, workloads]);

  const tierLabel = (tier: string) => {
    switch (tier) {
      case "frontier":
        return "Frontier";
      case "balanced":
        return "Balanced";
      case "economy":
        return "Economy";
      default:
        return tier;
    }
  };

  return (
    <section
      id="model-comparison"
      className="border-t border-slate-800 bg-[#0c1423] px-5 py-20 text-white"
    >
      <div className="mx-auto max-w-7xl">

        {/* Header */}
        <div>
          <p className="font-semibold tracking-wide text-teal-400">
            INTELLIGENT MODEL SELECTION
          </p>

          <h2 className="mt-3 text-3xl font-bold md:text-4xl">
            Model Comparison & Recommendations
          </h2>

          <p className="mt-3 max-w-2xl text-slate-400">
            Compare your current model with lower-cost alternatives
            based on your workload and quality preference.
          </p>
        </div>

        {/* Real Pricing Notice */}
        <div className="mt-8 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4">
          <p className="font-semibold text-amber-300">
            Real Provider Pricing — Limited Catalogue
          </p>

          <p className="mt-1 text-sm leading-6 text-amber-100/70">
            Recommendations use models available in the current
            real pricing catalogue. Quality tiers are provisional
            development assumptions and are not verified benchmark
            rankings.
          </p>
        </div>

        {/* Loading */}
        {loading && (
          <div className="mt-8 rounded-xl border border-slate-700 bg-[#101a2b] p-8 text-center text-slate-400">
            Loading workloads...
          </div>
        )}

        {/* Workload Selector */}
        {!loading && workloads.length > 0 && (
          <div className="mt-8 max-w-xl">
            <label
              htmlFor="comparison-workload"
              className="text-sm font-medium text-slate-300"
            >
              Select workload
            </label>

            <select
              id="comparison-workload"
              value={selectedId}
              onChange={(event) =>
                setSelectedId(event.target.value)
              }
              className="mt-2 w-full rounded-lg border border-slate-700 bg-[#080d19] px-4 py-3 text-white outline-none focus:border-teal-400"
            >
              {workloads.map((item, index) => (
                <option key={item.id} value={item.id}>
                  Workload {index + 1} — {item.provider} / {item.model}
                  {!isSupportedModel(item) ? " (Pricing unavailable)" : ""}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Error / Unsupported Model */}
        {!loading && error && (
          <div className="mt-8 rounded-xl border border-amber-500/30 bg-amber-500/10 p-6">
            <p className="font-semibold text-amber-300">
              Recommendations unavailable
            </p>

            <p className="mt-2 text-sm leading-6 text-amber-100/80">
              {error}
            </p>

            <p className="mt-3 text-xs text-slate-400">
              Available models:{" "}
              {realPricingCatalogue
                .map((item) => `${item.provider} / ${item.model}`)
                .join(", ")}
            </p>
          </div>
        )}

        {/* Recommendations */}
        {!loading && result && (
          <>
            {/* Current Model and Alternative Count */}
            <div className="mt-8 grid gap-5 sm:grid-cols-2">

              <div className="rounded-xl border border-slate-700 bg-[#101a2b] p-6">
                <p className="text-sm text-slate-400">
                  Current Model
                </p>

                <h3 className="mt-3 text-xl font-bold">
                  {result.currentModel}
                </h3>

                <p className="mt-1 text-sm text-slate-400">
                  {result.currentProvider}
                </p>

                <p className="mt-4 text-2xl font-bold">
                  {currency(result.currentMonthlyCost)}
                </p>

                <p className="mt-1 text-xs text-slate-500">
                  Estimated monthly cost
                </p>
              </div>

              <div className="rounded-xl border border-teal-400/30 bg-teal-400/5 p-6">
                <p className="text-sm text-slate-400">
                  Cheaper Alternatives
                </p>

                <p className="mt-3 text-3xl font-bold text-teal-400">
                  {result.recommendations.length}
                </p>

                <p className="mt-2 text-sm text-slate-400">
                  {result.message}
                </p>
              </div>
            </div>

            {/* Recommendation Table */}
            <div className="mt-8 overflow-hidden rounded-xl border border-slate-700 bg-[#101a2b]">

              <div className="border-b border-slate-700 p-6">
                <h3 className="text-xl font-semibold">
                  Recommended Models
                </h3>

                <p className="mt-2 text-sm text-slate-400">
                  Sorted by lowest estimated monthly cost.
                </p>
              </div>

              {result.recommendations.length === 0 ? (
                <p className="p-8 text-center text-slate-400">
                  No cheaper alternatives match this quality
                  requirement in the current pricing catalogue.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[750px] text-left text-sm">
                    <thead className="bg-[#18263a] text-slate-400">
                      <tr>
                        <th className="px-5 py-4">Provider / Model</th>
                        <th className="px-5 py-4">Quality Tier</th>
                        <th className="px-5 py-4">Monthly Cost</th>
                        <th className="px-5 py-4">Monthly Savings</th>
                        <th className="px-5 py-4">Annual Savings</th>
                        <th className="px-5 py-4">Reduction</th>
                      </tr>
                    </thead>

                    <tbody>
                      {result.recommendations.map((item) => (
                        <tr
                          key={`${item.provider}-${item.model}`}
                          className="border-t border-slate-700/70"
                        >
                          <td className="px-5 py-5">
                            <p className="font-semibold">
                              {item.provider}
                            </p>

                            <p className="mt-1 text-xs text-slate-500">
                              {item.model}
                            </p>
                          </td>

                          <td className="px-5 py-5">
                            {tierLabel(item.qualityTier)}
                          </td>

                          <td className="px-5 py-5">
                            {currency(item.estimatedMonthlyCost)}
                          </td>

                          <td className="px-5 py-5 font-semibold text-teal-400">
                            {currency(item.monthlySavings)}
                          </td>

                          <td className="px-5 py-5">
                            {currency(item.annualSavings)}
                          </td>

                          <td className="px-5 py-5 text-emerald-400">
                            {item.savingsPercentage.toFixed(2)}%
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
