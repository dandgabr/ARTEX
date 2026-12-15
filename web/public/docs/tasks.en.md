# Tasks

A task represents one authorized engagement: a strict scope, optional verifiable goals, and the planner and worker agents that execute the test inside isolated sandboxes.

![Tasks management view](/docs/images/{{locale}}/tasks.webp)

[Open Tasks](/function/tasks "cta")

## Manage the task lifecycle

| State | Meaning |
| --- | --- |
| Created | Task exists; the planner has not started yet. |
| Planning | Planner decomposes goals into intents and builds the execution plan. |
| Running | Workers execute intents in isolated sandboxes. |
| Paused / Blocked | Waiting on operator approval, a failed dependency, or a planner decision. |
| Done | Terminal state; ready for report generation. |

Use **Pause** and **Resume** on the task detail page at any time. Pausing halts new execution while preserving sessions, captured traffic, and findings. Adding or editing a final verifiable goal notifies the planner and can revive a completed task.

## Handle explicit `network_access` requests

Workers cannot reach hosts outside the approved **Test scope**. When an agent discovers a related host it needs to contact, it calls `network_access` to record the intent without performing DNS resolution or opening a connection:

```json
{
  "host": "api.example.com",
  "reason": "Inspect OAuth token endpoint referenced by login page"
}
```

The platform returns one of three outcomes:

- `in_scope` — already covered by the task's approved scope (runtime checks and runner rules still apply when the connection is made).
- `approval_pending` — creates an unapproved **Test scope** row; the agent waits or continues independent work instead of polling.
- `denied` — blocked by an asset block rule or runner hard-deny, even if the task target gate is disabled.

To approve a pending host:

1. Open the task and go to **Overview → Test scope**.
2. Add the exact domain or IP to upgrade the pending row to approved. Approved grants are task-wide, cover all ports, and include subdomains.
3. ARTEX refreshes approved scope before subsequent sandbox commands and dials.

> [!WARNING]
> Revoking a scope entry applies to subsequent operations, not already-open connections. Click **Pause** on the task if you need immediate cutoff.

## Configure custom scanner User-Agents (`task_user_agents`)

For engagements where a SOC, IR team, or WAF operator needs to correlate authorized traffic in logs, opt in to a stable ARTEX User-Agent per task in `config.json`:

```json
{
  "task_user_agents": {
    "123": {
      "origins": ["https://shop.example.test"],
      "reference": "FS-17"
    },
    "456": {
      "origins": ["http://status.example.test:8080"]
    }
  }
}
```

- Keys are existing positive integer task IDs (no leading zeros). Restart ARTEX after editing `config.json`; entries whose task ID does not exist at startup are ignored for that process.
- `origins` must list exact `scheme://host[:port]` entries (no wildcards, paths, queries, fragments, or credentials).
- `reference` is optional (1–64 ASCII letters, digits, `.`, `_`, or `-`). Task `123` sends `ARTEX-Assessment/1.0 (engagement=FS-17)`; task `456` sends `ARTEX-Assessment/1.0`.
- Phase 1 applies to ARTEX HTTP custom-tool requests (and retains the label only while redirects stay on the initial origin). Explicit per-request `User-Agent` headers take precedence.

> [!IMPORTANT]
> Treat the User-Agent as correlation metadata only — never use it alone as a WAF allowlist or proof of authorization. Keep confidential ticket IDs, credentials, and personal data out of `reference`.

## Correlate engagement traffic with WAF logs

Compare your exported run record against defender receiver logs offline using Python 3.9+:

```bash
python3 scripts/assessment_waf_check.py docs/examples/assessment-run.json docs/examples/assessment-waf-events.json
```

Pass `--check-required-ua` when a program requires an exact User-Agent, or `--task-manifest /path/to/manifest.json` (format v3 archive) to attribute corroborated public `X-Request-ID` events back to a task.

## Tune worker concurrency

Set concurrent worker count in **Administration → System Settings** ([Open System Settings](/system/settings "cta")). The setting applies to tasks started after the change: `1` serializes execution; `2+` runs intents in parallel against your LLM rate limits.

## Related guides

- [Run your first task](/help?topic=first-engagement) — minimal walkthrough from scope to report.
- [Approval records](/help?topic=approval-records) — review and audit operator decisions.
- [Sandbox and egress control](/help?topic=sandbox-egress) — how container isolation and egress proxy mediation work.
