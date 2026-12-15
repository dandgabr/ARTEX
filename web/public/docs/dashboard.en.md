# Dashboard

Use the **Dashboard** (**Overview → Dashboard**) to monitor active engagements, token consumption, discovered assets, HTTP traffic health, and runtime status from a single view.

![ARTEX Dashboard metrics and telemetry](/docs/images/{{locale}}/dashboard.webp)

[Open Dashboard](/dashboard "cta")

## Check live engagement posture

The top summary row gives an immediate snapshot of console activity:

- **Active tasks** — how many engagements are currently planning or running, with direct links into each task.
- **Asset nodes** — total discovered root domains, subdomains, IPs, apps, services, and endpoints.
- **Traffic exchanges** — count of HTTP requests and responses recorded by the proxy.
- **Token usage** — input, output, and cache-read token volume across tasks, plus a daily trend chart.

> [!TIP]
> If **Token usage** climbs quickly while **Active tasks** shows stalled progress, open the active task's sessions and check for repeated tool failures or an undersized local context window.

## Inspect findings and task activity

Use the middle panels to prioritize operator attention:

1. Check the **Findings** breakdown by severity (**Critical**, **High**, **Medium**, **Low**, and informational) and jump straight into high-impact items in [Findings](/function/findings).
2. Review the **Tasks** list to spot tasks waiting on approvals, paused runs, or recently completed engagements ready for reporting.
3. Check **Asset distribution** to verify whether discovery matches the expected attack surface for your scope.

## Monitor traffic and system status

The lower panels expose operational health without leaving the overview:

- **Traffic status codes** and **Recent requests** — spot spikes in `403`/`429` (WAF blocking or rate limiting) or `5xx` responses on target hosts.
- **System status** — verify **Traffic capture** state and the **Active model** currently serving agent turns.

> [!NOTE]
> Dashboard metrics refresh automatically while the browser tab is visible. Switch to **Administration → Logs** ([Open Logs](/system/logs "cta")) when you need container-level error traces.

## Related guides

- [Tasks](/help?topic=tasks) — control task lifecycle, concurrency, and scope.
- [Findings](/help?topic=findings) — triage and verify vulnerabilities shown in the severity summary.
- [Logs, telemetry and system settings](/help?topic=logs-settings) — tune worker concurrency and inspect runtime logs.
