# TokenWise AI — LLM Cost Optimizer

TokenWise AI is a Next.js application that helps developers estimate and optimise monthly Large Language Model (LLM) API costs. It combines manual workload configuration, Gemini-powered natural-language intake, deterministic cost calculations, model recommendations, and shareable cost reports in one dashboard.

**Project status:** Deployed prototype. Pricing and model quality tiers should be independently verified before making production purchasing or routing decisions.

## Live Project

- **Live application:** https://token-wise-ai-8b3z.vercel.app
- **GitHub repository:** https://github.com/Navamohan26/TokenWise-AI

## Features

- **Workload Builder:** Configure multiple LLM workloads, providers, models, token volumes, and request frequency.
- **Local Persistence:** Save workload configurations in browser localStorage.
- **AI Workload Intake:** Convert plain-English workload descriptions into structured workload data using a server-side Gemini API route.
- **Input Validation:** Validate incoming requests and AI-generated output using Zod.
- **Cost Calculator:** Estimate monthly input-token and output-token costs using deterministic calculations.
- **Cost Optimisation:** Compare caching and batch-processing scenarios while avoiding double-counting savings.
- **Model Recommendations:** Compare available models using the local pricing catalogue and provisional quality profiles.
- **Cost Dashboard:** View current estimated spending, optimised costs, and potential savings.
- **Shareable Reports:** Generate public report links for sharing cost-analysis results.
- **Lead Capture:** Collect submitted leads through a server-side API.
- **Email Integration:** Send lead notifications using Resend.
- **Rate Limiting:** Apply Redis-backed rate limiting to supported API workflows.
- **AI Budget Protection:** Use an application-level daily budget mechanism to limit estimated AI API expenditure.

## Technology Stack

| Area | Technology |
|---|---|
| Frontend | Next.js, React, TypeScript |
| Styling | Tailwind CSS |
| Backend | Next.js App Router API routes |
| AI integration | Google Gemini API |
| Validation | Zod |
| Database / persistence services | Upstash Redis |
| Email | Resend |
| Testing | Vitest |
| Deployment | Vercel |
| Version control | Git and GitHub |

## Requirements

- Node.js 20 or later
- npm
- Gemini API key for natural-language workload intake
- Upstash Redis credentials and Resend API key for the corresponding backend integrations

Manual workload entry and cost calculation can be used without a Gemini API key.

## Local Setup

Clone the repository:

```bash
git clone https://github.com/Navamohan26/TokenWise-AI.git
cd TokenWise-AI
```

Install dependencies:

```bash
npm ci
```

Create a `.env.local` file in the project root.

Configure the environment variables required by the integrations:

```dotenv
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=gemini-3.5-flash-lite

UPSTASH_REDIS_REST_URL=your_upstash_redis_url
UPSTASH_REDIS_REST_TOKEN=your_upstash_redis_token

RESEND_API_KEY=your_resend_api_key
```

Use the actual variable names and configuration documented in the source code and `.env.example` file. Do not commit `.env.local` or expose credentials in client-side code.

Start the development server:

```bash
npm run dev
```

Open:

```text
http://localhost:3000
```

## Verification

Run the following commands before submitting changes:

```bash
npm run lint
npx tsc --noEmit
npm test
npm run build
```

The project has previously passed linting, TypeScript checks, 15 automated tests, and a production build.

## Architecture Overview

1. A user enters workload details manually or submits a natural-language description.
2. The manual builder stores workload configurations in browser localStorage.
3. The AI intake API processes natural-language input on the server and validates the structured response.
4. The deterministic calculation engine estimates monthly costs using the pricing catalogue.
5. The recommendation and dashboard components display cost comparisons and optimisation scenarios.
6. The report API creates a shareable report that can be viewed through a public report URL.

## Screenshots and Demo

Add at least three genuine screenshots captured from the deployed application:

1. Workload Builder — workload configuration and model selection.
2. Cost Analysis Dashboard — current cost, optimised cost, and savings.
3. Model Comparison — model recommendations and estimated pricing.

**Demo video:** Add a link to a short screen recording demonstrating workload creation, cost analysis, and report sharing.

Screenshots and video should be added before final submission. Do not use placeholder screenshots or claim that a demo video exists until it has been recorded and uploaded.

## Known Trade-offs and Limitations

1. Workload configurations are stored in browser localStorage rather than a user-account database.
2. AI is used for natural-language workload intake; cost calculations remain deterministic.
3. Pricing is based on a local catalogue and may become outdated. Provider-specific pricing rules, cache-write charges, context limits, regions, and batch details may not be fully represented.
4. Model quality tiers are provisional classifications and are not guarantees of benchmark performance.
5. The daily AI budget mechanism uses application-level estimates and Redis-backed tracking. It is not a provider-enforced spending limit and should not be treated as a guaranteed hard cap under every failure or concurrency scenario.
6. Public reports are shareable by URL; users should avoid including confidential workload information in shared reports.
7. Production use requires ongoing monitoring of pricing, API usage, security, and model performance.

## Project Structure

```text
app/
  api/
    intake/
    leads/
    reports/
  report/
components/
  dashboard/
  workload/
lib/
  calculations/
  intake/
  pricing/
  recommendations/
tests/
types/
```

## Security Considerations

- Keep API keys in server-side environment variables.
- Never expose secrets through `NEXT_PUBLIC_` variables.
- Validate API inputs and AI-generated outputs.
- Apply rate limiting to public API workflows.
- Review the daily AI budget mechanism and provider usage independently before production deployment.
- Do not include sensitive information in public shareable reports.

## Submission Documentation

The repository includes supporting documentation:

- `ARCHITECTURE.md` — system architecture and design.
- `BUILD_LOG.md` — development progress.
- `TESTS.md` — testing approach and coverage.
- `PRICING_SOURCES.md` — pricing references.
- `MODEL_TIERS.md` — model quality classifications.
- `PROMPTS.md` — AI prompts and output structure.
- `GTM.md` — go-to-market strategy.
- `UNIT_ECONOMICS.md` — business and cost assumptions.
- `CUSTOMER_CONVERSATIONS.md` — customer validation status.
- `RETRO.md` — project retrospective.
- `METRICS.md` — product metrics.
- `LANDING_COPY.md` — landing-page messaging.

Customer interviews and product-market validation should be reported honestly; no interview findings or quotations should be invented.

---

**Built with:** Next.js, TypeScript, Tailwind CSS, Google Gemini, Upstash Redis, and Resend.

**Live application:** https://token-wise-ai-8b3z.vercel.app