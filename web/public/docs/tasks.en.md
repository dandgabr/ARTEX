# Tasks

A task is one authorized engagement: a scope, optional goals, and the agents that plan and execute the test.

## Lifecycle

A task moves through these states:

| State | Meaning |
| --- | --- |
| Created | The task exists; the planner has not started. |
| Planning | The planner breaks goals into intents and builds the first execution plan. |
| Running | Workers execute intents in isolated sandboxes. |
| Paused / Blocked | Waiting on your approval, a failed dependency, or a planner decision. |
| Done | Terminal state; the report can be generated. |

You can pause and resume a task from the detail page at any time. Pausing stops new execution but keeps sessions, traffic and findings intact.

## Scope and goals

- **Scope** defines what the agents may touch: domains, hosts, networks and explicit exclusions. Only approved scope entries grant worker egress — anything outside is blocked by the egress guard.
- **Final verifiable goals** are the outcomes you want proven. Adding or editing a goal notifies the planner and can revive a finished task.
- Keep the scope tight: a narrow, well-defined scope produces better-targeted testing and fewer blocked intents.

## Approvals (human in the loop)

Destructive or high-impact actions can require your approval before execution:

- Requests appear on the task detail page and in **System → Approval Records**.
- You can pre-approve classes of actions (for example, allow all `nuclei` scans) to reduce interruptions — configure them in *System → Interception Rules* / per-agent approval policies.
- A pending approval pauses the affected intent, not necessarily the whole task.

## Sandbox and network isolation

Tasks run in per-task worker containers:

- `ARTEX_SANDBOX=required` enforces the isolation self-test; a worker that cannot prove isolation refuses to run.
- Workers have no direct internet access. Egress goes through an audited proxy whose allow-list is derived from the task scope; every request is recorded in the egress audit.
- Task traffic is captured so findings can bind evidence to concrete HTTP requests.

## Monitoring a task

The task detail page has tabs for:

- **Sessions** — live planner/worker LLM sessions.
- **Coverage graph** — the exploration graph of discovered assets.
- **Findings** — confirmed findings as they appear.
- **Traffic** — everything the agents sent.
- **Report** — the generated report (when available).

## Worker concurrency

The concurrent worker count is set in **System → System Settings** and applies to tasks started after the change. A count of **1** serializes agent work; **2+** lets the planner explore in parallel. Workers consume LLM tokens — size it against your provider's rate limits.
