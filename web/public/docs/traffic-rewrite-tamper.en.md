# Rewrite rules and tamper hooks

> [!NOTE]
> Creating, editing, toggling, and deleting rewrite rules and tamper hooks is currently managed exclusively through the administrator HTTP API (`/api/traffic/rewrite-rules*` and `/api/traffic/hooks*`). Tamper hooks also require the server kill switch `ARTEX_TAMPER_HOOKS_ENABLED=1`. The [Traffic](/function/traffic) page displays the **Rewritten** badge, the rewrite filter (**All** / **Rewritten** / **Original**), and the **Apply capture rewrite rules** toggle in **Replay**.

Both mechanisms run inside the capture proxy to mutate live HTTP traffic in `request` and `response` phases, fail open on error, and record field-level provenance in SQLite `exchange_rewrites`. Neither is exposed as an agent tool.

## Execution order and provenance

For each HTTP exchange passing through the capture proxy:

1. **Declarative rewrite rules** run first (`priority ASC, id ASC`) in the active phase.
2. **Constrained Go tamper hooks** (when `ARTEX_TAMPER_HOOKS_ENABLED=1`) run second (`priority ASC, id ASC`), seeing the post-rule message.
3. The exchange table (`exchanges`) always preserves the **original** request sent by the client and the **original** response returned by the target; `traffic_search` searches only original values, and `traffic_get` prints `=== REWRITTEN ===` when at least one rule or hook applied.

> [!WARNING]
> Rules and hooks are operator conveniences, not security controls. Any error, timeout, or forbidden mutation rolls back that rule or hook atomically and forwards the previous message unchanged (fail open).

## Declarative rewrite rules (`/api/traffic/rewrite-rules`)

### Admin endpoints

All routes require `Authorization: Bearer <admin-token>`. Rules are always created **disabled** (`enabled: false`) and stored encrypted at rest in PostgreSQL (`traffic_rewrite_rules`).

| Endpoint | Purpose |
| --- | --- |
| `GET /api/traffic/rewrite-rules` | List rules in execution order (includes `load_error` and in-memory `last_error`). |
| `POST /api/traffic/rewrite-rules` | Create a disabled rule. |
| `PUT /api/traffic/rewrite-rules/{id}` | Replace a rule atomically. |
| `DELETE /api/traffic/rewrite-rules/{id}` | Delete a rule. |
| `POST /api/traffic/rewrite-rules/{id}/toggle` | Enable or disable with `{"enabled": true\|false}`. |

### Matchers and actions

All matchers on a rule must hold (absent matcher = match all); regexes use RE2 (`≤ 1 KiB`).

- **Matchers**: `methods`, `host` (exact or `*.example.com`), `url_regex`, `headers` (`{name, value_regex}`), `body_regex`, and (response phase only) `status` (`404`, `4xx`), `resp_headers`, `resp_body_regex`.
- **Actions**: `set_method`, `set_path_query`, `replace_url` (request); `delete_header`, `set_header`, `replace_header`, `set_body`, `replace_body` (both); `set_status` (`200..599` except `204`/`304`, response).
- **Prohibited mutations**: Scheme, host, port, `CONNECT` method, and hop-by-hop/framing headers (`Host`, `Content-Length`, `Transfer-Encoding`, `Connection`, `Keep-Alive`, `TE`, `Trailer`, `Expect`, `Upgrade`, `Proxy-*`) are rejected.
- **Sensitive actions**: Mark `"sensitive": true` to omit `value` from API reads (`"value_set": true`) and store only keyed HMACs in `exchange_rewrites`.
- **Limits**: `100` rules total (`50` enabled), `1 MiB` max value/body; body-touching rules skip binary, compressed, streamed, WebSocket, or `≥ 5 MiB` (`StreamLargeBodies`) responses.

```bash
curl -X POST \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  http://127.0.0.1:8787/api/traffic/rewrite-rules \
  -d '{
    "name": "staging auth header",
    "phase": "request",
    "priority": 10,
    "matchers": {"host": "*.staging.example.com", "methods": ["GET", "POST"]},
    "actions": [
      {"type": "set_header", "name": "Authorization", "value": "Bearer secret", "sensitive": true},
      {"type": "replace_url", "regex": "^/v1/", "value": "/v2/"}
    ]
  }'
```

## Constrained Go tamper hooks (`/api/traffic/hooks`)

Tamper hooks run a deterministic subset of Go (`package hook`) inside an in-process VM with **no Python or external runtime**.

### Enablement and admin endpoints

Set `ARTEX_TAMPER_HOOKS_ENABLED=1` in the server environment and restart ARTEX. When unset or false, zero hooks are loaded onto the proxy.

| Endpoint | Purpose |
| --- | --- |
| `GET /api/traffic/hooks` | List hooks in execution order (`version`, `load_error`, `last_error`, `enabled_by_env`). |
| `POST /api/traffic/hooks` | Validate AST + matchers and create a disabled hook (`version: 1`). |
| `PUT /api/traffic/hooks/{id}` | Validate and update hook (increments `version`, saves revision history). |
| `DELETE /api/traffic/hooks/{id}` | Delete hook and its stored versions. |
| `POST /api/traffic/hooks/{id}/toggle` | Enable or disable with `{"enabled": true\|false}`. |
| `GET /api/traffic/hooks/{id}/versions` | List up to 20 stored revisions (newest first). |
| `POST /api/traffic/hooks/{id}/rollback` | Restore a prior revision with `{"version": N}`. |
| `POST /api/traffic/hooks/dry-run` | Test a stored (`hook_id`) or inline hook against a synthetic request/response. |

### Entrypoints and resource limits

- **Request hook**: `func OnRequest(req *Request) error` (`Method`, `Path`, `RawQuery`, `Headers`, `Body` writable; `Scheme`, `Host`, `Port` read-only).
- **Response hook**: `func OnResponse(req *Request, resp *Response) error` (`req` read-only; `resp.Status`, `resp.Headers`, `resp.Body` writable).
- **Allowed virtual stdlib**: `strings`, `bytes`, `encoding/json`, `encoding/base64`, `encoding/hex`, `net/url`, `regexp`, `crypto/sha256`, `crypto/hmac`, `strconv`, `errors`. I/O, networking, `os`, `time`, `unsafe`, goroutines, and `defer` are rejected with HTTP 400.
- **Bounds**: `25 ms` per hook, `100 ms` cumulative per phase, `100,000` CPU steps, `4 MiB` memory, `64 KiB` source, `1 MiB` body, `50` hooks total (`20` enabled).

```go
package hook

import (
	"crypto/hmac"
	"encoding/json"
)

func OnRequest(req *Request) error {
	sig := hmac.SHA256Hex([]byte("staging-key"), req.Body)
	req.SetHeader("X-Signature", sig)
	return nil
}
```

Test the hook safely before enabling it:

```bash
curl -X POST \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  http://127.0.0.1:8787/api/traffic/hooks/dry-run \
  -d '{
    "hook_id": 1,
    "request": {"method": "POST", "url": "https://api.staging.example.com/v1/orders", "body": "{\"id\":42}"}
  }'
```

For inspecting rewritten exchanges and replay behavior, see [Traffic, HAR, identity diff and proxies](/help?topic=traffic-proxy).
