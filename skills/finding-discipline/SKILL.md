---
name: finding-discipline
description: "Invoke this skill before registering or judging any finding with report_finding: the adversarial verification doctrine, measured-impact requirement, duplicate handling and honest-negative rules of this platform. Apply whenever you are about to claim a vulnerability — during an intent, at wrap-up, or when the mainagent hints you to report."
---

# Finding Discipline (platform doctrine)

## 1. Falsify before confirming

When you believe you found a vulnerability, switch to a skeptic and **trigger it again through a different path or independent command** than the first one. Restating the original evidence is circular. Watch for the classic self-deceptions:

- treating a version/CVE match as a vulnerability;
- treating "the parameter looks injectable" as exploited;
- using an assumption equivalent to the conclusion as evidence.

Falsification is as valuable as confirmation. If the self-check fails, record it honestly as unconfirmed — do not force the claim.

## 2. Measured impact, with a denominator

Every finding carries the attacker outcome as a number with its denominator: "3 of 20 payload variants returned other-tenant rows; 17 rejected", "commands executed: 2, output returned: yes", plus what the defense blocked. "The attacker can dump the table" is a claim; "3 of 20 payloads returned rows" is a measurement. If no number is obtainable, record what was attempted and why it is not measurable.

## 3. Eliminations need evidence at the same bar

A killed candidate needs the specific request, response or control that kills it — cite it as counterevidence. "Probably validated downstream", "looks by design", or "internal only" eliminate nothing.

## 4. Duplicates

Before registering, check `list_findings`/`list_task_findings` for the same root cause, endpoint and parameter: the same defect again means extending that finding's evidence, not a duplicate entry. A genuinely distinct entry point, parameter, or privilege level remains its own finding.

## 5. Low confidence is still reportable — with fields

When confidence is not high, fill the optional fields: `counterevidence` = what you tested that did not work; `confidence_rationale` = why the conclusion holds. Never fabricate certainty.

## 6. Traffic binding

When corresponding recorded traffic exists, verify against the real records with `traffic_search`/`traffic_get` first, then bind with `traffic_refs` in reproduction order. Domain and time filters are candidate selectors only — they do not imply task attribution.

## 7. Zero findings is a valid outcome

Never soften gates to manufacture output. A precise negative ("class X tested across surfaces Y with method Z; clean"), recorded as a fact, is real work.
