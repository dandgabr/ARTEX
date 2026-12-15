# LLM profiles and local models

Configure model providers, failover pools and per-profile limits in **System → LLM**, and verify the four settings required for self-hosted models to finish tasks by proof.

![LLM profiles configuration](/docs/images/{{locale}}/llm.webp)

[Open LLM](/system/llm "cta")

## Creating and switching profiles

1. Open **System → LLM** and add a profile for Anthropic, an OpenAI-compatible endpoint, or a local server (`llama-server`, vLLM, Ollama, LM Studio).
2. Set the **Base URL**, **API key** (if required by your endpoint) and **Model** identifier.
3. Set **Context window (K)** to the model's usable context size in thousands of tokens (slightly below the server's served window). Leave **Max output tokens** at `0` to use the server default, or raise it if a reasoning model truncates mid-thinking.
4. Click **Test connection** to confirm the endpoint responds before activating the profile.
5. Activate the profile globally, or bind it to a specific agent in [Agents and Dreamer](/help?topic=agents-dreamer).

> [!TIP]
> Reserve expensive frontier profiles for a single agent (such as the planner) by marking the profile as excluded from failover targets. Other agents will not burn through its quota when their own provider fails.

## Failover pools and worker rotation

Under **LLM Pool · Failover**, ARTEX supports two multi-profile strategies:

- **Ordered failover** — Workers share the active profile and switch to the next healthy profile in the pool after quota exhaustion or repeated provider failures.
- **Multi-LLM worker rotation** — Distributes concurrent workers across healthy profiles to spread rate limits.

Use **Test connection** on every profile in the pool so failover never lands on an unverified endpoint.

## Checklist: 4 silent blockers on local models

ARTEX closes task goals by proof: `prove_goal` only accepts a finding or fact backed by verified evidence. On hosted frontier models the defaults usually work, but on self-hosted models four settings fail **without an error message** — findings appear, goals stay open and the task ends on timeout.

Verify all four before launching your first local-model engagement:

- [ ] **1. Traffic capture (`traffic_capture`) enabled** — `prove_goal` closes a goal with an HTTP finding only when verified captured traffic is bound to it. Capture is off by default; enable it in [System Settings](/system/settings "cta") (`traffic_capture`).
- [ ] **2. Automatic agent traffic binding (`agent_traffic_binding`) enabled** — When off (the default), agents never see the binding tool or the traffic fields of `report_finding`, so web findings cannot attach the `proof` exchange. Enable **Automatic agent traffic binding** in **System → System Settings** (note that it consumes extra tokens).
- [ ] **3. Context window (`context_window_k`) explicitly set** — Leaving `context_window_k = 0` makes ARTEX assume a **200K** window for compaction. A local model served at 128K or less will overflow before compaction triggers. Set **Context window (K)** slightly below the served window (for example, `120` for a 128K context).
- [ ] **4. Enough parallel slots on the model server** — ARTEX makes roughly `workers + 3` concurrent model calls (workers plus planner and main agent). Too few slots cause requests to queue until intents hit their time limit. For 2 workers, configure at least **5 parallel slots**.

```bash
# Example: llama-server with 5 parallel slots and 128K context per slot
llama-server \
  --model /models/your-model.gguf \
  --host 0.0.0.0 --port 8080 \
  --parallel 5 \
  --ctx-size 655360
```

> [!WARNING]
> Prompt instructions alone (telling a small local model to bind traffic or label confidence) are unreliable. Enforce the four settings above at the platform and server level.

## Verifying a local-model run

Do not rely on task completion status alone:

| Symptom | Likely cause |
| --- | --- |
| Findings reported, `prove_goal` keeps refusing, goals stay open until timeout | `traffic_capture` or `agent_traffic_binding` is off |
| Context overflow errors or long stalls after many turns | `context_window_k` left at `0` on a model with a smaller window |
| Intents hit their time limit while the server queues requests | Too few parallel slots for `workers + 3` concurrent calls |

Check the task's goals and activity log: each met goal should cite its proving finding or fact, and web findings should carry bound traffic with role `proof`. See [Troubleshooting](/help?topic=troubleshooting) if provider calls still fail.
