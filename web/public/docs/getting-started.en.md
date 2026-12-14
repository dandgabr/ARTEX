# First steps

Welcome to ARTEX — an autonomous, LLM-driven penetration-testing console. This page takes you from first login to your first completed task.

## First access

1. Open the ARTEX URL in your browser (or `http://localhost:8787` for a local install).
2. The first visit asks for a **username** and shows the one-time **setup token**. Get it from the server:

```bash
docker compose logs artex | grep "Setup token"
```

3. Complete the setup form and sign in. After setup, other users sign in with the credentials created there.

## The five areas of the interface

The sidebar groups the console into five areas:

- **Overview** — the Dashboard (live system-wide status) and Chat.
- **Engagements** — Tasks, Findings, Assets, Asset Sync and the Workspace.
- **Operations** — Traffic, Browser, Tool Execution and LLM Recording.
- **System** — LLM, Agent, Skill, Tools, MCP, plus Interception Rules, Asset Interception and Approval Records.
- **Administration** — Notifications, Chat bot, Logs and System Settings.

## Before your first task

1. **Configure an LLM profile** in *System → LLM*. ARTEX is model-agnostic: point it at Anthropic, an OpenAI-compatible endpoint or a local Ollama. Test the profile; an unhealthy profile is the most common cause of tasks that never start.
2. **Check worker concurrency** in *System → System Settings*. Set it to at least **2** if you want agents to work in parallel.
3. **Understand the sandbox.** Tasks run in isolated workers with no free network access; egress is audited and approved per scope. This is by design — see [Tasks](/help?topic=tasks).

## Your first task

1. Go to **Engagements → Tasks** and create a task with a **scope** (the domains, hosts and networks you are authorized to test) and, optionally, final verifiable goals.
2. The planner breaks the goal into intents and dispatches workers. Depending on configuration, some actions ask for your **approval** before executing — approve or reject them in the task detail view or in *System → Approval Records*.
3. Follow progress live on the task detail page: planner/worker sessions, the exploration graph, and the traffic the agents generate.
4. When the task completes, the **report** is generated from the confirmed findings — see [Reports](/help?topic=reports).

## Where to next

- [Tasks](/help?topic=tasks) — lifecycle, scope and approvals in detail.
- [Findings](/help?topic=findings) — what a finding is and how evidence works.
- [Reports](/help?topic=reports) — generation, quality and export.
- [System configuration](/help?topic=system-configuration) — LLM profiles, agents, skills and tools.
- [Troubleshooting](/help?topic=troubleshooting) — common errors and diagnostics.

> **Use responsibly.** Only run tasks against systems you are explicitly authorized to test. The scope you define is what keeps the agents inside their mandate.
