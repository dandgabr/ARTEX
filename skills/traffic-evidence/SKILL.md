---
name: traffic-evidence
description: "Invoke this skill when binding captured traffic to a finding or judging whether a finding's evidence is replayable: when to use traffic_search/traffic_get, how to fill traffic_refs in reproduction order, what the recorded proxy does and does not capture, and the attribution traps (domain/time filters, direct-dial bypasses)."
---

# Traffic Evidence Binding

## When to bind

A finding that relies on HTTP behavior is complete only when its request/response is either captured by the recording proxy or reproduced and captured. If the evidence exists in the archive, verify against it before trusting memory: `traffic_search` to locate, `traffic_get` to inspect, `traffic_blob`/`traffic_messages` for bodies and message flows.

## Filling `traffic_refs`

- List the refs in **reproduction order** — the chain a reviewer replays end-to-end: initial discovery request, the exploit request(s), the confirming request from the adversarial self-check.
- One chain per causal path. Do not pad with tangential captures; the reviewer replays everything you cite.

## What the proxy captures (and does not)

- Platform-owned HTTP clients and proxied shell tools go through the MITM proxy and the egress governor — captured.
- **Direct dials bypass the proxy**: a `curl` run with `--noproxy` or a raw socket reaches the target outside the record. A finding whose only evidence is a direct dial is unverified on this platform — re-run it through the proxy, or record the direct attempt as counterevidence and re-establish the behavior proxied.
- The intercept gate records redirect pins as name-only when a proxy is in the path; do not claim IP binding you cannot support.

## Attribution traps

- Domain and time filters in `traffic_search` are **candidate filters only** — a matching domain does not prove task attribution. Confirm the request came from this task's execution (same window, same operator intent) before citing.
- Shared/prolonged captures can contain earlier tasks' traffic; when in doubt, replay the request yourself and capture fresh.

## Replayability test

Before `prove_goal` or wrap-up, replay the bound chain once: every ref must still resolve, and the response observed must match what the finding claims. A broken chain invalidates the finding until repaired.
