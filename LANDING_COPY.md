# Landing Page Copy

## Hero

**Know what your LLM workloads really cost.**

## Subheadline

Model token spend, compare eligible alternatives, and test caching and batch assumptions before changing production traffic.

## Primary CTA

**Analyse my AI costs**

## Social proof

No verified customer testimonials or usage statistics are available yet. Do not display fabricated logos, quotes, customer counts, or savings claims. If a sample preview is shown, label it “Illustrative sample data”.

## FAQs

### Does TokenWise connect to my provider accounts?
No. The current prototype asks you to enter workload volumes and model names manually or describe them in plain English. It does not connect to provider billing accounts.

### Are the estimates exact invoices?
No. Estimates depend on the catalogue's model rates and your input assumptions. Provider pricing can vary by model version, region, context window, caching mode, batch eligibility, and other features. Validate the rate against the provider's current official pricing before making a purchasing decision.

### Where is my workload data stored?
Manual workloads are stored in your browser's localStorage in this prototype. They are not synchronised to a cloud account. The AI intake description is sent to the server route and then to Gemini when AI intake is enabled. Do not enter secrets, customer personal data, or confidential prompts.

### Does TokenWise automatically switch my production model?
No. It calculates estimates and presents comparisons. It does not route or modify production traffic.

### Is a cheaper model guaranteed to have the same quality?
No. Model profiles are provisional and price does not prove quality equivalence. Evaluate alternatives against your own task-specific test set before changing production systems.
