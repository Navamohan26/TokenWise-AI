
"use client";

import { useCallback, useEffect, useState } from "react";

import type {
  Workload,
  TotalCostResult,
} from "@/types/workload";

import { calculateTotalCosts } from "@/lib/calculations/costCalculator";
import { realPricingCatalogue } from "@/lib/pricing/realPricing";

const STORAGE_KEY = "tokenwise-workloads-v1";

const formatCurrency = (value: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 4,
  }).format(value);

const formatNumber = (value: number) =>
  new Intl.NumberFormat("en-US").format(value);

const percentage = (part: number, total: number) =>
  total > 0 ? (part / total) * 100 : 0;

// ==========================================
// REUSABLE COST COMPARISON CHART
// ==========================================

function CostComparisonChart({
  current,
  optimised,
}: {
  current: number;
  optimised: number;
}) {
  const maximum = Math.max(current, optimised, 0.01);

  return (
    <div className="space-y-7">
      <div>
        <div className="mb-2 flex justify-between gap-3 text-sm">
          <span className="text-slate-300">Current Monthly Cost</span>
          <strong>{formatCurrency(current)}</strong>
        </div>

        <div className="h-5 overflow-hidden rounded-full bg-slate-700">
          <div
            className="h-full rounded-full bg-sky-500 transition-all duration-700"
            style={{ width: `${(current / maximum) * 100}%` }}
          />
        </div>
      </div>

      <div>
        <div className="mb-2 flex justify-between gap-3 text-sm">
          <span className="text-slate-300">Optimised Monthly Cost</span>
          <strong className="text-teal-400">
            {formatCurrency(optimised)}
          </strong>
        </div>

        <div className="h-5 overflow-hidden rounded-full bg-slate-700">
          <div
            className="h-full rounded-full bg-teal-400 transition-all duration-700"
            style={{ width: `${(optimised / maximum) * 100}%` }}
          />
        </div>
      </div>

      <div className="rounded-lg border border-emerald-500/20 bg-emerald-500/10 p-4">
        <p className="text-sm text-slate-400">Potential Monthly Savings</p>
        <p className="mt-2 text-2xl font-bold text-emerald-400">
          {formatCurrency(Math.max(0, current - optimised))}
        </p>
      </div>
    </div>
  );
}

// ==========================================
// WORKLOAD SAVINGS CHART
// ==========================================

