# Findings

A finding is a confirmed, evidence-backed result of a task: a vulnerability, misconfiguration or security-relevant observation.

## Anatomy of a finding

| Field | Meaning |
| --- | --- |
| Severity | Critical, High, Medium, Low or info — the operator-facing priority. |
| Vulnerability class | The technical category (for example SQL Injection, Stored XSS). |
| Name | A short, unique identifier for the issue. |
| Summary / narrative | What the issue is, where it was found and why it matters. |
| Evidence | The verbatim proof, bound to captured traffic. |

## Evidence discipline

Evidence is the core of ARTEX's trust model:

- Evidence quotes are **verbatim** — copied exactly from tool output or HTTP responses, never paraphrased or edited by the agent.
- Every evidence item is **bound to captured traffic**: you can open the exact request/response that proves the claim in the Traffic tab or the traffic evidence viewer.
- Evidence is never rewritten after the fact. If the underlying evidence changes, the report that cites it is marked **stale** rather than silently updated.

## Reviewing findings

In **Engagements → Findings** you can:

- Filter by task, severity and vulnerability class.
- Open a finding to read its narrative, evidence chain and the exact requests behind it.
- Mark findings as confirmed or rejected; rejected findings drop out of the report.
- Trigger a **retest** — the agent re-executes the proof and attaches fresh evidence (the finding keeps its history).

## Severity model

| Severity | Typical meaning |
| --- | --- |
| Critical | Immediate compromise: full data exposure, RCE, authentication bypass. |
| High | Significant impact with reliable exploitation. |
| Medium | Meaningful but constrained impact, or requires specific conditions. |
| Low | Limited impact; hardening opportunity. |
| info | Observation without direct security impact. |

Severity is assigned by the agent and **editable by you** — the report reflects your confirmed classification.

## Findings and the report

Only findings you keep feed the report. The report groups them by severity and includes each finding's evidence — see [Reports](/help?topic=reports).
