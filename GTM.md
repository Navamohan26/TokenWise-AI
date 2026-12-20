# Go-to-Market Plan

## Initial customer and moment

The first target customer is a **Founding Engineer or AI Platform Engineer at a seed-to-Series-A B2B SaaS company** that has already shipped an LLM-powered feature and pays for at least one commercial model API. The buying moment is a cloud-cost review, a sudden increase in inference spend, a move from prototype to production, or a request from finance to explain why AI gross margin is changing. This is a narrow initial segment: teams with real token traffic and an engineer who can validate workload assumptions.

TokenWise should not initially target hobby projects with negligible usage or enterprises requiring procurement, SSO, audit trails, and formal vendor risk review. The current prototype is not ready for those requirements.

## Positioning

“Understand where your LLM API spend comes from and model the savings before changing production traffic.” The product's differentiator should be transparent arithmetic and editable assumptions, not a promise that a cheaper model is equivalent. Every estimate should expose its model, token volumes, rates, cache/batch assumptions, and pricing verification date.

## First 100 users in 30 days — no paid budget

- **Days 1–7:** Publish a concise technical walkthrough with a reproducible sample workload and a public explanation of the calculator's assumptions. Ask 10 engineers in the founder's existing network for usability feedback. Do not present sample figures as customer results.
- **Days 8–14:** Share a useful, non-promotional post in communities where LLM application engineers already discuss inference cost: relevant Hacker News discussions, developer subreddits, LangChain/LlamaIndex communities, and local AI developer meetups. Follow community rules and contribute a worked example rather than dropping links.
- **Days 15–21:** Offer five short, opt-in workload reviews. Ask users to enter synthetic or anonymised aggregate volumes; never request API keys, prompts, customer data, or proprietary source code. Record objections and whether the user trusts the price assumptions.
- **Days 22–30:** Publish a second worked example based on anonymised, consented findings. Ask early users to share the calculator with one engineering peer. Measure activated users and completed analyses, not impressions alone.

A reasonable activity target is 100 qualified visits, 30 completed workload analyses, 10 users who return or share a report, and 5 discovery calls. These are targets, not historical results or validated conversion rates.

## Meterline channel

The product can become a lightweight top-of-funnel diagnostic for Meterline: engineers who identify material spend and need implementation help can voluntarily request a consultation. The current code does not implement a lead form or CRM handoff, so this channel is a proposed workflow, not a live capability. Any CTA should clearly state what information is collected and require explicit consent.

## Week-one metrics

Track landing visits, workload-builder starts, valid analyses completed, pricing lookup failures, AI intake success/failure, and CTA clicks. Segment manual versus AI-assisted intake. Review five real sessions and ask whether the estimate was understandable and credible. Stop promoting the tool if pricing mismatches or unsupported workloads make the result misleading.
