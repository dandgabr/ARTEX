# 流量、HAR、身份对比与代理

使用 **功能 → 流量** 检查捕获的 HTTP 交互、重放请求、导入/导出 **HAR 1.2** 文件、借助 `diff_identity` 对比不同身份会话的权限差异，并按需启用非 HTTP 捕获监听。

![带筛选器、时间范围与交互检查器的流量捕获列表](/docs/images/{{locale}}/traffic.webp)

## 检查、筛选与重放 HTTP 流量

打开 [流量](/function/traffic "cta") 查看由 MITM 捕获代理记录的每一条 HTTP/HTTPS 交互。

- 支持按 `host`、`method`、`path`、`status`、全文检索（`q`）、响应体检索、响应大小（`resp_min` / `resp_max`）、改写状态（**全部**、**已改写**、**原始**）以及本地时间范围（**捕获开始时间** / **捕获结束时间**）进行筛选。
- 点击**清除筛选**可重置所有条件（含时间范围）。
- 选中任意一行（`?exchange=` 会在浏览器历史记录中跟踪当前检查项）即可查看原始请求/响应头与报文体、将交互绑定为 [发现](/help?topic=findings) 的证据，或点击**重放**编辑并经由代理重发请求。

> [!NOTE]
> **重放**默认跳过捕获流量改写规则（`apply_rules: false`）。若希望重放请求执行 [改写规则与篡改钩子](/help?topic=traffic-rewrite-tamper) 中已启用的规则，请在重放面板中勾选**应用捕获流量改写规则**。

## 导入与导出 HAR 1.2

ARTEX 在流量页面（**导入 HAR** / **导出 HAR**）与管理 API 中均支持 **HAR 1.2**。

### 导入 HAR（`POST /api/traffic/import/har`）

```bash
curl -X POST \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  --data-binary @capture.har \
  http://127.0.0.1:8787/api/traffic/import/har
```

- 限制：原始 HTTP 请求体上限 **32 MiB**（超出返回 `413`），单个 HAR 最多 **2,000** 条记录（超出返回 `400`），解码后的请求+响应体总字节数上限 **32 MiB**（达到后优雅停止并返回 `"truncated": true`）。
- 重新导入 ARTEX 导出的 HAR 会保留 `_artexExchangeId` 并跳过重复项；外部 HAR 会生成基于内容的确定性 `har-<sha256>` ID。
- HAR 导入直接写入存储：捕获改写规则**永远不会**应用于导入的交互（`rewritten: false`）。

### 导出 HAR（`GET /api/traffic/export/har`）

```bash
curl -H "Authorization: Bearer $TOKEN" \
  "http://127.0.0.1:8787/api/traffic/export/har?host=api.example.com&since=2026-06-01T08:00:00Z" \
  -o artex-traffic.har
```

- 复用流量列表的全部筛选条件（`host`、`method`、`path`、`status`、`q`、`body`、`rewritten`、`resp_min`、`resp_max` 以及 RFC 3339 UTC 格式的 `since`、`until`）。
- 限制：最多 **1,000** 条记录、**20 MiB** 原始请求头与正文，并设有 **31 MiB** JSON 兜底上限，确保任意导出文件都能在 32 MiB 限制内重新导入。
- 截断绝不会静默发生：请检查 `X-ARTEX-HAR-Truncated`、`X-ARTEX-HAR-Truncated-Reason`、`X-ARTEX-HAR-Exported` 和 `X-ARTEX-HAR-Matched` 响应头（以及 JSON `log` 对象中的 `_truncated` 字段）。

## 对比授权会话（`diff_identity`）

`diff_identity` 是一款智能体流量工具（默认绑定至执行器，可在 [工具](/system/tools) 中配置），用于对比已录制的两个不同会话的流量交互，无需重新请求目标即可排查 IDOR/BOLA 及功能级越权缺陷。

1. 使用资源所属账号捕获一条基准交互，再用另一账号（或未认证状态）以相同的方法、URL 和请求体捕获一条对比交互。
2. 通过 `traffic_search` 或流量界面找到两条交互的 ID，然后调用 `diff_identity`：

```json
{"baseline_id": "1700000000-0001", "comparison_id": "1700000000-0002"}
```

3. 审阅结构化结果：`request_matches`、`credentials`（`same` | `different` | `not_observed` — 绝不返回原始凭据头值）、`body_equal`（对 1 MiB 以内的 JSON 忽略空白和键顺序，自动解压 gzip/deflate/Brotli）、最多 20 个 `changed_json_fields` 字段名以及 `limitations`。

> [!IMPORTANT]
> `diff_identity` 不会直接给出漏洞结论。不同的凭据或同样返回 `200 OK` 本身并不足以证明存在越权访问——请通过 `traffic_get` 或流量界面检查完整交互，并通过 [发现](/help?topic=findings) 绑定证据。

## UI 管理的 HTTP MITM 代理 vs 按需启用的非 HTTP 代理

所有非 HTTP 监听均**默认关闭**，需要开启流量录制器，拨号前执行相同的目标审批门禁与出网管控，并将记录独立存入 SQLite（`raw_tcp_streams` / `raw_udp_datagrams`），不会生成 HTTP `exchanges` 记录。

| 代理 / 监听器 | 配置位置 | 默认状态 | 协议与存储 | 关键约束 |
| --- | --- | --- | --- | --- |
| **HTTP/HTTPS MITM** | Web UI（**流量** / **系统配置**） | 开启流量捕获时启用 | HTTP/HTTPS → SQLite `exchanges` | 智能体默认代理（`HTTP_PROXY` / `HTTPS_PROXY` / `ALL_PROXY`）。 |
| **SOCKS5 TCP (`CONNECT`)** | 环境变量：`ARTEX_SOCKS5_ENABLED=1`、`ARTEX_SOCKS5_ADDR` | 关闭（`127.0.0.1:1080`） | 原始 TCP → SQLite `raw_tcp_streams` | 仅限环回客户端；支持 IPv4/域名/IPv6；智能体不会自动切换至 SOCKS5。 |
| **SOCKS5 UDP (`UDP ASSOCIATE`)** | 环境变量：`ARTEX_SOCKS5_UDP_ENABLED=1`（+ `ARTEX_SOCKS5_ADDR`） | 关闭（需先启用 SOCKS5） | 原始 IPv4 UDP → SQLite `raw_udp_datagrams` | 环回控制连接；仅限 IPv4；丢弃 `FRAG != 0`；逐数据报检查目标门禁并默认失败拒绝。 |
| **透明 TCP（Linux）** | 环境变量：`ARTEX_TRANSPARENT_TCP_ENABLED=1`、`ARTEX_TRANSPARENT_TCP_ADDR` | 关闭（`127.0.0.1:1081`） | 原始 IPv4 TCP（`SO_ORIGINAL_DST`）→ SQLite `raw_tcp_streams` | 仅限 Linux IPv4；需操作员自行管理 `iptables`/`nftables` `REDIRECT` 规则并排除 `artex` UID；按 IP/CIDR 规则匹配（无 DNS 主机名）。 |

### Linux 透明 TCP 重定向示例（`nftables`）

ARTEX 绝不会自动安装或修改宿主机防火墙规则。请务必排除 `artex` UID 以防重定向环路，并在测试结束后清理规则表：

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

<!-- en-sha: 904b9458 -->
