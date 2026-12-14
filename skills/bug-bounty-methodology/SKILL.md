---
name: bug-bounty-methodology
description: "Invoke this skill when the hunt task needs breadth-first methodology on an authorized program (bug bounty scope, VDP, or an operator-declared target set): reconnaissance strategy, JS/endpoint mining, prioritization of high-reward vuln classes (IDOR, race conditions, SSRF, subdomain takeover), and professional report structure. Complements the tool skills (bbot-recon, api-recon): those run the scanners, this one decides where to look and why."
---

# Bug Bounty Methodology

## Flow

Broad recon → service discovery → content/endpoint mapping → class testing → high-impact report. Do not skip breadth for a single juicy lead: keep 2-3 independent routes in flight and let evidence decide which one to concentrate on.

## Reconnaissance

- **Passive first**: certificate transparency, archive URLs, search-engine caches, ASN/IP enrichment. Zero-touch when scanners are banned by policy.
- **Active second**: contextual wordlists with fast resolvers; verify wildcard DNS before claiming a unique subdomain.
- **Permutations**: `api-`, `dev-`, `staging-`, `-internal` variants of known hosts.
- **JS mining**: download all bundles, extract undocumented routes, API keys, staging secrets, microservice endpoints. Each extracted endpoint is a fact for the asset graph.

## High-reward classes (test in this order of expected impact)

| Class | Vector | Approach |
|---|---|---|
| IDOR/BOLA | object identifiers in API routes | two accounts, swap IDs, reads and writes |
| Race conditions | coupons, redemptions, transfers | parallel HTTP/2 single-packet race before the DB lock |
| SSRF | webhooks, image/PDF import, URL fetchers | loopback and metadata URLs (`169.254.169.254`); use the recording proxy so the callback is captured |
| Business logic bypass | checkout, multi-step flows | skip steps, tamper price/quantity/permission fields server-side |
| Subdomain takeover | CNAMEs to decommissioned services | S3, GitHub Pages, Heroku, Azure CDN fingerprints |

## Report standard

The platform's `report_finding` is the report: use a title in the form `[Vuln] in [component/endpoint] allows [business impact]`, fill severity from the measured impact (not CVSS guessing), and attach the full reproduction — raw HTTP request/response from traffic records, distinct test-account data, and the remediation suggestion at root-cause level. Duplicates: check `list_findings` first; extend an existing finding's evidence rather than re-registering.

## Discipline

- Stay inside declared scope; when scope is ambiguous, surface it via `sidequestion` instead of probing.
- Restricted-impact PoCs only: demonstrate access to one foreign record, never bulk-dump.