function WorkloadSavingsChart({
  workloads,
}: {
  workloads: TotalCostResult["workloads"];
}) {
  const maximum = Math.max(
    ...workloads.map((item) => item.totalSavings),
    0.01
  );

  if (!workloads.some((item) => item.totalSavings > 0)) {
    return (
      <div className="rounded-lg bg-[#18263a] p-5 text-center">
        <p className="font-medium text-slate-300">
          No savings detected yet.
        </p>
        <p className="mt-2 text-sm text-slate-500">
          Configure eligible caching or batch processing to explore
          potential savings.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {workloads.map((item) => (
        <div key={item.workloadId}>
          <div className="mb-2 flex flex-wrap justify-between gap-2 text-sm">
            <span className="text-slate-300">
              {item.provider} / {item.model}
            </span>
            <strong className="text-emerald-400">
              {formatCurrency(item.totalSavings)}
            </strong>
          </div>

          <div className="h-4 overflow-hidden rounded-full bg-slate-700">
            <div
              className="h-full rounded-full bg-emerald-400 transition-all duration-700"
              style={{
                width: `${(item.totalSavings / maximum) * 100}%`,
              }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

// ==========================================
// INPUT VS OUTPUT COST DISTRIBUTION
// ==========================================

function TokenCostDistribution({
  result,
}: {
  result: TotalCostResult;
}) {
  const inputCost = result.workloads.reduce(
    (sum, item) => sum + item.current.inputCost,
    0
  );

  const outputCost = result.workloads.reduce(
    (sum, item) => sum + item.current.outputCost,
    0
  );

  const total = inputCost + outputCost;

  const inputPercentage = percentage(inputCost, total);
  const outputPercentage = percentage(outputCost, total);

  return (
    <div className="space-y-6">
      <div className="flex h-8 w-full overflow-hidden rounded-full bg-slate-700">
        {total > 0 && (
          <>
            <div
              className="h-full bg-sky-500 transition-all duration-700"
              style={{ width: `${inputPercentage}%` }}
              title={`Input: ${inputPercentage.toFixed(2)}%`}
            />
            <div
              className="h-full bg-violet-500 transition-all duration-700"
              style={{ width: `${outputPercentage}%` }}
              title={`Output: ${outputPercentage.toFixed(2)}%`}
            />
          </>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-lg bg-[#18263a] p-4">
          <div className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-sm bg-sky-500" />
            <span className="text-sm text-slate-400">Input Token Cost</span>
          </div>
          <p className="mt-3 text-2xl font-bold">
            {formatCurrency(inputCost)}
          </p>
          <p className="mt-1 text-sm text-slate-500">
            {inputPercentage.toFixed(2)}% of total
          </p>
        </div>

        <div className="rounded-lg bg-[#18263a] p-4">
          <div className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-sm bg-violet-500" />
            <span className="text-sm text-slate-400">Output Token Cost</span>
          </div>
          <p className="mt-3 text-2xl font-bold">
            {formatCurrency(outputCost)}
          </p>
          <p className="mt-1 text-sm text-slate-500">
            {outputPercentage.toFixed(2)}% of total
          </p>
        </div>
      </div>

      <div className="border-t border-slate-700 pt-4">
        <div className="flex justify-between text-sm">
          <span className="text-slate-400">Total Token Cost</span>
          <strong>{formatCurrency(total)}</strong>
        </div>
      </div>
    </div>
  );
}

// ==========================================
// PROVIDER-WISE COST DISTRIBUTION
// ==========================================

function ProviderCostDistribution({
  workloads,
}: {
  workloads: TotalCostResult["workloads"];
}) {
  const providerTotals = workloads.reduce<
    { provider: string; cost: number }[]
  >((groups, item) => {
    const existing = groups.find(
      (group) => group.provider === item.provider
    );

    if (existing) {
      existing.cost += item.current.totalCost;
    } else {
      groups.push({
        provider: item.provider,
        cost: item.current.totalCost,
      });
    }

    return groups;
  }, []);

  providerTotals.sort((a, b) => b.cost - a.cost);

  const total = providerTotals.reduce(
    (sum, item) => sum + item.cost,
    0
  );

  const barStyles = [
    "bg-sky-500",
    "bg-violet-500",
    "bg-teal-400",
    "bg-amber-400",
    "bg-pink-500",
    "bg-indigo-400",
  ];

  return (
    <div className="space-y-6">
      {providerTotals.map((item, index) => {
        const share = percentage(item.cost, total);

        return (
          <div key={item.provider}>
            <div className="mb-2 flex flex-wrap justify-between gap-2 text-sm">
              <span className="text-slate-300">{item.provider}</span>
              <div className="text-right">
                <strong>{formatCurrency(item.cost)}</strong>
                <span className="ml-2 text-xs text-slate-500">
                  ({share.toFixed(2)}%)
                </span>
              </div>
            </div>

            <div className="h-4 overflow-hidden rounded-full bg-slate-700">
              <div
                className={`h-full rounded-full transition-all duration-700 ${
                  barStyles[index % barStyles.length]
                }`}
                style={{ width: `${share}%` }}
              />
            </div>
          </div>
        );
      })}

      <div className="border-t border-slate-700 pt-4">
        <div className="flex justify-between text-sm">
          <span className="text-slate-400">Total Provider Expenditure</span>
          <strong>{formatCurrency(total)}</strong>
        </div>
      </div>
    </div>
  );
}

// ==========================================
// MONTHLY AND ANNUAL SAVINGS PROJECTION
// ==========================================

function SavingsProjection({
  result,
}: {
  result: TotalCostResult;
}) {
  const currentMonthly = result.currentMonthlyCost;
  const optimisedMonthly = result.optimisedMonthlyCost;

  const currentAnnual = currentMonthly * 12;
  const optimisedAnnual = optimisedMonthly * 12;

  const monthlySavings = result.monthlySavings;
  const annualSavings = result.annualSavings;

  const maximum = Math.max(currentAnnual, 0.01);

  return (
    <div className="space-y-7">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-lg bg-[#18263a] p-4">
          <p className="text-sm text-slate-400">
            Projected Monthly Savings
          </p>
          <p className="mt-3 text-2xl font-bold text-emerald-400">
            {formatCurrency(monthlySavings)}
          </p>
        </div>

        <div className="rounded-lg bg-[#18263a] p-4">
          <p className="text-sm text-slate-400">
            Projected Annual Savings
          </p>
          <p className="mt-3 text-2xl font-bold text-emerald-400">
            {formatCurrency(annualSavings)}
          </p>
        </div>
      </div>

      <div>
        <p className="mb-4 text-sm font-medium text-slate-300">
          Annual Cost Projection
        </p>

        <div className="space-y-5">
          <div>
            <div className="mb-2 flex justify-between gap-3 text-sm">
              <span className="text-slate-300">Current Annual Cost</span>
              <strong>{formatCurrency(currentAnnual)}</strong>
            </div>

            <div className="h-5 overflow-hidden rounded-full bg-slate-700">
              <div
                className="h-full rounded-full bg-sky-500"
                style={{
                  width: `${(currentAnnual / maximum) * 100}%`,
                }}
              />
            </div>
          </div>

          <div>
            <div className="mb-2 flex justify-between gap-3 text-sm">
              <span className="text-slate-300">Optimised Annual Cost</span>
              <strong className="text-teal-400">
                {formatCurrency(optimisedAnnual)}
              </strong>
            </div>

            <div className="h-5 overflow-hidden rounded-full bg-slate-700">
              <div
                className="h-full rounded-full bg-teal-400"
                style={{
                  width: `${(optimisedAnnual / maximum) * 100}%`,
                }}
              />
            </div>
          </div>
        </div>
      </div>

      <p className="text-xs leading-5 text-slate-500">
        Projection assumes the current monthly workload and pricing remain
        constant for 12 months. These are estimates, not guaranteed savings
        or actual provider invoices.
      </p>
    </div>
  );
}

// ==========================================
// MAIN COST ANALYSIS DASHBOARD
// ==========================================

export default function CostAnalysisDashboard() {
  const [result, setResult] = useState<TotalCostResult | null>(null);

  const [unsupportedWorkloads, setUnsupportedWorkloads] =
    useState<Workload[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [lastUpdated, setLastUpdated] = useState("");

  // Public report sharing state
  const [shareLoading, setShareLoading] = useState(false);
  const [shareMessage, setShareMessage] = useState("");
  const [shareUrl, setShareUrl] = useState("");

  const analyseWorkloads = useCallback(() => {
    setLoading(true);
    setError("");

    try {
      const saved = localStorage.getItem(STORAGE_KEY);

      if (!saved) {
        setResult(null);
        setUnsupportedWorkloads([]);
        setLastUpdated("");
        setError(
          "No saved workloads found. Configure and save a workload first."
        );
        return;
      }

      const workloads: unknown = JSON.parse(saved);

      if (!Array.isArray(workloads) || workloads.length === 0) {
        setResult(null);
        setUnsupportedWorkloads([]);
        setError(
          "Your saved workload configuration is empty or invalid."
        );
        return;
      }

      // Preserve all saved workloads.
      // Calculate only models in the real pricing catalogue.

      const savedWorkloads = workloads as Workload[];

      const supportedWorkloads = savedWorkloads.filter((workload) =>
        realPricingCatalogue.some(
          (pricing) =>
            pricing.provider.toLowerCase() ===
              workload.provider.toLowerCase() &&
            pricing.model.toLowerCase() ===
              workload.model.trim().toLowerCase()
        )
      );

      const unsupported = savedWorkloads.filter(
        (workload) =>
          !supportedWorkloads.some(
            (supported) => supported.id === workload.id
          )
      );

      setUnsupportedWorkloads(unsupported);

      if (supportedWorkloads.length === 0) {
        setResult(null);
        setLastUpdated("");
        setError(
          "No supported models found. Your saved workloads are preserved, but their exact provider/model combinations are not yet in the real pricing catalogue."
        );
        return;
      }

      const analysis = calculateTotalCosts(
        supportedWorkloads,
        realPricingCatalogue
      );

      setResult(analysis);
      setLastUpdated(new Date().toLocaleString());
      setShareUrl("");
      setShareMessage("");
    } catch (err) {
      setResult(null);
      setUnsupportedWorkloads([]);

      setError(
        err instanceof Error
          ? err.message
          : "Unable to analyse workloads."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // ==========================================
  // SHARE PUBLIC REPORT
  // ==========================================

  const handleShareReport = async () => {
    if (!result) return;

    setShareLoading(true);
    setShareMessage("");

    try {
      const response = await fetch("/api/reports", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ result }),
      });

      const data: { url?: string; error?: string } =
        await response.json();

      if (!response.ok || !data.url) {
        throw new Error(data.error || "Unable to create report.");
      }

      const publicUrl = new URL(
        data.url,
        window.location.origin
      ).toString();

      setShareUrl(publicUrl);

      try {
        await navigator.clipboard.writeText(publicUrl);
        setShareMessage("Public report link copied successfully!");
      } catch {
        setShareMessage(
          "Report created. Copy the public link below."
        );
      }
    } catch (err) {
      setShareMessage(
        err instanceof Error
          ? err.message
          : "Unable to share report."
      );
    } finally {
      setShareLoading(false);
    }
  };

  // ==========================================
  // LOAD WORKLOADS AND LISTEN FOR UPDATES
  // ==========================================

  useEffect(() => {
    queueMicrotask(() => analyseWorkloads());

    const handleUpdate = () => analyseWorkloads();

    window.addEventListener(
      "tokenwise:workloads-updated",
      handleUpdate
    );

    window.addEventListener("storage", handleUpdate);

    return () => {
      window.removeEventListener(
        "tokenwise:workloads-updated",
        handleUpdate
      );

      window.removeEventListener("storage", handleUpdate);
    };
  }, [analyseWorkloads]);

  const cardClass =
    "rounded-xl border border-slate-700 bg-[#101a2b] p-5";

  const headingClass = "text-sm font-medium text-slate-400";

  return (
    <section
      id="analysis"
      className="border-t border-slate-800 bg-[#080d19] px-5 py-20 text-white"
    >
      <div className="mx-auto max-w-7xl">

        {/* HEADER */}

        <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <div>
            <p className="font-semibold tracking-wide text-teal-400">
              COST INTELLIGENCE
            </p>

            <h2 className="mt-3 text-3xl font-bold md:text-4xl">
              AI Cost Analysis Dashboard
            </h2>

            <p className="mt-3 max-w-2xl text-slate-400">
              Understand your monthly LLM expenditure and identify
              potential cost optimisation opportunities.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleShareReport}
              disabled={loading || shareLoading || !result}
              className="rounded-lg bg-teal-400 px-5 py-3 font-semibold text-slate-950 transition hover:bg-teal-300 disabled:opacity-50"
            >
              {shareLoading ? "Creating Link..." : "↗ Share Report"}
            </button>

            <button
              type="button"
              onClick={analyseWorkloads}
              disabled={loading}
              className="rounded-lg border border-slate-600 px-5 py-3 font-medium transition hover:border-teal-400 hover:text-teal-300 disabled:opacity-50"
            >
              {loading ? "Analysing..." : "↻ Refresh Analysis"}
            </button>
          </div>
        </div>

        {/* SHARE MESSAGE */}

        {shareMessage && (
          <div
            role="status"
            className="mt-4 rounded-lg border border-teal-500/30 bg-teal-500/10 p-4 text-sm text-teal-300"
          >
            <p>{shareMessage}</p>

            {shareUrl && (
              <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                <input
                  readOnly
                  value={shareUrl}
                  aria-label="Public report URL"
                  className="min-w-0 flex-1 rounded-lg border border-slate-600 bg-[#101a2b] px-3 py-2 text-xs text-white"
                  onFocus={(event) => event.currentTarget.select()}
                />

                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard
                      .writeText(shareUrl)
                      .then(() => {
                        setShareMessage(
                          "Public report link copied successfully!"
                        );
                      })
                      .catch(() => {
                        setShareMessage(
                          "Select and copy the report URL manually."
                        );
                      });
                  }}
                  className="rounded-lg border border-teal-500/40 px-4 py-2 font-medium hover:bg-teal-500/10"
                >
                  Copy Link
                </button>
              </div>
            )}
          </div>
        )}

        {/* PRICING NOTICE */}

        <div className="mt-8 flex items-start gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4">
          <span className="text-xl">⚠</span>

          <div>
            <p className="font-semibold text-amber-300">
              Real Provider Pricing — Limited Catalogue
            </p>

            <p className="mt-1 text-sm leading-6 text-amber-100/70">
              Estimates use published provider API rates for supported
              models. Actual costs may vary based on usage, region,
              caching, batch eligibility and provider pricing changes.
              Models without verified pricing are not supported yet.
            </p>
          </div>
        </div>

        {/* UNSUPPORTED WORKLOADS */}

        {!loading && unsupportedWorkloads.length > 0 && (
          <div className="mt-6 rounded-xl border border-amber-500/30 bg-amber-500/10 p-5">
            <h3 className="font-semibold text-amber-300">
              Workloads Awaiting Verified Pricing
            </h3>

            <p className="mt-2 text-sm leading-6 text-amber-100/70">
              These saved workloads are preserved, but excluded from
              current cost totals until their exact model pricing is verified.
            </p>

            <ul className="mt-3 space-y-2">
              {unsupportedWorkloads.map((item) => (
                <li key={item.id} className="text-sm text-amber-100">
                  <span className="font-medium">{item.provider}</span>
                  {" — "}
                  <code>{item.model || "No model entered"}</code>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* LOADING */}

        {loading && (
          <div className="mt-10 rounded-xl border border-slate-700 bg-[#101a2b] p-10 text-center text-slate-400">
            Calculating workload costs...
          </div>
        )}

        {/* ERROR */}

        {!loading && error && (
          <div className="mt-10 rounded-xl border border-red-500/30 bg-red-500/10 p-6">
            <h3 className="font-semibold text-red-300">
              Analysis unavailable
            </h3>

            <p className="mt-2 text-sm text-red-200/80">{error}</p>

            <p className="mt-3 text-sm text-slate-400">
              Check that at least one saved workload has an exact
              provider and model combination in the real pricing
              catalogue. Your saved workload data has not been deleted
              or changed.
            </p>

            <a
              href="#workload"
              className="mt-5 inline-block rounded-lg bg-teal-400 px-5 py-3 font-semibold text-slate-950 hover:bg-teal-300"
            >
              Edit Workload →
            </a>
          </div>
        )}

        {/* RESULTS */}

        {!loading && result && (
          <>
            {/* KPI CARDS */}

            <div className="mt-10 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
              <div className={cardClass}>
                <p className={headingClass}>Current Monthly Cost</p>
                <p className="mt-4 text-3xl font-bold">
                  {formatCurrency(result.currentMonthlyCost)}
                </p>
                <p className="mt-2 text-xs text-slate-500">
                  Before optimisation
                </p>
              </div>

              <div className={cardClass}>
                <p className={headingClass}>Optimised Monthly Cost</p>
                <p className="mt-4 text-3xl font-bold text-teal-400">
                  {formatCurrency(result.optimisedMonthlyCost)}
                </p>
                <p className="mt-2 text-xs text-slate-500">
                  After eligible optimisations
                </p>
              </div>

              <div className={cardClass}>
                <p className={headingClass}>Potential Monthly Savings</p>
                <p className="mt-4 text-3xl font-bold text-emerald-400">
                  {formatCurrency(result.monthlySavings)}
                </p>
                <p className="mt-2 text-xs text-slate-500">
                  Based on published API pricing
                </p>
              </div>

              <div className={cardClass}>
                <p className={headingClass}>Cost Reduction</p>
                <p className="mt-4 text-3xl font-bold text-emerald-400">
                  {result.savingsPercentage.toFixed(2)}%
                </p>
                <p className="mt-2 text-xs text-slate-500">
                  Relative monthly reduction
                </p>
              </div>
            </div>

            {/* COST COMPARISON AND OPTIMISATION */}

            <div className="mt-8 grid gap-6 lg:grid-cols-2">
              <div className={cardClass}>
                <h3 className="text-lg font-semibold">
                  Monthly Cost Comparison
                </h3>

                <p className="mt-2 text-sm text-slate-400">
                  Current versus optimised expenditure.
                </p>

                <div className="mt-8 space-y-6">
                  <div>
                    <div className="mb-2 flex justify-between gap-3 text-sm">
                      <span className="text-slate-300">Current Cost</span>
                      <strong>
                        {formatCurrency(result.currentMonthlyCost)}
                      </strong>
                    </div>

                    <div className="h-4 overflow-hidden rounded-full bg-slate-700">
                      <div className="h-full w-full rounded-full bg-sky-500" />
                    </div>
                  </div>

                  <div>
                    <div className="mb-2 flex justify-between gap-3 text-sm">
                      <span className="text-slate-300">Optimised Cost</span>
                      <strong className="text-teal-400">
                        {formatCurrency(result.optimisedMonthlyCost)}
                      </strong>
                    </div>

                    <div className="h-4 overflow-hidden rounded-full bg-slate-700">
                      <div
                        className="h-full rounded-full bg-teal-400 transition-all"
                        style={{
                          width: `${
                            result.currentMonthlyCost > 0
                              ? Math.min(
                                  100,
                                  (result.optimisedMonthlyCost /
                                    result.currentMonthlyCost) * 100
                                )
                              : 0
                          }%`,
                        }}
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-8 rounded-lg bg-[#18263a] p-4">
                  <p className="text-sm text-slate-400">
                    Estimated Annual Savings
                  </p>
                  <p className="mt-2 text-2xl font-bold text-emerald-400">
                    {formatCurrency(result.annualSavings)}
                  </p>
                </div>
              </div>

              <div className={cardClass}>
                <h3 className="text-lg font-semibold">
                  Optimisation Breakdown
                </h3>

                <p className="mt-2 text-sm text-slate-400">
                  Savings from supported pricing features.
                </p>

                <div className="mt-8 space-y-7">
                  <div>
                    <div className="flex justify-between gap-3">
                      <span className="text-slate-300">Prompt Caching</span>
                      <strong className="text-teal-400">
                        {formatCurrency(result.cachingSavings)}
                      </strong>
                    </div>
                    <p className="mt-2 text-xs text-slate-500">
                      Savings from eligible cached input tokens.
                    </p>
                  </div>

                  <div className="border-t border-slate-700 pt-5">
                    <div className="flex justify-between gap-3">
                      <span className="text-slate-300">Batch Processing</span>
                      <strong className="text-teal-400">
                        {formatCurrency(result.batchSavings)}
                      </strong>
                    </div>
                    <p className="mt-2 text-xs text-slate-500">
                      Savings from configured batch pricing rates.
                    </p>
                  </div>

                  <div className="border-t border-slate-700 pt-5">
                    <div className="flex justify-between gap-3">
                      <span className="font-semibold">Total Savings</span>
                      <strong className="text-xl text-emerald-400">
                        {formatCurrency(result.monthlySavings)}
                      </strong>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* EXISTING VISUALIZATIONS */}

            <div className="mt-8 grid gap-6 lg:grid-cols-2">
              <div className={cardClass}>
                <h3 className="text-lg font-semibold">
                  Monthly Cost Visualization
                </h3>
                <p className="mt-2 text-sm text-slate-400">
                  Current and optimised monthly expenditure.
                </p>

                <div className="mt-8">
                  <CostComparisonChart
                    current={result.currentMonthlyCost}
                    optimised={result.optimisedMonthlyCost}
                  />
                </div>
              </div>

              <div className={cardClass}>
                <h3 className="text-lg font-semibold">
                  Workload Savings Visualization
                </h3>
                <p className="mt-2 text-sm text-slate-400">
                  Estimated savings across supported workloads.
                </p>

                <div className="mt-8">
                  <WorkloadSavingsChart workloads={result.workloads} />
                </div>
              </div>
            </div>

            {/* ADVANCED ANALYTICS */}

            <div className="mt-8">
              <div className="mb-5">
                <p className="font-semibold tracking-wide text-teal-400">
                  ADVANCED ANALYTICS
                </p>
                <h3 className="mt-2 text-2xl font-bold">
                  Cost Intelligence & Insights
                </h3>
                <p className="mt-2 text-sm text-slate-400">
                  Detailed breakdown of token expenditure, providers and
                  projected savings.
                </p>
              </div>

              <div className="grid gap-6 lg:grid-cols-2">
                <div className={cardClass}>
                  <h3 className="text-lg font-semibold">
                    Input vs Output Cost Distribution
                  </h3>
                  <p className="mt-2 text-sm text-slate-400">
                    Monthly expenditure by token category.
                  </p>

                  <div className="mt-8">
                    <TokenCostDistribution result={result} />
                  </div>
                </div>

                <div className={cardClass}>
                  <h3 className="text-lg font-semibold">
                    Provider-wise Cost Distribution
                  </h3>
                  <p className="mt-2 text-sm text-slate-400">
                    Share of current monthly expenditure by provider.
                  </p>

                  <div className="mt-8">
                    <ProviderCostDistribution
                      workloads={result.workloads}
                    />
                  </div>
                </div>
              </div>

              <div className={`${cardClass} mt-6`}>
                <h3 className="text-lg font-semibold">
                  Monthly & Annual Savings Projection
                </h3>
                <p className="mt-2 text-sm text-slate-400">
                  Estimated expenditure and savings over a 12-month period.
                </p>

                <div className="mt-8">
                  <SavingsProjection result={result} />
                </div>
              </div>
            </div>

            {/* WORKLOAD COST BREAKDOWN */}

            <div className="mt-8 overflow-hidden rounded-xl border border-slate-700 bg-[#101a2b]">
              <div className="border-b border-slate-700 p-6">
                <h3 className="text-lg font-semibold">
                  Workload Cost Breakdown
                </h3>
                <p className="mt-2 text-sm text-slate-400">
                  Individual model usage and monthly expenditure.
                </p>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[850px] text-left text-sm">
                  <thead className="bg-[#18263a] text-slate-400">
                    <tr>
                      <th className="px-5 py-4">Provider / Model</th>
                      <th className="px-5 py-4">Input Tokens</th>
                      <th className="px-5 py-4">Output Tokens</th>
                      <th className="px-5 py-4">Current Cost</th>
                      <th className="px-5 py-4">Optimised Cost</th>
                      <th className="px-5 py-4">Savings</th>
                    </tr>
                  </thead>

                  <tbody>
                    {result.workloads.map((item) => (
                      <tr
                        key={item.workloadId}
                        className="border-t border-slate-700/70"
                      >
                        <td className="px-5 py-5">
                          <p className="font-medium">{item.provider}</p>
                          <p className="mt-1 text-xs text-slate-500">
                            {item.model}
                          </p>
                        </td>

                        <td className="px-5 py-5 text-slate-300">
                          {formatNumber(item.inputTokenVolume)}
                        </td>

                        <td className="px-5 py-5 text-slate-300">
                          {formatNumber(item.outputTokenVolume)}
                        </td>

                        <td className="px-5 py-5">
                          {formatCurrency(item.current.totalCost)}
                        </td>

                        <td className="px-5 py-5 text-teal-400">
                          {formatCurrency(item.optimised.totalCost)}
                        </td>

                        <td className="px-5 py-5 font-semibold text-emerald-400">
                          {formatCurrency(item.totalSavings)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* TOKEN USAGE SUMMARY */}

            <div className="mt-8 grid gap-5 md:grid-cols-3">
              <div className={cardClass}>
                <p className={headingClass}>
                  Total Input Tokens / Month
                </p>
                <p className="mt-3 text-2xl font-bold">
                  {formatNumber(
                    result.workloads.reduce(
                      (sum, item) => sum + item.inputTokenVolume,
                      0
                    )
                  )}
                </p>
              </div>

              <div className={cardClass}>
                <p className={headingClass}>
                  Total Output Tokens / Month
                </p>
                <p className="mt-3 text-2xl font-bold">
                  {formatNumber(
                    result.workloads.reduce(
                      (sum, item) => sum + item.outputTokenVolume,
                      0
                    )
                  )}
                </p>
              </div>

              <div className={cardClass}>
                <p className={headingClass}>Configured Workloads</p>
                <p className="mt-3 text-2xl font-bold">
                  {result.workloads.length}
                </p>
              </div>
            </div>

            {/* FOOTER */}

            <div className="mt-6 flex flex-col justify-between gap-2 text-xs text-slate-500 md:flex-row">
              <p>Pricing mode: Real provider pricing catalogue.</p>
              <p>Last calculated: {lastUpdated}</p>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
