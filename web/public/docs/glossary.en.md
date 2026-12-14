# Glossary

Canonical ARTEX terminology. When interface labels and docs disagree with this table, this table wins; propose a correction rather than diverging locally.

| Term | Meaning |
| --- | --- |
| Task | One authorized engagement: scope, goals and the agents that execute it. |
| Scope | The set of domains, hosts and networks the agents may touch, plus explicit exclusions. |
| Intent | One unit of planned work produced by the planner for the workers. |
| Planner | The agent that decides what to test next and sequences intents. |
| Worker | The isolated agent/container that executes one intent at a time. |
| Mainagent | The agent coordinating worker execution inside a task. |
| Finding | A confirmed, evidence-backed security result. |
| Evidence | Verbatim proof (tool output or HTTP exchange) bound to captured traffic. |
| Severity | Critical, High, Medium, Low or info — the operator-facing priority of a finding. |
| Vulnerability class | The technical category of a finding (SQL Injection, Stored XSS, …). |
| Retest | Re-executing a finding's proof to collect fresh evidence. |
| Report | The markdown deliverable generated from confirmed findings. |
| Stale | State of a report whose cited evidence changed after generation. |
| Approval | Operator authorization required before a gated action executes. |
| Egress / egress guard | The audited network exit of workers; allow-list derived from scope. |
| Sandbox | The isolation envelope tasks run in (`ARTEX_SANDBOX=required`). |
| Session | A recorded LLM conversation (planner/worker) inside a task. |
| Skill | An instruction document the agent reads (`skills/<name>/SKILL.md`). |
| Custom tool | A command the sandbox may execute, declared to the workers. |
| MCP | Model Context Protocol; external tool providers connected over it. |
| Profile (LLM) | A configured model endpoint used by agents (provider, key, model). |
| Noise profile | The setting limiting how aggressive an agent may behave. |
| Coverage graph | The exploration graph of discovered assets for a task. |
| Coverage gaps | What was not tested during a task, and why. |
| Traffic | The captured HTTP activity of the agents, available in the Traffic tab. |
