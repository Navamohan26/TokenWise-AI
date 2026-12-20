# TokenWise AI — Pricing Sources and Verification Status

> **Important: this catalogue is not yet production-verified.** The model identifiers and rates below were present in the supplied project, but the archive does not include captured provider price pages or evidence that every identifier is currently orderable. Treat all values as provisional estimates until each exact model/rate is checked against the provider's official pricing page on the day of release. Do not describe this document as proof of verification.

Last review of source file: 2026-12-20. This is not a fresh verification of every listed price.

## 1. Methodology

TokenWise uses publicly published API token prices.

- Input and output prices are calculated separately.
- Cached input is used only where the provider publishes a cached-input rate.
- Batch pricing is applied only where explicitly supported.
- DeepSeek peak-hour rates are used for conservative estimates.
- Prices are estimates and may change.
- Model quality is evaluated separately from model price.
- The current UI still imports this static catalogue. Because the entries have not been revalidated in this review, results must be labelled estimates and should not be used as purchasing advice.

## 2. OpenAI

Official source:
https://developers.openai.com/api/docs/pricing

| Model | Input | Output | Cached input |
|---|---:|---:|---:|
| gpt-6.3-astra | $8.00 | $40.00 | $0.40 |
| gpt-6.1-terra | $2.00 | $10.00 | $0.10 |
| gpt-6-luna | $0.10 | $0.50 | $0.01 |

Notes:
- Standard pricing is used.
- Prompt-cache writes have separate charges.
- Background processing and batch rates must not be confused with standard rates.
- Verify model availability before deployment.

## 3. Anthropic

Official source:
https://claude.com/pricing

| Model | Input | Output | Cached input |
|---|---:|---:|---:|
| claude-opus-5-5 | $4.00 | $20.00 | $0.20 |
| claude-sonnet-5-5 | $2.00 | $10.00 | $0.10 |
| claude-haiku-5-5 | $0.10 | $0.50 | $0.01 |

Notes:
- Cache reads and cache writes have different prices.
- Haiku prices above assume prompts up to 100K tokens.
- Batch processing is available for eligible asynchronous workloads.
- Cache-write costs are not included in the basic calculator.

## 4. Google Gemini

Official source:
https://cloud.google.com/model-garden/pricing

| Model | Input | Output | Cached input |
|---|---:|---:|---:|
| gemini-3.5-flash | $0.75 | $3.75 | $0.075 |
| gemini-3.5-flash | $1.50 | $9.00 | $0.15 |
| gemini-3.1-flash-lite | $0.25 | $1.50 | $0.025 |

Notes:
- Gemini 3.8 Flash has promotional pricing through December 31, 2026.
- Its listed standard input price becomes $1.50 from January 1, 2027.
- Gemini pricing can vary by context length and processing tier.
- Cached input and batch pricing are separate from standard rates.
- Context-cache storage charges are not included in the basic calculator.

## 5. Mistral

Official source:
https://docs.mistral.ai/inference/pricing

| Model | Input | Output | Cached input |
|---|---:|---:|---:|
| mistral-large-4 | $0.70 | $2.10 | $0.07 |
| mistral-small-4 | $0.15 | $0.60 | $0.015 |
| ministral-3-3b | $0.10 | $0.10 | $0.01 |

Notes:
- Prices are per million tokens.
- Cached-input rates are published separately.
- Do not assume batch discounts without model-specific evidence.

## 6. DeepSeek

Official source:
https://api-docs.deepseek.com/quick_start/pricing/

| API model | Peak input | Peak output | Peak cache-hit input |
|---|---:|---:|---:|
| deepseek-v4-pro | $1.32 | $3.96 | $0.044 |
| deepseek-flash | $0.30 | $1.20 | $0.006 |

Notes:
- The official API price list currently shows two model options.
- Peak pricing is used for conservative cost estimation.
- Off-peak pricing is lower.
- The catalogue does not invent a third DeepSeek model.

## 7. Together AI

Official source:
https://www.together.ai/pricing

| Model | Input | Output | Cached input |
|---|---:|---:|---:|
| Qwen/Qwen3.8-Flash | $0.15 | $0.47 | — |
| moonshotai/Kimi-K3.1-Pro | $2.00 | $10.00 | $0.20 |
| MiniMaxAI/MiniMax-M3.1-Flash | $0.15 | $0.60 | $0.015 |

Notes:
- These are Together AI serverless inference prices.
- Use the exact API model identifiers from Together AI's model catalogue.
- Cached-input prices are model-specific.
- Batch pricing must be checked separately.

## 8. Limitations

1. Six providers are represented.
2. The catalogue has 17 priced entries.
3. DeepSeek has only two entries because its official price list currently publishes two API model options.
4. Provider-specific caching write charges are not fully represented in the current calculator.
5. Provider-specific batch prices must not be applied as universal discounts.
6. Gemini promotional pricing must be updated after December 31, 2026.
7. Prices are not model-quality rankings.
8. Model recommendation tiers require separate benchmark evidence.

## 9. Source links requiring manual re-check

| Provider | Official source | Date recorded in original catalogue (not independently rechecked) |
|---|---|---|
| OpenAI | https://developers.openai.com/api/docs/pricing | 2026-12-17 |
| Anthropic | https://claude.com/pricing | 2026-12-17 |
| Google Gemini | https://cloud.google.com/model-garden/pricing | 2026-12-17 |
| Mistral | https://docs.mistral.ai/inference/pricing | 2026-12-17 |
| DeepSeek | https://api-docs.deepseek.com/quick_start/pricing/ | 2026-12-17 |
| Together AI | https://www.together.ai/pricing | 2026-12-17 |
