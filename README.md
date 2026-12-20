# TokenWise AI — LLM Cost Optimizer

TokenWise AI is a Next.js prototype for estimating monthly LLM API spend from workload volume, average input/output tokens, provider/model selection, and eligible caching or batch shares. It includes a manual workload builder, natural-language workload intake through a server-side Gemini API route, a deterministic cost calculator, and model comparison UI.

> **Prototype status:** Pricing entries and model quality tiers must be verified against each provider before using the results for purchasing or production decisions. The current project does not yet include persistent lead capture, public shareable reports, transactional email, distributed rate limiting, or a hard daily API-spend control. Do not treat the UI as a billing quote.

## Features currently in source

- Multi-line workload entry with browser localStorage persistence.
- Natural-language intake endpoint with a 2,000-character description limit, a 16 KiB request-body limit, and Zod output validation.
- Deterministic monthly cost calculation with input/output split.
- Separate caching and batch scenarios, with sequential savings attribution to avoid double counting.
- Model comparison based on the local pricing catalogue and provisional quality profiles.
- Unit tests for cost calculations and intake schema validation.

## Requirements

- Node.js 20 or later (CI uses Node 20).
- npm.
- A Gemini API key only if you want to use natural-language intake. Manual workload entry does not require it.

## Local setup

```bash
npm ci
```

Create `.env.local` in the project root:

```dotenv
GEMINI_API_KEY=replace_with_your_key
GEMINI_MODEL=gemini-2.5-flash
```

Keep `.env.local` private. It is ignored by Git. Never put the key in a `NEXT_PUBLIC_` variable or commit it.

Start development:

```bash
npm run dev
```

Open http://localhost:3000.

## Verification

```bash
npm run lint
npx tsc --noEmit
npm test
npm run build
```

## Deployment

The application is a standard Next.js App Router project and can be deployed to a compatible Node/Next.js host. Configure `GEMINI_API_KEY` and optionally `GEMINI_MODEL` in the hosting provider's server-side environment settings. Do not deploy with an unbounded public AI endpoint: add shared rate limiting, abuse controls and an enforced spend budget first.

**Deployed URL:** Not yet deployed.

## Screenshots and demo

Add at least three genuine screenshots (workload builder, analysis dashboard, and model comparison) and a short screen-recorded demo here after capturing them from the running application. No screenshots or demo video are included in this source archive.

## Known trade-offs and limitations

1. Workloads are persisted in the visitor's browser, not in a user account or shared database.
2. The cost engine is deterministic; AI is used only to parse natural-language intake.
3. Pricing is a static catalogue and can become stale; provider-specific cache-write, context-window, region, and batch details are not fully represented.
4. Model quality tiers are provisional labels, not benchmark-backed guarantees. Human evaluation is required before routing production traffic.
5. Lead capture, transactional email, public share links, dynamic OG images, durable rate limiting, and a hard daily LLM spend cap remain unimplemented.

## Project structure

```text
app/                  Next.js App Router pages and API route
components/            Workload, dashboard, and comparison UI
lib/calculations/      Deterministic cost engine
lib/intake/            Zod intake validation schemas
lib/pricing/           Pricing catalogue and synthetic fixtures
lib/recommendations/   Model recommendation logic
tests/                 Vitest tests
types/                 Shared TypeScript types
```


## Submission status

This is a local prototype, not yet a complete end-to-end submission. Review [SUBMISSION_READINESS.md](./SUBMISSION_READINESS.md) before submitting. Persistent lead capture, public report URLs, transactional email, dynamic OG images, distributed abuse protection, the $5/day hard AI spend cap, downgrade/routing/committed-capacity scenarios, verified benchmark evidence, deployment, screenshots, and genuine customer interviews still require completion. The model price catalogue and quality tiers must be independently checked against official sources before use.

Copy `.env.example` to `.env.local` and supply the optional Gemini key for AI intake. Do not commit secrets.
