import { notFound } from "next/navigation";
import { Redis } from "@upstash/redis";

export const instant = false;

const redis = Redis.fromEnv();

type ReportData = {
  result: Record<string, unknown>;
  createdAt: string;
};

export default async function PublicReportPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  if (!/^[a-f0-9]{16}$/.test(id)) {
    notFound();
  }

  const report = await redis.get<ReportData>(
    `tokenwise:report:${id}`
  );

  if (!report?.result) {
    notFound();
  }

  const result = report.result;

  const formatMoney = (value: unknown) => {
    const amount = Number(value);
    if (!Number.isFinite(amount)) return "$0.00";

    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount);
  };

  const currentCost = Number(result.currentMonthlyCost ?? 0);
  const optimisedCost = Number(result.optimisedMonthlyCost ?? 0);
  const savings = Number(result.monthlySavings ?? 0);
  const reduction =
    currentCost > 0 ? (savings / currentCost) * 100 : 0;

  return (
    <main className="min-h-screen bg-[#080f1e] px-5 py-16 text-white">
      <div className="mx-auto max-w-3xl">
        <p className="text-sm font-semibold uppercase tracking-widest text-teal-400">
          TokenWise AI
        </p>

        <h1 className="mt-3 text-3xl font-bold">
          Shared AI Cost Analysis Report
        </h1>

        <p className="mt-3 text-sm text-slate-400">
          Created {new Date(report.createdAt).toLocaleString()}
        </p>

        <section className="mt-10 grid gap-4 sm:grid-cols-2">
          <article className="rounded-xl border border-slate-700 bg-slate-900 p-6">
            <p className="text-sm text-slate-400">
              Current monthly cost
            </p>
            <p className="mt-3 text-3xl font-bold">
              {formatMoney(currentCost)}
            </p>
          </article>

          <article className="rounded-xl border border-slate-700 bg-slate-900 p-6">
            <p className="text-sm text-slate-400">
              Optimised monthly cost
            </p>
            <p className="mt-3 text-3xl font-bold text-teal-400">
              {formatMoney(optimisedCost)}
            </p>
          </article>

          <article className="rounded-xl border border-slate-700 bg-slate-900 p-6">
            <p className="text-sm text-slate-400">
              Potential monthly savings
            </p>
            <p className="mt-3 text-3xl font-bold text-teal-400">
              {formatMoney(savings)}
            </p>
          </article>

          <article className="rounded-xl border border-slate-700 bg-slate-900 p-6">
            <p className="text-sm text-slate-400">
              Cost reduction
            </p>
            <p className="mt-3 text-3xl font-bold text-teal-400">
              {reduction.toFixed(2)}%
            </p>
          </article>
        </section>

        <p className="mt-8 text-sm text-slate-400">
          Estimates are based on the pricing catalogue and workload
          assumptions at the time of analysis. Actual costs may vary.
        </p>
      </div>
    </main>
  );
}
