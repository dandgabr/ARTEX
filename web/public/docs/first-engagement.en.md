# Run your first task

With a healthy LLM profile active, you are ready to launch an authorized engagement, watch the planner and workers operate, approve gated actions, and export a report.

![Tasks list and lifecycle view](/docs/images/{{locale}}/tasks.webp)

## 1. Create a scoped task

1. Open **Engagements → Tasks** ([Open Tasks](/function/tasks "cta")).
2. Click **New task** and give the engagement a clear name.
3. Define the **Test scope** with only the exact authorized targets (domains, hosts, or CIDRs), for example:

```text
app.staging.example.test
api.staging.example.test
10.20.30.0/24
```

4. Add concise **final verifiable goals** (for example, "Verify authentication boundaries on `/api/v1` and check for exposed admin routes").
5. Create and start the task.

> [!TIP]
> Start with a narrow scope. Tight scopes keep workers focused, reduce token usage, and minimize blocked egress requests.

## 2. Follow execution and handle approvals

Open the task detail page to monitor progress in real time:

1. Watch the **Planner** break your goals into intents and dispatch isolated **Workers**.
2. Inspect live sessions, discovered assets, and captured HTTP traffic as probes run.
3. If an action triggers a guardrail or requests an out-of-scope host, review and **Approve** or reject it in the task view or under **Guardrails → Approval Records** ([Open Approval Records](/system/intercept/approvals "cta")).

> [!NOTE]
> A pending approval pauses only the affected intent. Other independent intents continue running.

## 3. Review findings and export the report

1. Open **Engagements → Findings** ([Open Findings](/function/findings "cta")) or the task's **Findings** tab to inspect confirmed issues and their bound HTTP evidence.
2. Adjust severity or reject any finding you do not want in the deliverable.
3. Open **Engagements → Workspace** ([Open Workspace](/function/workspace "cta")) or the task's **Report** tab to generate and export the final report.

## Next steps

- Learn task states, `network_access` requests, and scanner User-Agents in [Tasks](/help?topic=tasks).
- Understand evidence binding, retests, and CVE/GHSA triage in [Findings](/help?topic=findings).
- Customize and export deliverables in [Workspace and reports](/help?topic=workspace-reports).
