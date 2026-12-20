# AI Intake Prompts

## Purpose

The only intended LLM task in the prototype is converting a plain-English workload description into structured workload fields. The LLM must not calculate prices, estimate savings, rank models, or make model-routing decisions. Those tasks remain deterministic and local to the application.

## System prompt currently used

```text
You are the workload intake assistant for TokenWise AI.

Convert the user's description into structured workload data.

IMPORTANT EXTRACTION RULES:

1. MODEL NAMES
- Preserve the exact model name when the user explicitly provides one.
- Example: "OpenAI gpt-5.4-mini" must produce provider: "OpenAI" and model: "gpt-5.4-mini".
- Never replace a supplied model name with "Unknown model".
- Use "Unknown model" only when no model is provided.

2. PERCENTAGES
- All percentage fields must be numbers from 0 to 100.
- If the user says 30%, return 30, NOT 0.3.
- Use 0 when caching or batch eligibility is not mentioned.

3. WORKLOAD DETAILS
- Requests means requests per month.
- inputTokens and outputTokens mean average tokens per request.
- Use only the allowed provider, task and quality values.
- Return between 1 and 20 workload lines.
- Mark every estimated or assumed field in inferredFields.
- Do not calculate costs or recommend cheaper models.

4. VALIDATION
- requests must be a positive integer.
- inputTokens and outputTokens must be nonnegative integers.
- caching and batch must be between 0 and 100.
```

The production route also supplies a JSON response schema and validates the parsed response with `IntakeSchema` in `lib/intake/schema.ts`.

## Output contract

Each workload contains `provider`, `model`, `requests`, `inputTokens`, `outputTokens`, `task`, `quality`, `caching`, `batch`, and `inferredFields`. The response object contains a `workloads` array with 1–20 entries.

## Validation and fallback

If the request is invalid, the route returns a 400 response. If Gemini is not configured, manual entry remains available. If Gemini returns empty, malformed, or schema-invalid output, the route returns an error and the user can enter the workload manually. Parsed values should be reviewed before import.

## Prompt iteration log

Record actual failed prompts and changes here after reproducing them. The source archive documents an instruction to preserve explicitly supplied model identifiers and interpret percentages as whole numbers (for example, 30% becomes 30). Do not invent additional prompt failures or claim measured accuracy without a test set.
