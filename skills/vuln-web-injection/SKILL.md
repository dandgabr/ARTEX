---
name: vuln-web-injection
description: "Invoke this skill when a task has identified or suspects a specific web injection class on an authorized target: SQL/NoSQL, OS command and code/template injection, XSS (reflected/stored/DOM), CSRF, SSRF, HTTP request smuggling, CRLF injection, insecure deserialization, or prototype pollution. One class per intent; for broad surface mapping use web-app-pentest first."
---

# Web Injection and Exploitation Classes

## SQL and NoSQL injection

- **SQL**: input concatenated into a query. Probe error-based, boolean-based and time-based (blind). Confirm through a second, independent vector before `report_finding` — one odd 500 is a signal, not a finding.
- **NoSQL**: JSON bodies becoming operators (`$ne`, `$gt`) — send object-shaped payloads where the API accepts nested JSON.

## OS command and code injection

- Shell metacharacters (`;`, `|`, `&&`, backticks, `$()`) in fields that reach server-side execution. Bypass space filters with `${IFS}` and `%0a`.
- **Code/template injection** (`SSTI`, dynamic eval): any evaluation of user-controlled content is RCE-class. Probe with harmless marker expressions first (`{{7*7}}`), escalate only with proof the evaluation occurs.

## XSS

- Reflected, stored, DOM-based. For DOM: audit sinks (`innerHTML`, `eval`, `location` assignment) in delivered JS bundles. Confirm by observing the payload render **and** by an independent trigger path; note the CSP the response sets — a finding is weaker, not stronger, when CSP was absent.

## CSRF

- Absent anti-CSRF tokens, permissive `SameSite`, missing origin checks on state-changing requests. PoC: a cross-origin form in the lab that performs the state change with the victim's cookie.

## SSRF

- Server fetches attacker-controlled URLs (webhooks, importers, fetchers). Probe loopback, private ranges, and cloud metadata (`169.254.169.254`). Use the recorded proxy plus an operator-controlled callback host so the callback lands in the archive. SSRF-to-metadata is credential-theft class — say so in the impact.

## HTTP request smuggling

- Parser disagreement between front-end and back-end over `Content-Length`/`Transfer-Encoding`. Use differential probes (`CL.TE`, `TE.CL`, `TE.TE`) lab-first; desync affects other users — verify carefully and never desync a shared lab route into another tenant's traffic.

## CRLF injection

- `%0d%0a` into headers and redirects: response splitting, cache poisoning, header injection into generated emails.

## Insecure deserialization

- Native formats (Java/PHP/Python serialization) with untrusted input; gadget chains. Lab-verify with a benign gadget (sleep/DNS callback) before claiming RCE.

## Prototype pollution

- Deep-merge or recursive parsers reachable with `__proto__`/`constructor.prototype` keys; in Node, follow through to universal gadgets and RCE where reachable.

## Cross-cutting

Every confirmed injection gets: measured impact (rows, bytes, commands executed), the blocked variants as counterevidence, and traffic refs in reproduction order.
