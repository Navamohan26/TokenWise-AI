# Architecture

## Current architecture

```mermaid
flowchart TD
  U[Visitor] --> UI[Next.js client UI]
  UI --> LS[(Browser localStorage)]
  UI --> COST[Deterministic cost calculator]
  UI --> REC[Model recommender]
  UI --> API[POST /api/intake]
  API --> VALID[Zod request and response validation]
  VALID --> GEM[Gemini API]
  GEM --> VALID
  VALID --> UI
  COST --> PRICE[Static pricing catalogue]
  REC --> PRICE
```

## Data flow

1. A visitor enters one or more workload rows manually or describes them in plain English.
2. Manual workloads are stored in browser localStorage. This is device/browser-local persistence, not a cloud database.
3. The AI intake route accepts a bounded description, calls Gemini server-side, parses the JSON response and validates it with Zod before returning structured workload data.
4. The cost calculator resolves an exact provider/model pair in the pricing catalogue and calculates current, after-caching, and optimised costs.
5. The model recommender compares alternatives present in the local catalogue and with a configured provisional quality profile.

## Stack rationale

- Next.js App Router and React provide a single application and server route.
- TypeScript makes workload/pricing structures explicit.
- Zod validates untrusted AI output at the API boundary.
- Vitest tests deterministic calculations and validation.
- localStorage keeps the prototype usable without account setup, but is not suitable for cross-device or shared reports.

## Cost and latency bounds

The intake description is limited to 2,000 characters and the raw request body to 16 KiB. The Gemini generation request sets `maxOutputTokens` to 1,500. There is no enforceable application-wide daily dollar cap or distributed per-IP rate limiter in this version. A process-local counter would not be sufficient on a horizontally scaled serverless deployment, so this must be implemented with a shared store and provider-side budget controls before public launch.

## Scaling to 10,000 reports/day

This build does not yet create or serve reports. A production design would add a managed Postgres database for leads/report metadata, object storage or a JSON report table for immutable report snapshots, a shared Redis/Upstash rate limiter, a queue for email, and a background job for OG image generation. Public report endpoints should expose only a versioned allowlist of workload/model/volume/estimate fields and never contact details or API keys. Add database indexes on report ID and creation time, retention policies, observability, and abuse monitoring. The AI intake endpoint should be separately throttled and budgeted; cost calculation should remain synchronous and deterministic.
