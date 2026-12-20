# Unit Economics (Illustrative Model)

## Assumptions, not actuals

TokenWise is a proposed B2B software product and currently has no verified paying customers, measured CAC, or observed conversion funnel in the supplied project. The figures below are planning assumptions only. They should be replaced with cohort data after a real launch.

Assume a $500/month average subscription or service-equivalent revenue per customer. A $1 million ARR target requires approximately 167 active paying accounts: 167 × $500 × 12 = $1,002,000 ARR. This is a planning model, not a current revenue claim.

For an 18-month planning scenario, assume 5% of qualified visitors complete an analysis, 20% of completed analyses request a sales conversation, and 25% of conversations convert to paid accounts. This yields a 0.25% visitor-to-customer conversion (0.05 × 0.20 × 0.25). To acquire 167 customers at that rate would require roughly 66,800 qualified visitors. This is a demanding top-of-funnel target and should be revisited using measured data.

## Channel CAC hypotheses

- Founder-led community participation: $0 cash media spend, but founder time is a real cost. Track hours and value time at an internal hourly rate.
- Peer referrals: low cash cost; assume $50–$150 in incentives or onboarding time per acquired customer until measured.
- Technical content: hosting and production time; assume $100–$300 fully loaded per acquired customer during early experimentation.
- Meterline consultation handoff: acquisition cost depends on the sales team's time and the proportion of leads that become paid work. Do not count a lead as revenue.

These are hypotheses, not observed channel CAC. CAC should include labor, tooling, incentives, and sales time, not just advertising spend.

## Gross margin and variable costs

The product should keep workload cost calculations deterministic and avoid calling an LLM for every keystroke or every report. AI intake is the only planned variable inference call in this prototype. Production unit economics must include model API usage, database, email delivery, hosting, observability, support, and sales. The current application has no enforced $5/day API budget or shared rate limiter, so it is not safe to expose unrestricted AI intake publicly.

## Milestones

First measure activation, analysis completion, return/share rate, consultation request rate, and paid conversion. If qualified traffic completes analyses but does not request a conversation, investigate trust, pricing accuracy, and urgency before buying traffic. If conversations do not convert, revisit the target segment and offer. Do not scale acquisition until contribution margin and retention are measured.
