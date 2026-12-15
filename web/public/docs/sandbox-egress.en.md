# Sandbox and egress control

ARTEX isolates task execution from the privileged control plane using per-task Docker workers, a scoped egress proxy with DNS pinning, and strict separation between operator-approved scope and agent-discovered coverage.

[Open Interception Rules](/system/intercept "cta")

## Architecture and trust boundaries

With `ARTEX_SANDBOX=required` (the default), ARTEX splits responsibilities across four components:

```text
artex (panel: API, UI, DB, LLM keys, no docker.sock)
   │  Bearer ARTEX_RUNNER_TOKEN (internal runner-net)
   ▼
artex-runner (:8789, sole holder of /var/run/docker.sock)
   ├── artex-worker-<id>   (uid 10001, read-only rootfs, /workspace:rw only)
   │      │  per-task internal:true network (artex-task-<id>)
   │      ▼
   └── artex-egress-<id>   (HTTP CONNECT :3128, SOCKS5 :1080, DNS pinning)
          │  egress-net (and capture-net when traffic capture is on)
          ▼
       approved target  +  /app/data/egress-audit/<id>/egress.jsonl
```

1. **Panel (`artex`)** — Runs the API, UI, scheduler, LLM loop and DB-only tools. It never mounts `/var/run/docker.sock` and refuses to fall back to local execution when `artex-runner` is unavailable.
2. **Runner (`artex-runner`)** — The only service mounting the Docker/Podman socket, authenticated on every endpoint with `ARTEX_RUNNER_TOKEN`. It creates and cleans up one worker and one egress proxy per task.
3. **Worker (`artex-worker-<id>`)** — Runs as `10001:10001` with `--read-only`, `--cap-drop ALL`, `--security-opt no-new-privileges:true`, `--pids-limit 512`, `--cpus 2`, default `--memory 2g` (configurable via `ARTEX_WORKER_MEMORY_MIB` from `512` to `32768`), bounded `tmpfs` on `/tmp` and `/home/exec`, and mounts only `/app/data/tasks/<id>:/workspace:rw`. It attaches **only** to the internal network `artex-task-<id>` (no default route).
4. **Egress proxy (`artex-egress-<id>`)** — Mediates all worker HTTP/HTTPS CONNECT (`:3128`) and SOCKS5 (`:1080`) connections, resolves DNS itself with pinning (eliminating DNS rebinding windows), and writes tamper-proof JSONL logs to `/app/data/egress-audit/<id>/egress.jsonl`, which the worker cannot read or modify.

> [!IMPORTANT]
> Isolation is **per task**, not per logical worker or command. Concurrent Bash calls inside the same task share one container and `/workspace`. A command timeout or broken stream removes the worker container (terminating all concurrent commands and detached children in that task) while preserving `/workspace` for the recreated worker.

## Default-deny egress and never-lists

A task with no operator-approved scope has **zero** outbound network access. The egress proxy evaluates rules in order:

1. **Unconditional never-list (`ARTEX_NEVER_CIDRS`)** — No scope can open loopback, unspecified addresses, link-local (`169.254.0.0/16`, `fe80::/10`), cloud metadata endpoints (`169.254.169.254`, `168.63.129.16`, `100.100.100.200`, `fd00:ec2::254`, `fd20:ce::254`), management overlay ranges (`100.64.0.0/10`, `fd7a:115c:a1e0::/48`), Docker bridge gateways, or the `egress-net`, `capture-net` and task subnets (including mapped/NAT64 forms).
2. **Explicit deny rules** — Global asset blocks and task-level `action=block` rules (`exact_domain`, `domain_suffix`, `fuzzy_domain`, `exact_ip`, `cidr`) are checked **before** allowlists and against resolved IPs. Malformed rules fail closed.
3. **Allowlist** — Operator-approved domain suffixes and explicit CIDRs. Private RFC1918 and non-public IPv6 ranges remain denied unless explicitly authorized by an operator CIDR grant.

### Scope drift prevention (`approved_by_operator`)

Only operator-controlled actions set `approved_by_operator = true` and grant worker egress:

| Source | Grants worker egress? |
| --- | --- |
| Operator-selected companies at task creation, Task Scope UI/API (`POST /api/tasks/{id}/scope`), operator retarget, or task allow rules | **Yes** |
| Agent-added scope (`add_task_scope`) or auto-discovered assets (`insert_assets`) | **No** (coverage-only) |
| Approving a target-gate prompt (manually or via Turbo mode) | **No** (clears only the tool-call gate) |

> [!WARNING]
> Approving a pending target-gate request in [Approval records](/help?topic=approval-records) clears only the tool-call gate. To let the worker reach a new host, add and approve it in **Task Scope** on the task page. Every proxy `HTTP 403` denial states this explicitly.

## Panel tools, traffic capture and Nmap

- **Panel-side `WebFetch`, native HTTP and shared browser** — These run outside the worker container and enforce the same task `EgressPolicy` on every URL, redirect hop and pinned dial. When traffic capture is on, `WebFetch` and recording-proxy HTTP calls pin their upstream connection back through the task policy so DNS rebinding cannot bypass it.
- **Worker traffic capture** — When `traffic_capture` is enabled, `artex-egress-<id>` chains allowed HTTP(S) requests through the panel's recording proxy (`artex:8788` over `capture-net`) with a per-startup capture token, and the recording proxy hands the upstream dial back to the egress proxy's direct leg (`:3129`). If the recording proxy is unreachable, requests fail with `502` rather than bypassing capture. SOCKS5 traffic is enforced by the proxy but not recorded.
- **Nmap shim** — Because workers have no default route, `/usr/local/bin/nmap` is a TCP-connect shim over SOCKS5 through `artex-egress-<id>`. Raw SYN, UDP, ICMP, `-sV`, `-sC` and `-O` are refused; non-open ports report `inconclusive` because proxy denials and closed ports are indistinguishable.
- **Finding retests** — Each retest gets a temporary worker, proxy and workspace (`tasks/retest-<conversation-id>`) inheriting the source task's current operator-approved scope, and cleans up the containers when finished.

## Inspecting enforced egress and known boundaries

Open the task's **Overview** tab and check the **Task egress** card (backed by `GET /api/tasks/{id}/egress`) to inspect the active sandbox mode, the exact `domains` and `cidrs` handed to `artex-egress-<id>`, and recent entries from `egress.jsonl`.

Keep these architectural boundaries in mind when auditing an engagement:

- **Opaque tunnels vs. URL indexing** — `egress.jsonl` logs connection metadata (`task`, `time`, `host`, `port`, resolved IP, protocol, decision, bytes). CONNECT and SOCKS5 entries do not index full URLs; enable [Traffic capture](/help?topic=traffic-proxy) when you need full HTTP request/response evidence.
- **Secondary remote hops** — Neither Docker nor the egress proxy controls a remote target's outbound network (for example, if allowed target A makes an SSRF request to B).
- **Degraded mode (`ARTEX_SANDBOX=off`)** — Opt-in for local development only. Logs a startup warning banner and stamps `sandbox=off` into task event logs. Never use it in shared or untrusted environments.

See [Tasks](/help?topic=tasks) and [Asset interception](/help?topic=asset-interception) for configuring scope and blocklists.
