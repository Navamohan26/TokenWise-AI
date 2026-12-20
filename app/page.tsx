
import WorkloadBuilder from "@/components/workload/WorkloadBuilder";
import CostAnalysisDashboard from "@/components/dashboard/CostAnalysisDashboard";
import ModelComparison from "@/components/recommendations/ModelComparison";
import AIWorkloadIntake from "@/components/workload/AIWorkloadIntake";
import LeadCaptureForm from "@/components/leads/LeadCaptureForm";

export default function Home() {
  return (
    <main className="min-h-screen bg-[#080d19] text-white">

      {/* Navigation */}
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-6">
        <a href="#" className="text-2xl font-bold tracking-tight">
          TokenWise<span className="text-teal-400">AI</span>
        </a>
        
<div className="hidden items-center gap-8 text-sm text-slate-300 md:flex">
  <a href="#features" className="hover:text-teal-400">
    Features
  </a>

  <a href="#how-it-works" className="hover:text-teal-400">
    How it works
  </a>

  <a href="#workload" className="hover:text-teal-400">
    Analyse costs
  </a>

  <a href="#analysis" className="hover:text-teal-400">
    Cost Dashboard
  </a>
  <a href="#model-comparison" className="hover:text-teal-400">
  Model Recommendations
</a>
</div>

        <a
          href="#workload"
          className="rounded-lg bg-teal-400 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-teal-300"
        >
          Get Started →
        </a>
      </nav>

      {/* Hero Section */}
      <section className="mx-auto grid max-w-7xl items-center gap-14 px-6 py-20 md:grid-cols-2 md:py-28">
        <div>
          <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-teal-400/30 bg-teal-400/10 px-4 py-2 text-sm text-teal-300">
            <span className="h-2 w-2 rounded-full bg-teal-400" />
            Smarter AI spending starts here
          </div>

          <h1 className="text-5xl font-bold leading-tight tracking-tight md:text-6xl">
            Stop overpaying
            <br />
            for <span className="text-teal-400">AI APIs.</span>
          </h1>

          <p className="mt-7 max-w-xl text-lg leading-8 text-slate-400">
            Discover cheaper AI models, optimise token usage and reduce your
            monthly LLM costs without compromising quality.
          </p>

          <div className="mt-9 flex flex-wrap gap-4">
            <a
              href="#workload"
              className="rounded-lg bg-teal-400 px-7 py-4 font-semibold text-slate-950 transition hover:bg-teal-300"
            >
              Analyse My AI Costs →
            </a>

            <a
              href="#how-it-works"
              className="rounded-lg border border-slate-700 px-7 py-4 font-semibold text-white transition hover:border-teal-400"
            >
              How It Works
            </a>
          </div>

          <div className="mt-10 flex flex-wrap gap-6 text-sm text-slate-400">
            <span>✓ Free to use</span>
            <span>✓ No login required</span>
            <span>✓ Transparent pricing</span>
          </div>
        </div>

        {/* Cost Preview */}
        <div className="rounded-2xl border border-slate-700 bg-[#101a2b] p-6 shadow-2xl shadow-teal-950/30">
          <div className="flex items-center justify-between border-b border-slate-700 pb-5">
            <div>
              <p className="text-sm text-slate-400">Cost overview</p>
              <h2 className="mt-1 text-xl font-semibold">
                AI Spending Analysis
              </h2>
            </div>

            <span className="rounded-full bg-teal-400/10 px-3 py-1 text-xs text-teal-300">
              Sample preview
            </span>
          </div>

          <div className="mt-7 grid grid-cols-2 gap-4">
            <div className="rounded-xl bg-[#18263a] p-5">
              <p className="text-sm text-slate-400">Current monthly cost</p>
              <p className="mt-3 text-3xl font-bold">$2,400</p>
            </div>

            <div className="rounded-xl bg-[#18263a] p-5">
              <p className="text-sm text-slate-400">Potential savings</p>
              <p className="mt-3 text-3xl font-bold text-teal-400">$960</p>
            </div>
          </div>

          <div className="mt-7 rounded-xl bg-[#18263a] p-5">
            <div className="flex justify-between text-sm">
              <span className="text-slate-400">
                Illustrative cost reduction
              </span>
              <span className="font-semibold text-teal-400">40%</span>
            </div>

            <div className="mt-4 h-3 overflow-hidden rounded-full bg-slate-700">
              <div className="h-full w-[40%] rounded-full bg-teal-400" />
            </div>

            <div className="mt-5 flex justify-between text-sm text-slate-400">
              <span>Before optimisation</span>
              <span>After optimisation</span>
            </div>
          </div>

          <p className="mt-5 text-xs leading-5 text-slate-500">
            Illustrative figures only. Actual savings depend on your workload
            and verified model pricing.
          </p>
        </div>
      </section>

      {/* Features */}
      <section
        id="features"
        className="border-t border-slate-800 bg-[#0c1423] px-6 py-20"
      >
        <div className="mx-auto max-w-7xl">
          <div className="text-center">
            <p className="font-semibold text-teal-400">WHY TOKENWISE AI?</p>

            <h2 className="mt-4 text-3xl font-bold md:text-4xl">
              Everything you need to optimise AI costs
            </h2>

            <p className="mx-auto mt-4 max-w-2xl text-slate-400">
              Understand your usage, compare models and find opportunities
              to reduce unnecessary spending.
            </p>
          </div>

          <div className="mt-14 grid gap-6 md:grid-cols-3">
            {[
              {
                icon: "📊",
                title: "Cost Analysis",
                description:
                  "Understand your monthly API expenditure using token-level pricing calculations.",
              },
              {
                icon: "🧠",
                title: "Smart Model Selection",
                description:
                  "Discover lower-cost models that meet your task and quality requirements.",
              },
              {
                icon: "⚡",
                title: "Usage Optimisation",
                description:
                  "Evaluate caching, batch processing and intelligent model routing opportunities.",
              },
            ].map((feature) => (
              <div
                key={feature.title}
                className="rounded-xl border border-slate-700 bg-[#101a2b] p-7 transition hover:-translate-y-1 hover:border-teal-400/60"
              >
                <div className="text-3xl">{feature.icon}</div>

                <h3 className="mt-5 text-xl font-semibold">
                  {feature.title}
                </h3>

                <p className="mt-3 leading-7 text-slate-400">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="px-6 py-20">
        <div className="mx-auto max-w-7xl">
          <div className="text-center">
            <p className="font-semibold text-teal-400">SIMPLE PROCESS</p>

            <h2 className="mt-4 text-3xl font-bold md:text-4xl">
              Three steps to smarter AI spending
            </h2>
          </div>

          <div className="mt-14 grid gap-10 md:grid-cols-3">
            {[
              {
                number: "01",
                title: "Describe your workload",
                description:
                  "Enter your models, token usage and monthly request volumes.",
              },
              {
                number: "02",
                title: "Analyse your costs",
                description:
                  "Compare current spending with optimisation recommendations.",
              },
              {
                number: "03",
                title: "Discover your savings",
                description:
                  "Review cheaper alternatives and potential savings.",
              },
            ].map((step) => (
              <div key={step.number}>
                <p className="text-4xl font-bold text-teal-400">
                  {step.number}
                </p>

                <h3 className="mt-5 text-xl font-semibold">
                  {step.title}
                </h3>

                <p className="mt-3 leading-7 text-slate-400">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>


            <AIWorkloadIntake />
            <LeadCaptureForm />
      <WorkloadBuilder />
<CostAnalysisDashboard />
<ModelComparison />

      {/* Footer */}
      <footer className="border-t border-slate-800 px-6 py-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 text-sm text-slate-500 md:flex-row">
          <p>
            © 2026 TokenWise AI. Built to make AI spending smarter.
          </p>

          <p>Optimise smarter. Spend less.</p>
        </div>
      </footer>
    </main>
  );
}
