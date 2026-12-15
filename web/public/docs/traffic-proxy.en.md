# Traffic, HAR, identity diff and proxies

Use **Functions → Traffic** to inspect captured HTTP exchanges, replay requests, import/export **HAR 1.2** files, compare authorization sessions with `diff_identity`, and optionally enable non-HTTP capture listeners.

![Traffic capture list with filters, time bounds, and exchange inspector](/docs/images/{{locale}}/traffic.webp)

## Inspect, filter, and replay HTTP traffic

Open [Traffic](/function/traffic "cta") to inspect every HTTP/HTTPS exchange recorded by the MITM capture proxy.

- Filter by `host`, `method`, `path`, `status`, free-text query (`q`), body search, response size (`resp_min` / `resp_max`), rewrite state (**All**, **Rewritten**, **Original**), and local-time capture bounds (**Captured from** / **Captured until**).
- Click **Clear filters** to reset all predicates, including time bounds.
- Select any row (`?exchange=` tracks the inspector in browser history) to view raw request/response headers and bodies, bind exchanges as evidence on [Findings](/help?topic=findings), or click **Replay** to edit and resend the request through the proxy.

> [!NOTE]
> **Replay** bypasses capture rewrite rules by default (`apply_rules: false`). Check **Apply capture rewrite rules** in the Replay panel if you want enabled rules from [Rewrite rules and tamper hooks](/help?topic=traffic-rewrite-tamper) to run on the replayed request.

## Import and export HAR 1.2

ARTEX supports **HAR 1.2** in both the Traffic page (**Import HAR** / **Export HAR**) and the admin API.

### Import HAR (`POST /api/traffic/import/har`)

```bash
curl -X POST \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  --data-binary @capture.har \
  http://127.0.0.1:8787/api/traffic/import/har
```

- Limits: **32 MiB** raw HTTP body (`413` if exceeded), **2,000** entries per HAR (`400` if exceeded), and **32 MiB** total decoded request + response body bytes (stops cleanly with `"truncated": true`).
- Re-importing an ARTEX export preserves `_artexExchangeId` and skips duplicates; external HARs receive deterministic content-based `har-<sha256>` IDs.
- HAR import writes directly to the store: capture rewrite rules are **never** applied to imported exchanges (`rewritten: false`).

### Export HAR (`GET /api/traffic/export/har`)

```bash
curl -H "Authorization: Bearer $TOKEN" \
  "http://127.0.0.1:8787/api/traffic/export/har?host=api.example.com&since=2026-06-01T08:00:00Z" \
  -o artex-traffic.har
```

- Reuses the same filters as the Traffic list (`host`, `method`, `path`, `status`, `q`, `body`, `rewritten`, `resp_min`, `resp_max`, `since`, `until` in RFC 3339 UTC).
- Limits: **1,000** entries, **20 MiB** raw headers + bodies, and a **31 MiB** JSON backstop so every export can always be re-imported within the 32 MiB limit.
- Truncation is never silent: check `X-ARTEX-HAR-Truncated`, `X-ARTEX-HAR-Truncated-Reason`, `X-ARTEX-HAR-Exported`, and `X-ARTEX-HAR-Matched` headers (plus `_truncated` fields in the JSON `log` object).

## Compare authorization sessions (`diff_identity`)

`diff_identity` is an agent traffic tool (bound to workers by default; configurable in [Tools](/system/tools)) that compares two already-recorded exchanges captured with different sessions to investigate IDOR/BOLA and function-level authorization flaws without re-fetching the target.

1. Capture a baseline exchange with an account that owns the resource and a comparison exchange with another account (or unauthenticated) using the same method, URL, and body.
2. Locate both exchange IDs via `traffic_search` or the Traffic UI, then invoke `diff_identity`:

```json
{"baseline_id": "1700000000-0001", "comparison_id": "1700000000-0002"}
```

3. Review the structured result: `request_matches`, `credentials` (`same` | `different` | `not_observed` — header values are never returned), `body_equal` (whitespace/key-order insensitive for JSON up to 1 MiB, decoding gzip/deflate/Brotli), up to 20 `changed_json_fields` names, and `limitations`.

> [!IMPORTANT]
> `diff_identity` never assigns a vulnerability verdict. Different credentials or matching `200 OK` responses do not prove unauthorized access on their own — inspect the full exchange with `traffic_get` / Traffic UI and bind evidence through [Findings](/help?topic=findings).

## UI-managed HTTP MITM vs opt-in non-HTTP proxies

All non-HTTP listeners are **off by default**, require the traffic recorder to be enabled, enforce the same target gate and egress governor before dialing, and store records separately in SQLite (`raw_tcp_streams` / `raw_udp_datagrams`) without creating HTTP `exchanges` rows.

| Proxy / Listener | Where configured | Default | Protocol & storage | Key constraints |
| --- | --- | --- | --- | --- |
| **HTTP/HTTPS MITM** | Web UI (**Traffic** / **System Settings**) | Enabled when traffic capture is on | HTTP/HTTPS → SQLite `exchanges` | Default proxy for agents (`HTTP_PROXY` / `HTTPS_PROXY` / `ALL_PROXY`). |
| **SOCKS5 TCP (`CONNECT`)** | Env vars: `ARTEX_SOCKS5_ENABLED=1`, `ARTEX_SOCKS5_ADDR` | Off (`127.0.0.1:1080`) | Raw TCP → SQLite `raw_tcp_streams` | Loopback clients only; IPv4/domain/IPv6; agents are not switched to SOCKS5 automatically. |
| **SOCKS5 UDP (`UDP ASSOCIATE`)** | Env vars: `ARTEX_SOCKS5_UDP_ENABLED=1` (+ `ARTEX_SOCKS5_ADDR`) | Off (requires SOCKS5 enabled) | Raw IPv4 UDP → SQLite `raw_udp_datagrams` | Loopback control connection; IPv4 only; `FRAG != 0` dropped; per-datagram target gate & fail-closed drop. |
| **Transparent TCP (Linux)** | Env vars: `ARTEX_TRANSPARENT_TCP_ENABLED=1`, `ARTEX_TRANSPARENT_TCP_ADDR` | Off (`127.0.0.1:1081`) | Raw IPv4 TCP (`SO_ORIGINAL_DST`) → SQLite `raw_tcp_streams` | Linux IPv4 only; operator manages `iptables`/`nftables` `REDIRECT` rules and excludes the `artex` UID; IP/CIDR rules apply (no DNS hostname). |

### Linux transparent TCP redirect example (`nftables`)

ARTEX never installs or modifies host firewall rules. Exclude the `artex` UID to prevent redirect loops and clean up the table when finished:

```bash
# Install redirect rule for lab subnet 198.51.100.0/24 (requires root or CAP_NET_ADMIN)
sudo nft -f - <<'NFT'
table ip artex_transparent {
  chain output {
    type nat hook output priority -100; policy accept;
    meta skuid "artex" return
    ip daddr 127.0.0.0/8 return
    ip daddr 198.51.100.0/24 tcp redirect to :1081
  }
}
NFT

# Clean up completely after testing
sudo nft delete table ip artex_transparent
```
