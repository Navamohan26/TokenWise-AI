# Product Metrics

## North Star

**Weekly validated workload analyses:** the number of distinct workload analyses completed in a week where the user has supplied the required volume fields and the calculator successfully matched every line to a priced model. Exclude failed lookups, demo/sample data, and repeated refreshes of the same saved workload. This metric represents delivered value more directly than raw visits.

## Input metrics

1. **Activation rate:** visitors who add a valid workload divided by unique landing visitors.
2. **Analysis completion rate:** activated users who receive a complete cost result divided by activated users. Track pricing lookup failures separately so missing catalogue entries are visible.
3. **Return/share intent:** users who revisit, export, or voluntarily request a consultation after an analysis. Shareable public reports are not yet implemented, so do not report report shares until the feature exists.

## Instrumentation plan

The current repository does not include an analytics SDK or event pipeline. Before adding one, define a privacy-conscious event schema and consent/retention policy. Suggested events are `workload_created`, `intake_requested`, `intake_succeeded`, `intake_failed`, `analysis_completed`, `pricing_lookup_failed`, and `consultation_cta_clicked`. Event payloads should contain coarse counts and event metadata only; do not send prompts, API keys, raw workload descriptions, email addresses, or customer content to analytics.

Use a first-party analytics or privacy-conscious product analytics service only after reviewing its data processing terms. Deduplicate analysis events by an ephemeral session/workload fingerprint and avoid persistent cross-site tracking.

## Decision thresholds

Treat these as initial operating hypotheses, not measured baselines. If fewer than 30% of activated users complete an analysis, investigate form friction and model catalogue coverage. If more than 10% of submitted lines fail pricing lookup, pause acquisition and improve the catalogue before making savings claims. If AI intake failure exceeds 5% over a meaningful sample, make manual entry more prominent and investigate latency, schema mismatch, and provider availability. Revisit thresholds after at least 100 activated sessions; do not overreact to tiny samples.

## Current status

No instrumentation is implemented in the supplied source archive. These metrics are a measurement plan, not reported product performance.
