import { describe, expect, it } from "vitest";
import { IntakeRequestSchema, IntakeSchema } from "../lib/intake/schema";

const validWorkload = {
  provider: "Together AI",
  model: "Qwen/Qwen3.8-Flash",
  requests: 1000,
  inputTokens: 500,
  outputTokens: 200,
  task: "Chat",
  quality: "Good enough is fine",
  caching: 25,
  batch: 30,
  inferredFields: ["requests"],
};

describe("AI intake schema validation", () => {
  it("accepts a valid structured workload", () => {
    expect(IntakeSchema.safeParse({ workloads: [validWorkload] }).success).toBe(true);
  });

  it("rejects unsupported providers", () => {
    expect(IntakeSchema.safeParse({ workloads: [{ ...validWorkload, provider: "Unknown Cloud" }] }).success).toBe(false);
  });

  it("rejects invalid percentages", () => {
    expect(IntakeSchema.safeParse({ workloads: [{ ...validWorkload, caching: 101 }] }).success).toBe(false);
  });

  it("rejects missing required workload fields", () => {
    const incomplete = { ...validWorkload };
    delete (incomplete as Partial<typeof validWorkload>).requests;
    expect(IntakeSchema.safeParse({ workloads: [incomplete] }).success).toBe(false);
  });

  it("enforces the natural-language input length limit", () => {
    expect(IntakeRequestSchema.safeParse({ description: "short" }).success).toBe(false);
    expect(IntakeRequestSchema.safeParse({ description: "x".repeat(2001) }).success).toBe(false);
  });
});
