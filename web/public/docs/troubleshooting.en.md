# Troubleshooting

Common problems, their causes and what to do about them.

## Task will not start

| Symptom | Likely cause | What to do |
| --- | --- | --- |
| Task stuck in Planning | No healthy LLM profile | Check **System → LLM**: test the active profile, look at health/circuit state, fix the key or switch profile. |
| "No workers available" | Worker concurrency is 0 or the runner is down | Set concurrency ≥ 1 in **System → System Settings**; check the `artex-runner` container is running. |
| Task fails immediately at start | Sandbox isolation self-test failed | See the next section. |
| Nothing happens after creation | Planner waiting on LLM responses | Check **Operations → LLM Recording** for failed calls and errors. |

## Sandbox and isolation errors

- The worker refuses to start with an isolation error: the container cannot prove it is sandboxed. Common causes on Docker Desktop (Windows/macOS): missing overlay. Use the desktop compose overlay (`docker-compose.desktop.yml`) so the isolation self-test holds.
- `ARTEX_SANDBOX=required` is the safe default — do not disable it to "make it work"; investigate the runtime instead.

## Egress blocked

- Workers have no free internet access by design. If an agent says it cannot reach a target: confirm the target is **in scope**; only approved scope entries grant egress.
- Check the egress audit under the task's data directory (`data/egress-audit`) to see what was blocked and why.
- Approve the necessary scope entries (or interception rules) and resume the task.

## No findings yet

- Scope too narrow: the agents may have nothing reachable to test. Review scope entries.
- Approvals pending: check the task detail page and **System → Approval Records** for paused intents.
- Check the **Coverage graph** tab — if exploration stopped early, look at the planner sessions for the reason.

## Report is stale

- Evidence changed after the report was generated (a retest, a new capture). Regenerate the report to pull in the current evidence — it is never updated silently.

## Collecting diagnostics for a bug report

Before opening an issue, gather:

1. **ARTEX version** — shown in the server log at startup (`version x.y.z · linux/arm64 · go1.x · listening on :8787`).
2. **How it was installed** — Docker Compose, systemd or release binary.
3. **Logs** — from the **System → Logs** page, or `docker compose logs artex artex-runner` around the time of the failure. Include the full window, not just the last line.
4. **What you expected vs. what happened**, and the task/settings involved (scope, worker concurrency, LLM profile).
5. **Do not paste secrets or unredacted traffic** into public issues — review logs first; they can contain captured credentials from the tested targets.

## Where to get help

- Bug reports and feature requests: the project's GitHub issue tracker.
- Configuration questions: check the other topics first — [Tasks](/help?topic=tasks), [Findings](/help?topic=findings), [Reports](/help?topic=reports), [System configuration](/help?topic=system-configuration).
