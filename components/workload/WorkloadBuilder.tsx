
"use client";

import { useEffect, useState } from "react";

type Workload = {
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

const STORAGE_KEY = "tokenwise-workloads-v1";

const modelOptions: Record<string, string[]> = {
  OpenAI: ["gpt-6.3-astra", "gpt-6.1-terra", "gpt-6-luna"],
  Anthropic: [
    "claude-opus-5-5",
    "claude-sonnet-5-5",
    "claude-haiku-5-5",
  ],
  "Google Gemini": [
  "gemini-3.5-flash",
  "gemini-3.5-flash-lite",
  "gemini-3.1-flash-lite",
  ],
  Mistral: [
    "mistral-large-4",
    "mistral-small-4",
    "ministral-3-3b",
  ],
  DeepSeek: ["deepseek-v4-pro", "deepseek-flash"],
  "Together AI": [
    "Qwen/Qwen3.8-Flash",
    "moonshotai/Kimi-K3.1-Pro",
    "MiniMaxAI/MiniMax-M3.1-Flash",
  ],
};

const providers = Object.keys(modelOptions);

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

function createWorkload(): Workload {
  return {
    id: crypto.randomUUID(),
    provider: "OpenAI",
    model: "",
    requests: 10000,
    inputTokens: 1000,
    outputTokens: 500,
    task: "Chat",
    quality: "Good enough is fine",
    caching: 0,
    batch: 0,
  };
}

export default function WorkloadBuilder() {
  const [workloads, setWorkloads] = useState<Workload[]>([
    {
      id: "initial-workload",
      provider: "OpenAI",
      model: "",
      requests: 10000,
      inputTokens: 1000,
      outputTokens: 500,
      task: "Chat",
      quality: "Good enough is fine",
      caching: 0,
      batch: 0,
    },
  ]);

  const [loaded, setLoaded] = useState(false);
  const [message, setMessage] = useState("");

  // Receive workloads imported from AI intake.
  useEffect(() => {
    function handleAIImport(event: Event) {
      const customEvent = event as CustomEvent<Workload[]>;
      const incoming = customEvent.detail;

      if (!Array.isArray(incoming) || incoming.length === 0) return;

      setWorkloads((previous) => {
        const existing =
          previous.length === 1 &&
          previous[0].id === "initial-workload" &&
          !previous[0].model.trim()
            ? []
            : previous;

        const availableSlots = 20 - existing.length;

        return [
          ...existing,
          ...incoming.slice(0, Math.max(0, availableSlots)),
        ];
      });

      setMessage("AI workloads imported. Review and save your configuration.");
    }

    window.addEventListener("tokenwise:import-workloads", handleAIImport);

    return () => {
      window.removeEventListener("tokenwise:import-workloads", handleAIImport);
    };
  }, []);

  // Restore saved workloads.
  useEffect(() => {
    let cancelled = false;

    // Defer browser-storage hydration until after the effect body returns.
    queueMicrotask(() => {
      if (cancelled) return;

      try {
        const saved = localStorage.getItem(STORAGE_KEY);

        if (saved) {
          const parsed: unknown = JSON.parse(saved);

          if (
            Array.isArray(parsed) &&
            parsed.length > 0 &&
            parsed.length <= 20 &&
            parsed.every(
              (item: unknown) =>
                typeof item === "object" &&
                item !== null &&
                "id" in item &&
                "provider" in item &&
                "model" in item
            )
          ) {
            setWorkloads(parsed as Workload[]);
          }
        }
      } catch {
        console.error("Unable to restore saved workloads.");
      } finally {
        setLoaded(true);
      }
    });

    return () => {
      cancelled = true;
    };
  }, []);

  // Automatically persist workload changes.
  useEffect(() => {
    if (!loaded) return;

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(workloads));
      window.dispatchEvent(new Event("tokenwise:workloads-updated"));
    } catch (error) {
      console.error("Unable to save workloads in this browser:", error);
    }
  }, [workloads, loaded]);

  function updateWorkload(
    id: string,
    field: keyof Workload,
    value: string | number
  ) {
    setWorkloads((previous) =>
      previous.map((item) =>
        item.id === id ? { ...item, [field]: value } : item
      )
    );

    setMessage("");
  }

  function changeProvider(id: string, provider: string) {
    setWorkloads((previous) =>
      previous.map((item) =>
        item.id === id
          ? {
              ...item,
              provider,
              model: "",
            }
          : item
      )
    );

    setMessage("");
  }

  function addWorkload() {
    if (workloads.length >= 20) {
      setMessage("You can add a maximum of 20 workload lines.");
      return;
    }

    setWorkloads((previous) => [...previous, createWorkload()]);
    setMessage("");
  }

  function removeWorkload(id: string) {
    if (workloads.length === 1) {
      setMessage("At least one workload line is required.");
      return;
    }

    setWorkloads((previous) =>
      previous.filter((item) => item.id !== id)
    );

    setMessage("");
  }

  function validateWorkloads(): string {
    for (let index = 0; index < workloads.length; index++) {
      const item = workloads[index];

      if (!item.model.trim()) {
        return `Select or enter a model name for workload ${index + 1}.`;
      }

      if (!providers.includes(item.provider)) {
        return `Unsupported provider in workload ${index + 1}.`;
      }

      if (
        !Number.isSafeInteger(item.requests) ||
        item.requests <= 0 ||
        !Number.isSafeInteger(item.inputTokens) ||
        item.inputTokens < 0 ||
        !Number.isSafeInteger(item.outputTokens) ||
        item.outputTokens < 0
      ) {
        return `Check the request and token counts in workload ${index + 1}.`;
      }

      if (
        !Number.isFinite(item.caching) ||
        item.caching < 0 ||
        item.caching > 100 ||
        !Number.isFinite(item.batch) ||
        item.batch < 0 ||
        item.batch > 100
      ) {
        return `Caching and batch percentages must be between 0 and 100 in workload ${index + 1}.`;
      }
    }

    return "";
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const error = validateWorkloads();

    if (error) {
      setMessage(error);
      return;
    }

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(workloads));

      window.dispatchEvent(new Event("tokenwise:workloads-updated"));

      setMessage(
        `${workloads.length} workload line(s) saved successfully. Cost analysis updated.`
      );
    } catch (error) {
      console.error("Unable to save workloads:", error);
      setMessage("Unable to save your workloads. Check browser storage.");
    }
  }

  const inputClass =
    "mt-2 w-full rounded-lg border border-slate-700 bg-[#080d19] px-3 py-3 text-white outline-none focus:border-teal-400";

  const labelClass = "text-sm font-medium text-slate-300";

  return (
    <section
      id="workload"
      className="bg-[#0c1423] px-5 py-20 text-white"
    >
      <div className="mx-auto max-w-5xl">
        <div className="text-center">
          <p className="font-semibold text-teal-400">
            WORKLOAD CONFIGURATION
          </p>

          <h2 className="mt-4 text-3xl font-bold md:text-4xl">
            Configure your AI workloads
          </h2>

          <p className="mx-auto mt-4 max-w-2xl text-slate-400">
            Add the models your application currently uses. We&apos;ll analyse
            their usage and identify optimisation opportunities.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-12 space-y-7">
          {workloads.map((item, index) => {
            const availableModels = modelOptions[item.provider] ?? [];
            const isCustomModel =
              item.model !== "" && !availableModels.includes(item.model);

            return (
              <div
                key={item.id}
                className="rounded-2xl border border-slate-700 bg-[#101a2b] p-6 md:p-8"
              >
                <div className="flex items-center justify-between gap-3 border-b border-slate-700 pb-5">
                  <div>
                    <h3 className="text-xl font-semibold">
                      Workload {index + 1}
                    </h3>

                    <p className="mt-1 text-sm text-slate-400">
                      Configure your provider and usage details.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => removeWorkload(item.id)}
                    className="rounded-lg border border-red-500/30 px-3 py-2 text-sm text-red-400 hover:bg-red-500/10"
                  >
                    Remove
                  </button>
                </div>

                <div className="mt-6 grid gap-5 md:grid-cols-2">
                  <label className={labelClass}>
                    AI Provider

                    <select
                      className={inputClass}
                      value={item.provider}
                      onChange={(e) =>
                        changeProvider(item.id, e.target.value)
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
                    Current Model

                    <select
                      className={inputClass}
                      value={isCustomModel ? "__custom__" : item.model}
                      onChange={(e) => {
                        const value = e.target.value;

                        updateWorkload(
                          item.id,
                          "model",
                          value === "__custom__" ? "" : value
                        );
                      }}
                    >
                      <option value="">Select a model</option>

                      {availableModels.map((model) => (
                        <option key={model} value={model}>
                          {model}
                        </option>
                      ))}

                      {isCustomModel && (
                        <option value="__custom__">
                          Custom model: {item.model}
                        </option>
                      )}

                      <option value="__custom__">Enter custom model</option>
                    </select>

                    {item.model === "" || isCustomModel ? (
                      <input
                        className={inputClass}
                        type="text"
                        placeholder="Enter exact model ID"
                        value={item.model}
                        onChange={(e) =>
                          updateWorkload(item.id, "model", e.target.value)
                        }
                        maxLength={120}
                      />
                    ) : null}
                  </label>

                  <label className={labelClass}>
                    Requests per month
                    <input
                      className={inputClass}
                      type="number"
                      min="1"
                      step="1"
                      value={item.requests}
                      onChange={(e) =>
                        updateWorkload(
                          item.id,
                          "requests",
                          Number(e.target.value)
                        )
                      }
                      required
                    />
                  </label>

                  <label className={labelClass}>
                    Average input tokens per request
                    <input
                      className={inputClass}
                      type="number"
                      min="0"
                      step="1"
                      value={item.inputTokens}
                      onChange={(e) =>
                        updateWorkload(
                          item.id,
                          "inputTokens",
                          Number(e.target.value)
                        )
                      }
                      required
                    />
                  </label>

                  <label className={labelClass}>
                    Average output tokens per request
                    <input
                      className={inputClass}
                      type="number"
                      min="0"
                      step="1"
                      value={item.outputTokens}
                      onChange={(e) =>
                        updateWorkload(
                          item.id,
                          "outputTokens",
                          Number(e.target.value)
                        )
                      }
                      required
                    />
                  </label>

                  <label className={labelClass}>
                    Task type
                    <select
                      className={inputClass}
                      value={item.task}
                      onChange={(e) =>
                        updateWorkload(item.id, "task", e.target.value)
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
                        updateWorkload(item.id, "quality", e.target.value)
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
                        step="5"
                        value={item.caching}
                        onChange={(e) =>
                          updateWorkload(
                            item.id,
                            "caching",
                            Number(e.target.value)
                          )
                        }
                        className="w-full accent-teal-400"
                      />

                      <span className="min-w-12 text-right font-semibold text-teal-400">
                        {item.caching}%
                      </span>
                    </div>

                    <p className="mt-2 text-xs text-slate-500">
                      Percentage of input tokens belonging to a repeated prefix.
                    </p>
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
                        step="5"
                        value={item.batch}
                        onChange={(e) =>
                          updateWorkload(
                            item.id,
                            "batch",
                            Number(e.target.value)
                          )
                        }
                        className="w-full accent-teal-400"
                      />

                      <span className="min-w-12 text-right font-semibold text-teal-400">
                        {item.batch}%
                      </span>
                    </div>

                    <p className="mt-2 text-xs text-slate-500">
                      Percentage of requests that do not require immediate responses.
                    </p>
                  </div>
                </div>
              </div>
            );
          })}

          <button
            type="button"
            onClick={addWorkload}
            className="w-full rounded-xl border border-dashed border-teal-400/50 py-4 font-semibold text-teal-400 transition hover:bg-teal-400/10"
          >
            + Add Another Workload
          </button>

          <button
            type="submit"
            className="w-full rounded-xl bg-teal-400 py-4 font-bold text-slate-950 transition hover:bg-teal-300"
          >
            Save Workload Configuration →
          </button>

          {message && (
            <p
              role="status"
              aria-live="polite"
              className="rounded-lg border border-teal-400/30 bg-teal-400/10 p-4 text-sm text-teal-300"
            >
              {message}
            </p>
          )}

          <p className="text-center text-xs text-slate-500">
            Your workload configuration is saved locally in this browser.
          </p>
        </form>
      </div>
    </section>
  );
}
