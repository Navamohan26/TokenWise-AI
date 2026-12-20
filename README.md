# TokenWise AI — LLM Cost Optimizer

TokenWise AI is a Next.js application that helps developers estimate and optimise monthly Large Language Model (LLM) API costs. It combines manual workload configuration, Gemini-powered natural-language intake, deterministic cost calculations, model recommendations, and shareable cost reports in one dashboard.

**Project Status:** Deployed prototype. Pricing and model quality tiers should be independently verified before making production purchasing or routing decisions.

## Live Project

- **Live Application:** https://token-wise-ai-8b3z.vercel.app
- **GitHub Repository:** https://github.com/Navamohan26/TokenWise-AI

## Features

- **Workload Builder:** Configure multiple LLM workloads, providers, models, token volumes, and request frequency.
- **Local Persistence:** Save workload configurations in browser localStorage.
- **AI Workload Intake:** Convert plain-English workload descriptions into structured workload data using a server-side Gemini API route.
- **Input Validation:** Validate incoming requests and AI-generated output using Zod.
- **Cost Calculator:** Estimate monthly input-token and output-token costs using deterministic calculations.
- **Cost Optimisation:** Compare caching and batch-processing scenarios while avoiding double-counting savings.
- **Model Recommendations:** Compare available models using the local pricing catalogue and provisional quality profiles.
- **Cost Dashboard:** View current estimated spending, optimised costs, and potential savings.
- **Advanced Analytics:** Display input/output token cost distribution, provider-wise expenditure, and savings projections.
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
| AI Integration | Google Gemini API |
| Validation | Zod |
| Persistence Services | Upstash Redis and browser localStorage |
| Email | Resend |
| Testing | Vitest |
| Deployment | Vercel |
| Version Control | Git and GitHub |

## Requirements

- Node.js 20 or later
- npm
- Gemini API key for natural-language workload intake
- Upstash Redis credentials and Resend API key for the corresponding backend integrations

Manual workload entry and cost calculation can be used without a Gemini API key.

## Local Setup

### 1. Clone the repository

```bash
git clone https://github.com/Navamohan26/TokenWise-AI.git
cd TokenWise-AI
```

### 2. Install dependencies

```bash
npm ci
```

### 3. Configure environment variables

Create a `.env.local` file in the project root.

Add the required integration credentials using the variable names defined in `.env.example` and the application source code.

Example:

```dotenv
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=gemini-3.5-flash-lite

UPSTASH_REDIS_REST_URL=your_upstash_redis_url
UPSTASH_REDIS_REST_TOKEN=your_upstash_redis_token

RESEND_API_KEY=your_resend_api_key
```

Keep `.env.local` private. Never commit API keys or expose credentials through `NEXT_PUBLIC_` variables.

### 4. Start the development server

```bash
npm run dev
```

Open the application:

http://localhost:3000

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

The application follows a Next.js App Router architecture.

1. A user enters workload details manually or submits a natural-language description.
2. The manual workload builder stores workload configurations in browser localStorage.
3. The AI intake API processes natural-language input on the server and validates the structured response.
4. The deterministic calculation engine estimates monthly costs using the pricing catalogue.
5. The recommendation and dashboard components display cost comparisons and optimisation scenarios.
6. The report API creates a shareable report that can be viewed through a public report URL.
7. Supporting backend integrations handle lead capture, email notifications, rate limiting, and AI budget tracking.

## Screenshots

The following screenshots should be captured from the deployed application and committed to the repository.

### 1. Workload Builder

![TokenWise AI Workload Builder](public/screenshots/workload-builder.png)

Shows provider and model selection, monthly requests, token usage, caching, and batch configuration.

### 2. Cost Analysis Dashboard

![TokenWise AI Cost Dashboard](public/screenshots/cost-dashboard.png)

Shows estimated monthly costs, optimisation savings, cost comparisons, and breakdowns.

### 3. Model Recommendations

![TokenWise AI Model Recommendations](public/screenshots/model-recommendations.png)

Shows model comparisons, estimated monthly costs, and cheaper alternatives.

**Note:** Add the actual image files at the paths above before submitting. These image references do not create or upload the screenshots automatically.

## Demo Video

**Demo link:** Add the URL of your recorded project demonstration here.

The demonstration should cover:

1. Opening the TokenWise AI application.
2. Creating and configuring a workload.
3. Calculating monthly LLM costs.
4. Reviewing the cost dashboard and model recommendations.
5. Generating and opening a shareable report.

Do not claim that a demo video is available until it has been recorded and uploaded.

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
tokenwise-ai/
├── app/
│   ├── api/
│   │   ├── intake/
│   │   ├── leads/
│   │   └── reports/
│   └── report/
├── components/
│   ├── dashboard/
│   └── workload/
├── lib/
│   ├── calculations/
│   ├── intake/
│   ├── pricing/
│   └── recommendations/
├── public/
│   └── screenshots/
├── tests/
├── types/
├── .github/
│   └── workflows/
├── .env.example
├── ARCHITECTURE.md
├── BUILD_LOG.md
├── README.md
└── package.json
```

## Security Considerations

- Keep API keys in server-side environment variables.
- Never expose secrets through `NEXT_PUBLIC_` variables.
- Validate API inputs and AI-generated outputs.
- Apply rate limiting to public API workflows.
- Review the daily AI budget mechanism and provider usage independently before production deployment.
- Do not include sensitive information in public shareable reports.

## Submission Documentation

The repository includes supporting project documentation:

| File | Description |
|---|---|
| `ARCHITECTURE.md` | System architecture and design |
| `BUILD_LOG.md` | Development progress |
| `TESTS.md` | Testing approach and coverage |
| `PRICING_SOURCES.md` | Pricing references |
| `MODEL_TIERS.md` | Model quality classifications |
| `PROMPTS.md` | AI prompts and output structure |
| `GTM.md` | Go-to-market strategy |
| `UNIT_ECONOMICS.md` | Business and cost assumptions |
| `CUSTOMER_CONVERSATIONS.md` | Customer validation status |
| `RETRO.md` | Project retrospective |
| `METRICS.md` | Product metrics |
| `LANDING_COPY.md` | Landing-page messaging |

Customer interviews and product-market validation should be reported honestly. No interview findings or quotations should be invented.

---

**Built with:** Next.js, TypeScript, Tailwind CSS, Google Gemini, Upstash Redis, and Resend.

**Live Application:** https://token-wise-ai-8b3z.vercel.app

**GitHub:** https://github.com/Navamohan26/TokenWise-AI