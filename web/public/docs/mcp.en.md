# MCP servers and integrations

ARTEX participates in the Model Context Protocol (MCP) in two directions: **consuming external MCP servers** inside ARTEX agents via **System → MCP**, and **exposing ARTEX itself** to external IDEs and MCP clients via `artex-mcp-server`.

![MCP server configuration](/docs/images/{{locale}}/mcp.webp)

[Open MCP](/system/mcp "cta")

## 1. Consuming MCP servers in ARTEX agents (`/system/mcp`)

Use **System → MCP** to register external tool servers and grant visibility per agent.

### Remote HTTP / SSE servers

1. Open **System → MCP** and click **Add MCP server**.
2. Choose HTTP/SSE transport, enter the server's private Streamable HTTP endpoint and configure any Bearer token through ARTEX's secret fields.
3. Click **Refresh** to discover tools, then bind the server to the target agents (or attach it to a [Skill](/help?topic=skills) so its tools unlock only when that skill loads).

> [!WARNING]
> Loopback MCP targets are blocked by default. Setting `ARTEX_MCP_ALLOW_LOCAL=1` enables loopback access for **all** panel MCP connections — enable it only intentionally.

### Task-scoped stdio MCP containers (`ARTEX_SANDBOX=required`)

When `ARTEX_SANDBOX=required` is active, ARTEX does not run local stdio MCP servers on the panel. Instead, each stdio MCP server runs in a **dedicated Docker container per task and MCP name**, governed by an administrator-owned `mcp-profiles.json` mounted read-only into `artex-runner`.

1. Build or pull the MCP image on the runner's Docker engine (the runner never pulls arbitrary images on demand).
2. Create an administrator-owned profile file outside all task workspaces, for example `/srv/artex/mcp-profiles.json`:

```json
{
  "rea": {
    "image": "artex-mcp-rea:local",
    "command": "/usr/local/bin/rea-task",
    "args": ["mcp"],
    "env": {
      "REA_JADX_HEAP_MIB": "2048"
    },
    "memory_mib": 4096
  }
}
```

3. Mount the file read-only on `artex-runner` and set `ARTEX_MCP_PROFILES_FILE=/etc/artex/mcp-profiles.json`, then recreate the runner.
4. In **System → MCP**, register a stdio server with the **same name** (`rea`) and bind it to the desired agents.

Key runtime rules for stdio MCP containers:

- **Authoritative runner profile** — In sandbox mode, the runner profile's `image`, `command`, `args`, `env` and `memory_mib` override the values stored in the UI form; tasks and LLMs cannot inject Docker options or images.
- **Shared task workspace, isolated network** — Both Bash and MCP containers see the task directory at `/workspace` (read-only rootfs, uid/gid `10001`, 2-CPU / 256-PID cap) and join only the task's internal network behind the scoped egress proxy.
- **No secret env vars** — Profile `env` rejects credential-style names (`*_KEY`, `*_TOKEN`, `*_PASSWORD`, `*_SECRET`).
- **Task-bound discovery** — Global **Refresh** cannot discover tools without a task; tools are discovered on the first task run. Pausing or deleting a task removes all of its MCP containers.

## 2. Exposing ARTEX to IDEs (`artex-mcp-server`)

The `artex-mcp-server` binary exposes a running ARTEX instance over MCP JSON-RPC 2.0 `stdio` so external IDEs and MCP clients can inspect tasks, coverage, findings, egress posture and reports, or launch tasks and finding retests through ARTEX's authenticated HTTP API.

### Build and configure

```bash
go build -trimpath -o artex-mcp-server ./cmd/artex-mcp-server
```

Configure your MCP client with two environment variables:

| Variable | Required | Description |
| --- | --- | --- |
| `ARTEX_URL` | Yes | Base `http://` or `https://` URL of ARTEX (e.g. `http://127.0.0.1:8787`). Embedded URL credentials are rejected. |
| `ARTEX_TOKEN` | Recommended | Operator Bearer JWT sent in `Authorization: Bearer <token>`. Never logged or echoed in errors. |

Example MCP client configuration:

```json
{
  "mcpServers": {
    "artex": {
      "command": "/usr/local/bin/artex-mcp-server",
      "env": {
        "ARTEX_URL": "http://127.0.0.1:8787",
        "ARTEX_TOKEN": "<operator-jwt>"
      }
    }
  }
}
```

### Exposed tools and security boundaries

- **Read-only tools** — `artex_health`, `artex_list_tasks`, `artex_get_task`, `artex_list_findings`, `artex_get_task_coverage`, `artex_get_task_frontier`, `artex_get_task_egress`, `artex_get_task_report`.
- **Operator actions** — `artex_create_task`, `artex_start_finding_retest`.
- **Hard guardrails** — Target-gate and command-intercept approvals are **never** exposed over MCP (they remain human-only in the Web UI). HTTP redirects are refused so Bearer tokens cannot leak, `task_id`/`finding_id` must be positive integers, and payloads are bounded (1 MiB JSON-RPC input, 512 KiB HTTP response).

See [Sandbox and egress control](/help?topic=sandbox-egress) for how MCP containers inherit task egress policies.
