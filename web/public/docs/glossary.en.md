# Glossary

Canonical ARTEX terminology. When interface labels or other documents diverge, this reference is the source of truth.

## Core architecture and agents

| Term | Definition |
| --- | --- |
| **Task** | One authorized penetration-testing engagement combining a scope, optional verifiable goals, constraints, and the agents that execute it. |
| **Planner** | The agent that analyzes discovered attack surface, decides what to test next, and sequences **intents** for workers. |
| **Worker** | An isolated execution agent running inside a sandboxed container that carries out one planned intent at a time. |
| **Mainagent** | The coordinating agent inside a task that mediates operator chat messages and oversees execution. |
| **Intent** | A discrete unit of planned work produced by the Planner and assigned to a Worker. |
| **Dreamer** | Background reflection agent that reviews completed trajectories and extracts reusable lessons and methodology improvements across runs. |
| **Skill** | A reusable instruction playbook (`skills/<name>/SKILL.md`) loaded by agents to standardize testing methodology for specific technologies or vulnerability classes. |
| **MCP** | Model Context Protocol — open protocol used by ARTEX both to connect external tool servers to agents and to expose ARTEX capabilities to external IDEs via `artex-mcp-server`. |

## Guardrails, scope and governance

| Term | Definition |
| --- | --- |
| **Scope** | The authorized set of domains, hosts, URLs, and CIDR networks that agents may test for a task, together with explicit exclusions. |
| **Target Gate** | The authorization checkpoint enforced before workers contact a target or expand beyond pre-approved boundaries, capable of requiring operator confirmation. |
| **Interception Rule** | A prioritized policy rule (`Allow`, `Block`, or `Ask`) matching a tool name, `tool_input` JSON, Go RE2 regex, or Bash `argv` prefix before execution. |
| **Approval Record** | The auditable queue entry and decision log created whenever an Interception Rule, the model fallback judge, or the Target Gate evaluates or pauses an action. |
| **Egress Proxy** | The audited outbound network mediator that enforces scope allowlists for sandboxed workers and optionally chains to a configured upstream global proxy. |
| **Sandbox** | The container isolation envelope (`ARTEX_SANDBOX=required`) that confines worker execution and prevents direct unmediated network access. |
| **Noise profile** | Configuration controlling how aggressive or stealthy automated scanning and probing may be. |

## Evidence, traffic and reporting

| Term | Definition |
| --- | --- |
| **Finding** | A confirmed, evidence-backed security vulnerability or weakness recorded during a task, categorized by severity and vulnerability class. |
| **Evidence** | Verbatim, verifiable proof — such as a captured HTTP request/response exchange or recorded tool output — bound to a Finding or fact. |
| **Provenance** | The verifiable chain linking a Finding, fact, or goal proof back to its exact originating tool execution, captured traffic record, and agent turn. |
| **Retest** | Re-executing a Finding's proof against the target to collect fresh evidence and verify whether remediation succeeded. |
| **HAR** | HTTP Archive (HAR 1.2) — standard JSON format exported from **Operations → Traffic** containing captured HTTP requests, responses, headers, and timings. |
| **Tamper Hook** | Operator-only live HTTP mutation hook (`ARTEX_TAMPER_HOOKS_ENABLED`) that programmatically modifies requests or responses passing through the recording proxy. |
| **Report** | The deliverable generated from confirmed findings and their bound evidence; marked **Stale** whenever underlying evidence changes after generation. |

## Related topics

- Start your first engagement in [Welcome and first access](/help?topic=getting-started).
- Learn how tasks, scope, and lifecycles work in [Tasks](/help?topic=tasks).
- Understand evidence binding and retests in [Findings](/help?topic=findings).
