# Submission readiness — read before submitting

This archive is a strong local prototype, not a verified end-to-end production submission. The assignment is strict about evidence; do not represent unfinished items as complete.

## Implemented in this source archive
- Next.js App Router + TypeScript + Tailwind UI.
- Multi-line manual workload builder with localStorage persistence.
- Gemini plain-English intake endpoint with request size limits, JSON response mode, Zod validation, and manual-entry fallback.
- Deterministic token cost calculations with sequential caching and batch savings attribution.
- Model comparison/recommendation UI based on a local catalogue and provisional model profiles.
- Vitest suites for cost calculation and intake schema (15 tests in the last recorded Windows run).
- GitHub Actions workflow for lint, type-check, tests, and production build.

## Still required before this meets the assignment
1. Verify every model ID and price against the provider's official pricing page on the actual submission date. The existing catalogue contains entries that must be checked; never treat its numbers as a billing quote.
2. Add benchmark/leaderboard evidence for every model tier and each task type. Current profiles are explicitly provisional.
3. Implement model downgrade, routing, and the flat 20% committed-capacity scenario in the calculation engine. These are not fully represented by the current calculator.
4. Complete persistent lead capture, public report storage/URLs, transactional email, and dynamic Open Graph images. These are not implemented in this archive.
5. Add distributed per-IP rate limiting and an enforceable global $5/day Gemini spend cap. A process-local counter is not sufficient on serverless hosting.
6. Deploy the app, verify the public URL, capture three real screenshots, and record a demo video.
7. Replace all placeholders in BUILD_LOG.md and RETRO.md with your genuine work history and reflection.
8. Conduct and document three real 10–15 minute customer conversations. CUSTOMER_CONVERSATIONS.md is intentionally a blank template; fabricated interviews are grounds for rejection.
9. Push the repository and confirm green CI checks on the latest commit. This archive does not contain your Git history.

## Local verification
Run on your machine after `npm ci`:

```bash
npm run lint
npx tsc --noEmit
npm test
npm run build
```

Do not submit until all commands pass in a clean install and the outstanding requirements above are addressed or honestly disclosed.
