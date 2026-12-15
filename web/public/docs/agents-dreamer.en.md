# Agents and Dreamer

Customize planner and worker personas, bind models, tools, skills and MCP servers in **System → Agent**, and optionally enable per-task **Dreamer** background consolidation.

![Agents configuration](/docs/images/{{locale}}/agents.webp)

[Open Agent](/system/agents "cta")

## Configuring agents

Each agent entry in **System → Agent** controls a distinct role in an engagement (such as the planner, worker, or specialized agents):

1. Select an agent from the **Agent list** or create a new one.
2. **Model binding** — Leave set to **Follow active profile** to inherit the task or global LLM profile, or pin a dedicated profile from [LLM profiles and local models](/help?topic=llm-profiles).
3. **Built-in tools, Skills and MCP visibility** — Check the built-in tools, [Skills](/help?topic=skills) and [MCP servers](/help?topic=mcp) this agent is allowed to see. Tools linked to a skill remain hidden until that skill is loaded.
4. **System prompt and approval policy** — Adjust persona instructions and choose how tool calls interact with [Interception rules](/help?topic=interception-rules) and human approval.

> [!NOTE]
> Model and visibility changes take effect on new runs and sessions. Running workers keep the configuration snapshot they started with.

## Dreamer background consolidation

**Dreamer** is an optional, per-task background pass that reviews recent task activity and promotes missed observations or follow-up leads into the task's exploration graph. It is **off by default**.

### How Dreamer works

- **Cadence and limits** — One sequential worker per server checks once per minute for started, running, unpaused, unqueued tasks. A PostgreSQL lease prevents duplicate processing across servers. Each task waits at least **5 minutes** between passes, with a cap of **48 attempts per database day** (restarting or toggling the switch does not reset the daily budget).
- **Bounded, sanitized input** — Each pass reads up to **20** unprocessed activity records and up to **4** recent facts, stripping stored task credentials and common secret patterns before calling the model. A credential-read failure fails closed.
- **No tools, isolated ledger** — Dreamer sends a single tool-less completion (2-minute deadline, 4096-token output request) using the task's stored LLM profile (or the global profile when the task has none) with no automatic failover. Token usage is tracked in a separate Dreamer ledger.
- **Candidate write-back** — When a batch is published, each candidate is promoted atomically into the exploration graph with `origin: dreamer` and priority `5`:

| Candidate kind | Write-back in exploration graph |
| --- | --- |
| `candidate_fact` | Fact node (`inferred` / `unverified`) carrying evidence quotes |
| `relation` | Fact node linking `from_fact_id` and `to_fact_id` |
| `advice` | Open intent node tracing to the task's origin fact |

> [!WARNING]
> Enabling Dreamer allows it to add unverified facts and open intents to the task **without per-candidate approval**. These nodes appear in `graph_overview` and `list_facts` and can steer later planner and worker steps.

### Enabling or disabling Dreamer on a task

Open a task in [Tasks](/function/tasks "cta") and switch to its Dreamer tab:

1. Toggle **Enable Dreamer for this task** and save. Opening the tab only reads the current state.
2. Click **Reload** at any time to refresh daily attempts, token totals (`input` / `output`), last completion time and candidate batches.
3. Turn the switch off and save to stop new additions. Disabling Dreamer invalidates the active lease and leaves existing candidates, facts and intents intact.

Dreamer settings also expose an authenticated REST endpoint using optimistic concurrency (`revision`):

```bash
# Read current setting and revision
curl -sS -H "Authorization: Bearer $ARTEX_TOKEN" \
  "http://127.0.0.1:8787/api/tasks/42/dreamer/settings"

# Enable Dreamer using the revision returned above
curl -sS -X PUT -H "Authorization: Bearer $ARTEX_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"enabled":true,"revision":"0"}' \
  "http://127.0.0.1:8787/api/tasks/42/dreamer/settings"
```

A stale revision returns HTTP `409` so concurrent edits never overwrite each other silently. Pausing or stopping a task cancels any in-flight Dreamer pass.
