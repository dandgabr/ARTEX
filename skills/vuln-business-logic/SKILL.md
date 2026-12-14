---
name: vuln-business-logic
description: "Invoke this skill when the target has money-, permission- or trust-changing flows (checkout, refunds, coupons, transfers, approvals, signup bonuses) and the task is to find logic flaws: unrestricted access to sensitive flows, transaction authorization gaps, race conditions, replay, state-machine abuse. Scanners cannot find these — they require modeling misuse cases from the application's own behavior."
---

# Business Logic Flaws and Abuse Cases

## Think in abuse cases

For every business flow ask not only "does it work?" but "how can it work in a way we did not intend?" Pair each use case with an abuse case:

| Flow | Abuse case |
|---|---|
| Checkout | negative quantity, price manipulation |
| Refund | refund to a different instrument, double refund |
| Coupon | reuse, stacking, brute-force codes |
| Transfer | race on the balance |
| Signup | referral/bonus farming |
| Approval | approving one's own request, skipping payment step |

## High-risk logic classes

1. **Unrestricted access to sensitive flows**: an expensive or sensitive operation callable at will (scraping, SMS sending, purchasing). Measure the missing limit: "N calls in M seconds, all accepted".
2. **Transaction authorization gaps**: server trusts a client-supplied amount, discount or role. Replay the request with mutated values; the accepted mutation is the finding.
3. **Race conditions (TOCTOU)**: concurrent requests passing the same check (double-spend, coupon reuse). Fire the parallel race via HTTP/2 single-packet (or tight concurrent requests through the proxy); a single win is not enough — repeat until you can state a hit rate ("3 of 10 races doubled the balance").
4. **Replay/idempotency gaps**: a valid request replayed with profit. Capture the original via traffic, replay it, measure the delta.
5. **State-machine abuse**: workflow walked out of order (skip payment, self-approve). Enumerate reachable states by replaying sequence variants.
6. **Parameter tampering on hidden fields**: role/tenant/price in the client. Never trust them; verify server-side recomputation.

## Method

1. Map every money/permission/trust-changing flow in the discovered surface; list them as facts.
2. Test "malicious but compliant": valid requests, wrong sequence, wrong values, wrong scale.
3. Exercise reads **and** writes as two different users to detect cross-user disclosure or mutation.
4. Report with the measured delta (balance, count, privilege) and the full replay chain bound via `traffic_refs` — logic findings live and die on the replay.

## Boundaries

Racing a production payment system can move real money and real users' state. Lab-first where possible; on a live program, stop at the demonstrated flaw and never drain actual balances — record the stop as counterevidence context.
