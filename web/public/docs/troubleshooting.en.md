# Troubleshooting

Symptom-to-fix reference for LLM profiles, stalled tasks, self-hosted local models, egress/proxies, browser automation, and log diagnostics.

[Open Logs](/system/logs "cta") [Open System Settings](/system/settings "cta") [Open LLM](/system/llm "cta")

## LLM and provider errors

| Symptom | Likely cause | Fix |
| --- | --- | --- |
| Task stays in **Planning** and never dispatches workers | No healthy LLM profile, invalid API key, or provider circuit breaker is open | Open **System → LLM**, run a health test on the active profile, inspect the circuit state, fix credentials, or switch to a failover profile. |
| `401 Unauthorized` or `403 Forbidden` in LLM calls | Expired, revoked, or wrong-provider API key; wrong protocol (Anthropic vs OpenAI-compatible) | Re-enter the key in **System → LLM** and verify the base URL and protocol match the provider. |
| Frequent `429` rate limits or slow turns | Too many concurrent workers sharing one rate-limited key | Lower **Work concurrency** in **System → System Settings** or add secondary profiles to your failover pool. |
| Nothing happens after task creation | Planner waiting on failing or timing-out LLM requests | Inspect **Operations → LLM Recording** (`/function/llm-records`) for exact HTTP status codes and error bodies. |

## Stuck or non-starting tasks

| Symptom | Likely cause | Fix |
| --- | --- | --- |
| "No workers available" | Worker concurrency is `0` or the `artex-runner` container is down | Set **Work concurrency** ≥ 1 in **System → System Settings** and verify `artex-runner` is healthy (`docker compose ps`). |
| Task fails immediately at start with an isolation error | Worker container failed the sandbox isolation self-test (common on Docker Desktop for macOS/Windows without the overlay) | Start with the desktop compose overlay (`docker-compose.desktop.yml`). Keep `ARTEX_SANDBOX=required` enabled. |
| Workers pause mid-task with no new findings | Pending human-in-the-loop approvals blocking gated commands or targets | Open **System → Approval Records** (`/system/intercept/approvals`) or the task detail view and allow/deny pending requests. |
| Exploration stops early with zero findings | Task scope is too narrow, unreachable, or blocked by a global asset rule | Review task scope in [Tasks](/help?topic=tasks), check [Asset interception](/help?topic=asset-interception), and inspect the task's **Coverage graph**. |
| Report marked **Stale** | Evidence changed after report generation (retest or newly bound traffic) | Regenerate the report from [Workspace and reports](/help?topic=workspace-reports) — reports are never overwritten silently. |

## Self-hosted and local models (four silent blockers)

On self-hosted models (Ollama, vLLM, `llama-server`, LM Studio), four misconfigurations fail **without an error message**: findings appear, goals stay open, and the task runs until timeout because `prove_goal` requires verified evidence.

| Symptom | Likely cause | Fix |
| --- | --- | --- |
| Findings reported, `prove_goal` keeps refusing, goals stay open until timeout | **1. Traffic capture is off** (`traffic_capture` is off by default; HTTP findings need verified captured traffic to prove a goal) | Enable **Traffic capture** in **Administration → System Settings**. |
| Traffic is captured, but web findings still have no bound traffic for `prove_goal` | **2. Automatic agent traffic binding is off** (`agent_traffic_binding` is off by default, hiding the binding tool and traffic fields of `report_finding`) | Enable **Automatic agent traffic binding** in **Administration → System Settings**. |
| Context overflow errors from the model server or long stalls after many turns | **3. `context_window_k` left at `0`** (ARTEX defaults `0` to a `200K` window, so models served at `128K` or less overflow before compaction starts) | Set **Context window** on the profile in **System → LLM** slightly below the served window (for example, `120` for a `128K` server). |
| Many intents hit their time limit while the model server queues requests | **4. Too few parallel slots on the model server** (ARTEX issues roughly `workers + 3` concurrent model calls) | Increase server concurrency slots (for example, `llama-server --parallel 5` for 2 workers) or reduce **Work concurrency**. |
| Facts quote tool output but never count as proof | Running an older build before `#1098` where small models omit `confidence` on `record_fact` | Upgrade ARTEX so tool-backed facts default to `observed` automatically. |

> [!TIP]
> To confirm a run finished **by proof**, check that every met goal names a proving finding or fact, web findings carry bound traffic with role `proof`, and most `prove_goal` calls in task activity were accepted rather than refused.

## Proxy, egress and sandbox

| Symptom | Likely cause | Fix |
| --- | --- | --- |
| Agent reports it cannot reach the target | Target is outside the task's authorized scope or blocked by [Asset interception](/help?topic=asset-interception) | Confirm the host/CIDR is in scope, inspect `data/egress-audit` under the task data directory, approve the scope entry if authorized, and resume. |
| CLI tools ignore the configured SOCKS5 **Global proxy** | **Traffic capture** is off, so tools must honor `ALL_PROXY` themselves | Enable **Traffic capture** in **Administration → System Settings** so the MITM proxy dials the upstream SOCKS5 proxy transparently. |
| S3 archive upload rejected | Bucket SSE mode or KMS ARN does not match `ARTEX_ARCHIVE_S3_SSE` / `ARTEX_ARCHIVE_S3_KMS_KEY_ID`, or endpoint returns HTTP redirects | Match bucket default encryption, use the final HTTPS endpoint without redirects, and test with `go run ./cmd/artex-archive-check`. |

> [!WARNING]
> Never disable `ARTEX_SANDBOX=required` to bypass an isolation error — fix the container runtime or compose overlay instead.

## Browser automation

| Symptom | Likely cause | Fix |
| --- | --- | --- |
| Headless browser fails to launch or crashes immediately | Insufficient shared memory (`/dev/shm`) or missing Chromium sandbox capabilities in the runner container | Ensure `artex-runner` has adequate memory/shm allocation and inspect runner logs for Chromium stderr output. |
| TLS certificate errors inside browser sessions | Traffic capture MITM CA certificate not trusted by the browser context | Restart the task after toggling **Traffic capture** so the worker environment and browser context pick up the current MITM CA. |
| SPA navigation loops back to login | Session cookies expired or CSRF/anti-bot token rotated mid-run | Open **Operations → Browser** (`/function/browser`), inspect the live session/DOM screenshot, and refresh credentials or guide the agent via [Chat](/help?topic=chat). |

## Diagnostics via logs

Collect the following before escalating or opening an issue:

1. **ARTEX version** — logged at startup (`version x.y.z · linux/arm64 · go1.x · listening on :8787`).
2. **Live and historical logs** — filter by `error` or `warn` in **Administration → Logs**, or run:

```bash
docker compose logs --since 30m artex artex-runner
```

3. **Context size telemetry** — check token growth and cache hit ratio per worker/model:

```bash
curl -H "Authorization: Bearer $ARTEX_TOKEN" \
  "https://artex.example.com/api/llm/context/summary?days=7&top=10"
```

> [!WARNING]
> Review logs before sharing them publicly. Backend logs and traffic captures can contain credentials, session cookies, or sensitive target data.
