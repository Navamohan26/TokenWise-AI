# Model Quality Tiers

## Status and methodology

The current `lib/recommendations/modelRecommender.ts` contains provisional model profiles. They are implementation placeholders, not verified benchmark conclusions. The app must not describe these tiers as guarantees of equivalent quality.

The recommender currently uses three labels:

- **Frontier:** intended for tasks where the user requires the strongest available capability.
- **Balanced:** intended for general workloads where quality and cost both matter.
- **Economy:** intended for simpler workloads where the user accepts a lower capability ceiling.

## Evidence required before production use

Each model placement should be backed by dated evidence for the relevant task, not by price alone. Suitable evidence includes provider-published benchmark results with methodology, independent benchmark suites with task-level scores, and internal evaluations on a representative workload. Record model version, benchmark date, dataset, metric, baseline, and known limitations. Benchmark scores across different suites are not directly interchangeable.

## Current limitation

The current profile list is sparse and contains model names that do not consistently match the real pricing catalogue. This can result in no recommendations for many priced models. Before launch, reconcile every profile against an exact catalogue entry, then evaluate coding, extraction, summarisation, RAG and agentic tasks separately. Do not broaden a profile's quality tier solely to produce more recommendations.

## Decision rule

A model is eligible only when it is in the user's allowed tier for the selected quality requirement and has an exact priced catalogue entry. Production routing should additionally require task-specific quality thresholds, latency/SLO checks, safety evaluations, and human approval. Price comparison alone is insufficient evidence to downgrade a model.

## Sources to collect

- OpenAI API model and evaluation documentation: https://platform.openai.com/docs/models
- Anthropic model overview and evaluation guidance: https://docs.anthropic.com/en/docs/about-claude/models/overview
- Google Gemini model documentation: https://ai.google.dev/gemini-api/docs/models
- Mistral model documentation: https://docs.mistral.ai/getting-started/models/
- DeepSeek API documentation: https://api-docs.deepseek.com/
- Together AI model catalogue: https://docs.together.ai/docs/serverless-models

These links identify documentation entry points; they do not, by themselves, substantiate the current provisional placements.
