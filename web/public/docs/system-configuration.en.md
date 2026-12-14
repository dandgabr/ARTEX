# System configuration

Everything that makes ARTEX work lives in **System**: LLM profiles, agents, skills, tools, MCP servers, interception rules, notifications and settings.

## LLM profiles (System → LLM)

- A **profile** is a configured model endpoint: provider, base URL, API key and model name. ARTEX is model-agnostic — Anthropic, OpenAI-compatible endpoints and local Ollama servers all work.
- The **active profile** serves the planner and workers; fallback profiles take over automatically when the primary is unhealthy (per-profile circuit breaker and health checks).
- Usage and latency of every call is recorded in **Operations → LLM Recording** — use it to tune which profile serves which agent.

## Agents (System → Agent)

- Agents bind roles to profiles: the **planner** decides what to test next, **workers** execute intents, and utility agents handle summarization and side questions.
- Each agent has editable prompt/policy configuration, approval rules, token and turn budgets, and a noise profile that limits aggressive behavior.
- Agent changes apply to subsequently started tasks.

## Skills (System → Skill)

- Skills are **instruction documents the agent reads** (`skills/<name>/SKILL.md`) — they teach the agent how to approach a class of target or technique. They are loaded from disk at task start.
- The skill page shows usage statistics (calls, last used) and the skill content. Skills are written in English: they are agent-facing instructions, and translating them on disk would change agent behavior.
- Use skills to encode your methodology — internal tooling, house rules, target-specific playbooks.

## Tools and MCP (System → Tools, System → MCP)

- **Custom tools** extend what workers can call: a tool is a command the sandbox may execute with a declared interface.
- **MCP servers** connect external tool providers over the Model Context Protocol; configure transport and authentication per server.
- Both appear in *Operations → Tool Execution* with live execution logs.

## Interception (System → Interception Rules)

- Interception rules shape traffic on the way through the proxy: request/response rewrite rules, tamper hooks and asset interception policies.
- Asset Interception controls which discovered assets the agents may interact with; approved entries extend worker egress.

## Notifications (System → Notifications)

- Configure channels (webhooks, chat bridges) and rules for task events: task finished, approval requested, finding confirmed at a minimum severity.

## System Settings (System → System Settings)

- **Worker concurrency** — how many agents run in parallel (see [Tasks](/help?topic=tasks)).
- External API keys and storage options (local storage or object storage for task archives).
- Data-retention and cleanup options for task data and recordings.
