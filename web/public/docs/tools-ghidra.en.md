# Tools and Ghidra

Manage built-in and custom security tools in **System → Tools**, understand how script target extraction behaves in Docker sandbox mode, and enable the optional Ghidra sidecar for static binary analysis.

![Tools management](/docs/images/{{locale}}/tools.webp)

[Open Tools](/system/tools "cta")

## System tools and custom tools

**System → Tools** separates tools into two groups:

- **Built-in tools** — Core ARTEX tools (Bash, file operations, HTTP, finding reporting, `ghidra_*`, etc.). You can customize descriptions, parameter defaults and per-agent bindings.
- **Custom tools** — Click **Create custom tool** to define reusable `command`, `script` or `http` handlers and bind them to specific agents.

> [!NOTE]
> In `ARTEX_SANDBOX=required` mode, Bash and custom `command`/`script` tools execute inside the per-task Docker worker, which uses the packages installed in `Dockerfile.worker` (Bash, curl, DNS utilities, Git, jq, Nmap shim, Python). Custom `http` tools run in the panel with task-scope enforcement.

## Script target extraction in Docker sandbox mode

In `ARTEX_SANDBOX=required` mode, Bash and rendered custom `command`/`script` handlers run behind the mandatory per-task egress proxy:

- **Default installs (seeded block rules active)** — ARTEX keeps the classic target-extraction scan on Bash and script bodies because the four seeded global block rules are enabled. Disabling global block rules just to bypass scanning is not recommended.
- **Tasks with no enabled global/task block or task allow rules** — Printing a URL, heredoc or IP inside a Bash/script body no longer triggers target-gate approval prompts at scan time; actual network connections are still enforced by the per-task egress proxy against approved task scope.
- **Always gated** — Native HTTP tools, custom `http` handlers, preflight parameter scans, unmanaged remote tools, finding retests and `ARTEX_SANDBOX=off` always retain the classic target gate.

## Static binary analysis with Ghidra

ARTEX can analyze native binaries (ELF, PE, Mach-O, `.so`/`.dll`) through an optional, self-hosted `ghidra-headless-rest` sidecar. Analysis is purely static — the sidecar never executes the uploaded binary. Without it, ARTEX runs normally and `ghidra_*` tools answer `"Ghidra is not configured"`.

### Enabling the Ghidra sidecar

Start ARTEX with the bundled Ghidra overlay:

```bash
docker compose -f docker-compose.yml -f docker-compose.ghidra.yml up -d
```

The sidecar listens only on the internal `ghidra-internal` Docker network (`http://ghidra:9090`) with **no published host port** and **no outbound internet egress** (`internal: true`). It runs read-only with `cap_drop: [ALL]`, `no-new-privileges:true`, `mem_limit: 4g`, `cpus: 2.0`, and `MAX_CONCURRENT_ANALYSES: 1` (max upload 512 MiB).

To point ARTEX at an external sidecar behind an authenticating reverse proxy instead, set these variables in `.env`:

```bash
ARTEX_GHIDRA_URL=http://ghidra.internal:9090
ARTEX_GHIDRA_API_KEY=your-bearer-token
```

> [!WARNING]
> The bundled `biniamfd/ghidra-headless-rest` image is published for `linux/amd64` only (emulation on arm64 works but is much slower) and has no built-in authentication. Never publish its port directly to the host; use an authenticating proxy and `ARTEX_GHIDRA_API_KEY` for remote hosting. Delete the `ghidra-data` volume when an engagement ends.

### Built-in Ghidra tools

All seven tools are built into the worker (no MCP server required) and clip read outputs at 96 KB with an explicit truncation note:

| Tool | Purpose |
| --- | --- |
| `ghidra_status` | Check sidecar health, version and capabilities before first use |
| `ghidra_analyze` | Upload a binary from the worker's confined run directory and start `analyzeHeadless` |
| `ghidra_job` | Poll job state (`queued`, `running`, `done`, `failed`, `cancelled`, `interrupted`) |
| `ghidra_attack_surface` | Rank functions by deterministic risk score (`band`, `category`, `min_score`) |
| `ghidra_functions` | List and filter functions by name, display name or address |
| `ghidra_decompile` | Return C-like pseudocode for a function entry address |
| `ghidra_strings` | Extract printable strings above a minimum length |

Attack-surface scores are a review prior, not proof — always verify findings in `ghidra_decompile` and cite the `job_id` and function address. See [Tool execution and LLM recording](/help?topic=tool-execution-llm-records) to audit tool runs.

## Offline VEDAS signature catalog (CLI)

If you maintain a reviewed, local VEDAS signature repository (Nuclei templates and Suricata rules), ARTEX includes a one-shot operator CLI to verify SHA-256 manifests and browse metadata offline without starting the server or mounting the catalog into workers:

```bash
artex -vedas-catalog-root "$CATALOG_ROOT" -vedas-revision "$REVIEWED_SHA" \
  -vedas-query CVE-2026 -vedas-limit 20
```

Because workers only receive their task workspace and have no per-template approval record, the catalog is read-only and has no import or auto-activation action. See `docs/vedas-catalog.md` in the repository for snapshot staging and manifest verification steps.
