# TiRisk Commercial Go-To-Market Plan

> Status: working plan. Pre-commercial feedback phase.
> Last reviewed: 2026-05-31.
>
> Hard rule: no payment is taken and no commercial launch happens until the
> Legal Gate in Phase 2 is signed off by counsel. Wiring Stripe before that
> point converts the project into a commercial service.

## 0. What This Product Is

TiRisk is a credit-risk model-validation platform. The customer sends their own
model outputs, typically `y_true`, `y_score`, and optional `segment`, and receives
calibration, discrimination, segment, threshold, and explainability analysis plus
an audit-ready report.

TiRisk is not a credit bureau, a consumer-scoring service, or a source of
regulatory certification. The customer owns the data and the lending decision.
TiRisk provides analytical support for model-risk, portfolio-risk, and validation
workflows.

Best-fit buyers:

1. Portfolio-risk, early-warning, and loss-mitigation teams at lenders and servicers.
2. Model-risk and compliance teams handling validation and monitoring.
3. Fintech and embedded-lending platforms without a full internal data science team.

Important case-study framing:

- The mortgage AUC results that use first-12-month repayment behavior are an
  early-warning / portfolio-risk use case, not an origination-underwriting claim.
- The Home Credit case should remain clearly labeled as a public benchmark and a
  negative/limited uplift result.

## 1. Guiding Principles

1. Sell only what the pipeline can actually deliver.
2. Minimize data scope: no raw PII, no borrower identifiers, score-and-discard by default.
3. Use service-first delivery before building full SaaS workspaces.
4. Treat legal review as a hard stop before charging money.
5. Stamp every result with methodology version and input fingerprint.

## 2. Current Build Status

| Capability | Status | Location |
|---|---|---|
| Free calibration check: AUC, KS, Gini, Brier, ECE, reliability curve, threshold table | Built | `website/api` `/api/v1/calibrate` |
| Segment performance audit | Built | `calibration_service.segment_audit` |
| Data-readiness summary and warnings | Built | `csv_parser._build_readiness` |
| Reproducibility stamp | Built | `methodology_version` and `input_sha256` |
| Raw uploads discarded; only metrics/metadata stored | Built | `calibration.py`, `request_context.py` |
| Lead, subscription, download, demo-run, and audit tables | Built | `website/database/schema.sql` |
| Marketing site | Built | `website/frontend` |
| Non-advice disclaimer and softened regulatory wording | Built | footer, services, API CORS |
| Lead-arrival notification | To build | email provider required |
| On-demand PDF report export | To build | manual first |
| Auth, workspaces, and API keys | Phase 4 | after paid diagnostics |
| Stripe payments | Legal-gated | Phase 3 |
| Dataset licensing, Privacy Policy, Terms, DPA, NDA | Legal-gated | Phase 2 |

## 3. Phased Plan

### Phase 0: Feedback Phase

Goal: qualified feedback, no payment, no sensitive data.

| Task | Detail | Effort |
|---|---|---|
| Lead-arrival notification | Send email on inserts into `leads` and `subscription_interest`. | 1-2 hours |
| Manual lead status | Use `leads.status`: `new`, `contacted`, `demo_booked`, `data_requested`, `feedback_given`, `lost`. | none |
| Response templates | Prepare replies for curious visitors, evaluators, buyers, and enterprise risk teams. | 1 hour |
| Optional site gate | Use `noindex` or a shared password until dataset/legal review is complete. | 1 hour |

Exit criteria: 5-10 substantive feedback conversations and clear demand signals.

### Phase 1: Make The Diagnostic Real

Segment audit, data-readiness, and reproducibility stamp are implemented. The
remaining sub-item is a manual Markdown-to-PDF diagnostic report template.

Exit criteria: a real client file can be processed end-to-end and converted into
a versioned PDF by hand.

### Phase 2: Legal Gate

Owned by counsel:

| Item |
|---|
| Dataset licensing decision for Home Credit, FICO, UCI, HMDA, Fannie Mae, and Freddie Mac |
| Privacy Policy and Terms of Service |
| Mutual NDA and Data Processing Agreement templates |
| Fair-lending package framing: analytical support, not certification |
| Input retention and deletion language |

Exit criteria: written go-ahead and legal documents linked from footer and data forms.

### Phase 3: Commercialize As A Manual Service

Goal: first revenue with minimum build.

| Task | Detail |
|---|---|
| Stripe Payment Link | One product: TiRisk Model Diagnostic. No payment UI needed. |
| Secure upload path | Time-boxed signed upload, encrypted at rest, deleted after delivery. |
| Diagnostic SOW | One-page scope, required inputs, exclusions, and turnaround SLA. |
| Business setup | Entity, invoicing, taxes, and support email before first invoice. |

Exit criteria: 3-5 paid diagnostics delivered manually. Do not build full SaaS first.

### Phase 4: Productize SaaS And API

Build order:

