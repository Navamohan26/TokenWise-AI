
"use client";

import { useState } from "react";

type AIWorkload = {
  provider: string;
  model: string;
  requests: number;
  inputTokens: number;
  outputTokens: number;
  task: string;
  quality: string;
  caching: number;
  batch: number;
  inferredFields: string[];
};

const providers = [
  "OpenAI",
  "Anthropic",
  "Google Gemini",
  "Mistral",
  "DeepSeek",
  "Together AI",
];

const tasks = [
  "Chat",
  "Classification / Extraction",
  "Summarisation",
  "Code Generation",
  "RAG / Q&A",
  "Agentic / Multi-step",
];

const qualities = [
  "Must stay frontier",
  "Good enough is fine",
  "Cheapest that works",
];

export default function AIWorkloadIntake() {
  const [description, setDescription] = useState("");
  const [workloads, setWorkloads] = useState<AIWorkload[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const inputClass =
    "mt-2 w-full rounded-lg border border-slate-700 bg-[#080d19] px-3 py-3 text-white outline-none focus:border-teal-400";

  const labelClass = "text-sm font-medium text-slate-300";

  async function handleAnalyse() {
    setLoading(true);
    setError("");
    setMessage("");
    setWorkloads([]);

    try {
      const response = await fetch("/api/intake", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || "Unable to analyse workload.");
      }

      setWorkloads(data.workloads);
      setMessage(
        `${data.workloads.length} workload(s) extracted. Review and edit before importing.`
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "AI intake failed."
      );
    } finally {
      setLoading(false);
    }
  }

  function updateField(
    index: number,
    field: keyof AIWorkload,
    value: string | number
  ) {
    setWorkloads((previous) =>
      previous.map((item, itemIndex) =>
        itemIndex === index
          ? { ...item, [field]: value }
          : item
      )
    );
  }

  function importWorkloads() {
    if (workloads.length === 0) return;

    for (let i = 0; i < workloads.length; i++) {
      const item = workloads[i];

      if (!item.model.trim() || item.model === "Unknown model") {
        setError(`Enter a valid model name for workload ${i + 1}.`);
        return;
      }

      if (
        !Number.isSafeInteger(item.requests) ||
        item.requests <= 0 ||
        !Number.isSafeInteger(item.inputTokens) ||
        item.inputTokens < 0 ||
        !Number.isSafeInteger(item.outputTokens) ||
        item.outputTokens < 0
      ) {
        setError(`Check the request and token counts in workload ${i + 1}.`);
        return;
      }

      if (
        !Number.isFinite(item.caching) ||
        item.caching < 0 ||
        item.caching > 100 ||
        !Number.isFinite(item.batch) ||
        item.batch < 0 ||
        item.batch > 100
      ) {
        setError(`Check caching and batch percentages in workload ${i + 1}.`);
        return;
      }
    }

    const imported = workloads.map((item) => ({
      id: crypto.randomUUID(),
      provider: item.provider,
      model: item.model.trim(),
      requests: item.requests,
      inputTokens: item.inputTokens,
      outputTokens: item.outputTokens,
      task: item.task,
      quality: item.quality,
      caching: item.caching,
      batch: item.batch,
    }));

    window.dispatchEvent(
      new CustomEvent("tokenwise:import-workloads", {
        detail: imported,
      })
    );

    setWorkloads([]);
    setDescription("");
    setError("");
    setMessage(
      `${imported.length} workload(s) imported. Review and save them in the builder below.`
    );
  }

  return (
    <section className="bg-[#080d19] px-5 py-16 text-white">
      <div className="mx-auto max-w-5xl rounded-2xl border border-teal-400/30 bg-[#101a2b] p-6 md:p-8">
        <p className="font-semibold text-teal-400">
          AI-POWERED INTAKE
        </p>

        <h2 className="mt-3 text-2xl font-bold md:text-3xl">
          Describe your AI workload
        </h2>

        <p className="mt-3 text-slate-400">
          Describe your models, monthly requests and token usage.
          Gemini will extract the details for you to review and edit.
        </p>

        <label
          htmlFor="workload-description"
          className="mt-6 block text-sm font-medium text-slate-300"
        >
          Describe your current AI usage
        </label>

        <textarea
          id="workload-description"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          maxLength={2000}
          rows={5}
          placeholder="Example: I use OpenAI gpt-5.4-mini for customer support. We make 10,000 requests per month..."
          className="mt-2 w-full rounded-xl border border-slate-700 bg-[#080d19] p-4 text-white outline-none focus:border-teal-400"
        />

        <p className="mt-2 text-right text-xs text-slate-500">
          {description.length}/2000 characters
        </p>

        <button
          type="button"
          onClick={handleAnalyse}
          disabled={loading || description.trim().length < 10}
          className="mt-5 w-full rounded-xl bg-teal-400 py-4 font-bold text-slate-950 hover:bg-teal-300 disabled:opacity-50"
        >
          {loading ? "Analysing..." : "Analyse with Gemini →"}
        </button>

        {error && (
          <p role="alert" className="mt-4 rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
            {error}
          </p>
        )}

        {message && (
          <p role="status" className="mt-4 rounded-lg border border-teal-400/30 bg-teal-400/10 p-4 text-sm text-teal-300">
            {message}
          </p>
        )}

        {workloads.length > 0 && (
          <div className="mt-8 space-y-6">
            <h3 className="text-xl font-semibold">
              Review and edit extracted workloads
            </h3>

            {workloads.map((item, index) => (
              <div
                key={index}
                className="rounded-xl border border-slate-700 bg-[#080d19] p-5 md:p-6"
              >
                <h4 className="text-lg font-semibold">
                  Workload {index + 1}
                </h4>

                <div className="mt-5 grid gap-5 md:grid-cols-2">
                  <label className={labelClass}>
                    AI Provider
                    <select
                      className={inputClass}
                      value={item.provider}
                      onChange={(e) =>
                        updateField(index, "provider", e.target.value)
                      }
                    >
                      {providers.map((provider) => (
                        <option key={provider} value={provider}>
                          {provider}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className={labelClass}>
                    Current model
                    <input
                      className={inputClass}
                      value={item.model}
                      maxLength={120}
                      onChange={(e) =>
                        updateField(index, "model", e.target.value)
                      }
                    />
                  </label>

                  <label className={labelClass}>
                    Requests per month
                    <input
                      type="number"
                      min="1"
                      step="1"
                      className={inputClass}
                      value={item.requests}
                      onChange={(e) =>
                        updateField(index, "requests", Number(e.target.value))
                      }
                    />
                  </label>

                  <label className={labelClass}>
                    Average input tokens per request
                    <input
                      type="number"
                      min="0"
                      step="1"
                      className={inputClass}
                      value={item.inputTokens}
                      onChange={(e) =>
                        updateField(index, "inputTokens", Number(e.target.value))
                      }
                    />
                  </label>

                  <label className={labelClass}>
                    Average output tokens per request
                    <input
                      type="number"
                      min="0"
                      step="1"
                      className={inputClass}
                      value={item.outputTokens}
                      onChange={(e) =>
                        updateField(index, "outputTokens", Number(e.target.value))
                      }
                    />
                  </label>

                  <label className={labelClass}>
                    Task type
                    <select
                      className={inputClass}
                      value={item.task}
                      onChange={(e) =>
                        updateField(index, "task", e.target.value)
                      }
                    >
                      {tasks.map((task) => (
                        <option key={task} value={task}>
                          {task}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className={labelClass}>
                    Quality requirement
                    <select
                      className={inputClass}
                      value={item.quality}
                      onChange={(e) =>
                        updateField(index, "quality", e.target.value)
                      }
                    >
                      {qualities.map((quality) => (
                        <option key={quality} value={quality}>
                          {quality}
                        </option>
                      ))}
                    </select>
                  </label>

                  <div>
                    <label className={labelClass}>
                      Repeated input prefix (caching)
                    </label>
                    <div className="mt-3 flex items-center gap-3">
                      <input
                        type="range"
                        min="0"
                        max="100"
                        step="1"
                        value={item.caching}
                        onChange={(e) =>
                          updateField(index, "caching", Number(e.target.value))
                        }
                        className="w-full accent-teal-400"
                      />
                      <span className="min-w-12 text-right font-semibold text-teal-400">
                        {item.caching}%
                      </span>
                    </div>
                  </div>

                  <div className="md:col-span-2">
                    <label className={labelClass}>
                      Requests that can wait up to 24 hours (batch)
                    </label>
                    <div className="mt-3 flex items-center gap-3">
                      <input
                        type="range"
                        min="0"
                        max="100"
                        step="1"
                        value={item.batch}
                        onChange={(e) =>
                          updateField(index, "batch", Number(e.target.value))
                        }
                        className="w-full accent-teal-400"
                      />
                      <span className="min-w-12 text-right font-semibold text-teal-400">
                        {item.batch}%
                      </span>
                    </div>
                  </div>
                </div>

                {item.inferredFields.length > 0 && (
                  <div className="mt-5 rounded-lg border border-amber-400/30 bg-amber-400/10 p-4">
                    <p className="font-semibold text-amber-300">
                      AI-inferred fields — please verify
                    </p>
                    <ul className="mt-2 list-disc pl-5 text-sm text-amber-200">
                      {item.inferredFields.map((field) => (
                        <li key={field}>{field}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            ))}

            <button
              type="button"
              onClick={importWorkloads}
              className="w-full rounded-xl bg-teal-400 py-4 font-bold text-slate-950 hover:bg-teal-300"
            >
              Confirm and import workloads →
            </button>
          </div>
        )}

        <p className="mt-5 text-xs text-slate-500">
          Do not include API keys or confidential information.
        </p>
      </div>
    </section>
  );
}
