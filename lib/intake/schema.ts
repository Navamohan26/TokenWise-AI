import { z } from "zod";

export const ProviderSchema = z.enum([
  "OpenAI",
  "Anthropic",
  "Google Gemini",
  "Mistral",
  "DeepSeek",
  "Together AI",
]);

export const WorkloadSchema = z.object({
  provider: ProviderSchema,
  model: z.string().trim().min(1).max(120),
  requests: z.number().int().positive().max(1_000_000_000),
  inputTokens: z.number().int().nonnegative().max(10_000_000),
  outputTokens: z.number().int().nonnegative().max(10_000_000),
  task: z.enum([
    "Chat",
    "Classification / Extraction",
    "Summarisation",
    "Code Generation",
    "RAG / Q&A",
    "Agentic / Multi-step",
  ]),
  quality: z.enum([
    "Must stay frontier",
    "Good enough is fine",
    "Cheapest that works",
  ]),
  caching: z.number().finite().min(0).max(100),
  batch: z.number().finite().min(0).max(100),
  inferredFields: z.array(z.string().max(80)).max(20),
});

export const IntakeSchema = z.object({
  workloads: z.array(WorkloadSchema).min(1).max(20),
});

export const IntakeRequestSchema = z.object({
  description: z.string().trim().min(10).max(2000),
});

export type IntakeOutput = z.infer<typeof IntakeSchema>;
