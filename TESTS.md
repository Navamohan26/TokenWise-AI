# Test Plan and Results

## Automated tests in the repository

`tests/costCalculator.test.ts` covers current monthly cost, caching savings, batch savings, optimised cost, annual savings, missing pricing, negative token validation, caching percentage validation, no double counting, and the absence of caching savings when no cached rate exists.

`tests/intakeSchema.test.ts` covers valid structured intake, unsupported providers, out-of-range percentages, missing required fields, and natural-language input length boundaries.

## Commands

```bash
npm ci
npm run lint
npx tsc --noEmit
npm test
npm run build
```

## Acceptance checks to run manually

1. Add multiple workloads and refresh the page; confirm browser localStorage restores them.
2. Try each of the six providers and verify that only exact model identifiers in the pricing catalogue calculate.
3. Enter a workload with no matching pricing; confirm the UI reports that it cannot calculate rather than showing a zero price.
4. Submit a valid natural-language workload and edit the parsed fields before importing.
5. Submit malformed, too-short, and overlong descriptions; confirm the API returns a client error without calling Gemini.
6. Inspect browser network traffic to confirm the Gemini key is never sent to the client.
7. Compare current, caching-only, and combined caching/batch totals with a hand calculation.

## Results

The archive was not accompanied by installed `node_modules` or a Git checkout. Automated test/build results must be recorded after running the commands in the developer's environment or CI. Do not mark a check passed until its output has been observed.

| Check | Status |
|---|---|
| Cost calculator tests | Added; execution pending |
| Intake schema tests | Added; execution pending |
| ESLint | Execution pending |
| TypeScript | Execution pending |
| Production build | Execution pending |
| Browser/manual checks | Pending |
