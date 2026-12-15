# Logs, telemetry and system settings

Use **Administration → Logs** to inspect live runtime activity, **Administration → System Settings** to tune global behavior, and environment variables to configure LLM context telemetry and S3 task archive storage.

[Open Logs](/system/logs "cta") [Open System Settings](/system/settings "cta")

## System logs

![System logs console](/docs/images/{{locale}}/logs.webp)

**Administration → Logs** streams backend logs over Server-Sent Events (`/api/logs/stream`) and lets you page backward into persisted history (`/api/logs/history`).

- **Filter (text / tag)…** — match substrings in the log message or subsystem tag (for example, `engine`, `planner`, `work#1`, `guard`, `tgbot`).
- **Severity buttons** — toggle between **All**, `info`, `warn`, and `error`.
- **Pause / Clear** — freeze auto-scroll while investigating a spike, or clear the local viewport.
- **Load older logs** — fetch earlier batches stored before the live ring buffer.

> [!TIP]
> When diagnosing a blocked command or egress refusal, filter by `guard` or the worker tag (such as `work#1`) to isolate the exact rule or scope mismatch.

## System settings

![System settings console](/docs/images/{{locale}}/settings.webp)

Open **Administration → System Settings** to adjust runtime switches:

| Setting | Purpose |
| --- | --- |
| **Traffic capture** | Routes all agent HTTP traffic through the recording MITM proxy and injects `traffic_search` / `traffic_get` tools. Off by default; required for provable HTTP findings. |
| **Automatic agent traffic binding** | Lets the report agent search and bind captured HTTP exchanges automatically when creating findings (off by default; increases token usage). |
| **Traffic retention** | Deletes recorded HTTP traffic older than `N` days (`0` keeps forever). Bound finding evidence copies are preserved; click **Prune now** to run immediately. |
| **Work concurrency · worker agent count** | Concurrent worker agents per task (default `3`). Applies to newly started tasks. |
| **Global proxy** | Routes target traffic through an `http`, `https`, or `socks5` proxy. With traffic capture on, acts as the MITM upstream so even tools ignoring `ALL_PROXY` honor SOCKS5. |
| **Operation constraint injection** | Toggles injecting task allow/deny constraints into the **planner** and **worker** prompts (both on by default). |
| **Web search** | Master switch and provider selection (`DuckDuckGo`, `Brave`, `Tavily`, `Keenable`, or `DeepSeek`) with optional dedicated egress proxy and **Test search**. |
| **Noise profile / DNSLog / SSRF verification** | Controls scanning aggressiveness, Interactsh OOB callback settings, and SSRF verification probes. |
| **Custom scripts · Python interpreter** | Explicit path to a Python binary or venv for custom script tools (auto-detected when empty). |
| **Experimental features** | Toggles `noa context compaction` (replaces built-in compaction for new runs). |
| **Chat input send key binding** | Browser-local shortcut preference (stored in `localStorage`, not synced across browsers). |

## LLM context telemetry

Size-only per-call context telemetry (`ARTEX_CONTEXT_TELEMETRY`) is **on by default**. It records byte lengths, message/tool counts, and token usage in the `llm_context` PostgreSQL table without storing prompt or tool bodies.

Query the aggregated summary (admin JWT required):

```bash
curl -H "Authorization: Bearer $ARTEX_TOKEN" \
  "https://artex.example.com/api/llm/context/summary?days=30&top=20"
```

- **Disable telemetry**: set `ARTEX_CONTEXT_TELEMETRY=0` (or `false`, `off`, `no`) and restart ARTEX.
- **Purge old rows**:

```sql
DELETE FROM llm_context WHERE ts < now() - interval '30 days';
```

- **Worker cache prefix split**: `ARTEX_CACHE_PREFIX` is **on by default** so sibling workers in the same task share a cacheable static system-prompt prefix (`System[0]` before `DynamicBoundary = 1`). Set `ARTEX_CACHE_PREFIX=0` to revert to the legacy unsplit prompt.

## Task archive storage (S3)

Task archives use local disk by default. To move cold `.tar.zst` task packages to an S3-compatible bucket while keeping **Archive**, **Restore**, and **Delete** in the UI, configure these server environment variables and restart ARTEX:

```dotenv
ARTEX_ARCHIVE_STORAGE=s3
ARTEX_ARCHIVE_S3_ENDPOINT=https://s3.us-east-1.amazonaws.com
ARTEX_ARCHIVE_S3_REGION=us-east-1
ARTEX_ARCHIVE_S3_BUCKET=your-artex-archives
ARTEX_ARCHIVE_S3_PREFIX=artex/tasks
ARTEX_ARCHIVE_S3_SSE=AES256
```

- **Encryption**: `ARTEX_ARCHIVE_S3_SSE` supports `AES256` (SSE-S3, default) or `aws:kms` (SSE-KMS, with optional full ARN in `ARTEX_ARCHIVE_S3_KMS_KEY_ID`). ARTEX verifies encryption metadata via `HEAD` and performs a full SHA-256 readback before removing local files.
- **Credentials**: Uses the AWS SDK default credential chain (EC2/ECS roles, shared profiles) or dedicated `ARTEX_ARCHIVE_S3_ACCESS_KEY_ID` / `ARTEX_ARCHIVE_S3_SECRET_ACCESS_KEY` overrides. ARTEX strips archive credential variables from the process environment at startup so agent shells and MCP servers never inherit them.
- **Path-style endpoints**: Set `ARTEX_ARCHIVE_S3_PATH_STYLE=true` for MinIO or path-style S3 servers.

Verify live bucket permissions (upload, verify, download, delete) before archiving production tasks:

```bash
go run ./cmd/artex-archive-check
```

> [!IMPORTANT]
> S3 archive storage is task cold storage, not a full-installation backup. Always back up PostgreSQL, the local `data/` directory (including `data/archives/tasks/.remote` cleanup journals), and your encryption keys/roles.

## Next steps

- Inspect live worker metrics on the [Dashboard](/help?topic=dashboard).
- Diagnose runtime errors using [Troubleshooting](/help?topic=troubleshooting).
- Manage task artifacts and deliverables in [Workspace and reports](/help?topic=workspace-reports).