1. Auth and workspaces with row-level security.
2. Project run history.
3. On-demand report export.
4. Automated model cards.
5. Keyed API after Redis-backed rate limiting.
6. Audit logs surfaced in the product.
7. Team access and enterprise controls.

## 4. Lead-To-Cash Operating Flow

```text
Lead form
  -> notification
  -> triage within 24 hours
  -> qualification call
  -> free check or paid diagnostic offer
  -> payment after legal gate
  -> secure upload instructions and DPA
  -> de-identified client upload
  -> validation run and manual report
  -> 30-minute review call
  -> follow-up for repeat diagnostic or SaaS pilot
```

Lead triage:

| Lead type | Signal | Action |
|---|---|---|
| Curious visitor | Downloaded report or used checker | Send thank-you and sample report |
| Technical evaluator | Wants to test own data | Send data requirements and book demo |
| Buyer | Asked for pricing or validation | Send paid diagnostic offer after legal gate |
| Enterprise / risk team | Mentions compliance, audit, regulators | Discovery call and NDA before any data |

## 5. Data Handling Rules

| Stage | Data allowed | Storage |
|---|---|---|
| Free checker | `y_true`, `y_score`, optional `segment` | raw file discarded; metrics only |
| Paid diagnostic | De-identified outputs and optional features | encrypted, time-limited, deleted after delivery |
| Enterprise | Fuller data only after NDA and DPA | private, access-controlled |

Never accept these without a signed agreement:

- name
- SSN
- phone
- address
- email
- full account number
- direct or indirect borrower identifier

Diagnostics do not need borrower IDs. A hashed customer ID can still be personal
data, so avoid requesting it unless it is necessary and legally covered.

## 6. Pricing Approach

Specific market rates are not verified here. Set prices from cost-to-serve,
report turnaround time, buyer willingness, and 2-3 competitor/consultancy quotes.

| Offer | Pricing approach | Deliverable |
|---|---|---|
| Free calibration check | Free | AUC, KS, Gini, Brier, ECE, reliability, threshold, segment audit |
| Starter diagnostic | Low four figures | One dataset, validation and calibration summary |
| Full validation report | Mid four to low five figures | PDF report, segment audit, thresholds, recommendations |
| Mortgage or fair-lending study | Higher custom price | Legal-gated analytical support, not certification |
| Enterprise SaaS | Monthly or annual contract | Workspace, API, reports, audit logs, exports |

First package:

```text
TiRisk Credit Model Diagnostic
```

Includes:

- 1 dataset
- up to 250k rows
- AUC, KS, Gini, Brier, ECE
- calibration curve
- threshold table
- segment review
- PDF summary
- 30-minute review call

Excludes:

- regulatory/legal opinion
- fair-lending certification
- raw PII storage
- production model hosting

## 7. API Exposure Plan

Already shipped inside `/api/v1/calibrate`:

- metrics
- `reliability_curve`
- `threshold_table`
- `segment_audit`
- `data_readiness`
- `methodology_version`
- `input_sha256`

Future endpoints:

| Endpoint | Purpose |
|---|---|
| `/api/v1/validate-predictions` | Paid keyed version of calibration validation |
| `/api/v1/segment-audit` | Standalone segment audit |
| `/api/v1/report-export` | Generate PDF/Word reports |
| `/api/v1/project-runs` | Persist project run history |
| `/api/v1/model-card` | Generate versioned model card |

Rules:

- Version every endpoint.
- Use per-tenant API keys.
- Include methodology version and input hash in every response.
- Add Redis-backed rate limiting before API keys go live.
- Keep `allow_credentials=False` unless cookie auth is introduced.

## 8. Risks And Mitigations

| Risk | Mitigation |
|---|---|
| Selling features not built | Keep Phase 0 feedback-only until manual diagnostic works |
| Over-collecting personal data | Drop identifiers and use score-and-discard |
| Fair-lending liability | Frame as analytical support, not certification |
| Silent leads | Add notification hook |
| Rate-limit bypass at scale | Use Redis before keyed API |
| Restricted dataset display | Legal review and optional site gate |
| Overstated regulatory claims | Keep non-advice disclaimer and conservative copy |

## 9. KPIs

- Leads per week.
- Median first-response time, target under 24 hours.
- Free-check to demo conversion.
- Demo to diagnostic conversion.
- Paid diagnostics delivered.
- Repeat diagnostic rate.
- Time-to-deliver per report.

## 10. Open Legal Items

1. Commercial-use clearance per dataset.
2. Privacy Policy.
3. Terms of Service.
4. Mutual NDA.
5. Data Processing Agreement.
6. Fair-lending package framing and disclaimers.
7. Input retention and deletion policy.

## 11. Immediate Next Actions

1. Test the local database and full interaction flow.
2. Add the lead-arrival notification hook.
3. Save triage and first-response email templates.
4. Write the manual diagnostic report template.
5. Draft the one-page diagnostic SOW.
6. Send Phase 2 legal items to counsel before taking payment.
