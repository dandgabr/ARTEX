# 改写规则与篡改钩子

> [!NOTE]
> 创建、编辑、启停和删除改写规则及篡改钩子目前仅通过管理员 HTTP API（`/api/traffic/rewrite-rules*` 与 `/api/traffic/hooks*`）进行管理。篡改钩子还需要开启服务端总开关 `ARTEX_TAMPER_HOOKS_ENABLED=1`。[流量](/function/traffic) 页面会显示**已改写**徽章、改写状态筛选器（**全部** / **已改写** / **原始**）以及**重放**中的**应用捕获流量改写规则**开关。

这两种机制均在捕获代理内部运行，用于在 `request` 和 `response` 阶段实时修改 HTTP 流量，出错时默认放行（fail open），并在 SQLite `exchange_rewrites` 中记录字段级溯源信息。两者均不作为智能体工具暴露。

## 执行顺序与溯源

对于经过捕获代理的每条 HTTP 交互：

1. **声明式改写规则**在当前阶段优先执行（按 `priority ASC, id ASC`）。
2. **受限 Go 篡改钩子**（启用 `ARTEX_TAMPER_HOOKS_ENABLED=1` 时）随后执行（按 `priority ASC, id ASC`），接收经改写规则处理后的报文。
3. 交互表（`exchanges`）始终保留客户端发送的**原始**请求与目标返回的**原始**响应；`traffic_search` 仅检索原始值，而 `traffic_get` 在至少命中一条规则或钩子时会输出 `=== REWRITTEN ===`。

> [!WARNING]
> 改写规则和篡改钩子是面向操作员的便捷能力，而非安全控制手段。任何错误、超时或禁止的修改都会原子回滚该规则或钩子，并将上一阶段的报文原样转发（失败放行）。

## 声明式改写规则（`/api/traffic/rewrite-rules`）

### 管理端点

所有路由均需携带 `Authorization: Bearer <admin-token>`。规则创建后始终处于**禁用**状态（`enabled: false`），并加密静态存储于 PostgreSQL（`traffic_rewrite_rules`）。

| 端点 | 用途 |
| --- | --- |
| `GET /api/traffic/rewrite-rules` | 按执行顺序列出规则（包含 `load_error` 与内存中的 `last_error`）。 |
| `POST /api/traffic/rewrite-rules` | 创建一条默认禁用的规则。 |
| `PUT /api/traffic/rewrite-rules/{id}` | 原子替换指定规则。 |
| `DELETE /api/traffic/rewrite-rules/{id}` | 删除指定规则。 |
| `POST /api/traffic/rewrite-rules/{id}/toggle` | 通过 `{"enabled": true\|false}` 启用或禁用规则。 |

### 匹配器与动作

一条规则中的所有匹配器必须同时满足（未配置的匹配器视为匹配全部）；正则采用 RE2 语法（`≤ 1 KiB`）。

- **匹配器**：`methods`、`host`（精确匹配或 `*.example.com`）、`url_regex`、`headers`（`{name, value_regex}`）、`body_regex`，以及（仅限响应阶段）`status`（`404`、`4xx`）、`resp_headers`、`resp_body_regex`。
- **动作**：`set_method`、`set_path_query`、`replace_url`（请求阶段）；`delete_header`、`set_header`、`replace_header`、`set_body`、`replace_body`（两阶段通用）；`set_status`（`200..599`，不含 `204`/`304`，响应阶段）。
- **禁止的修改**：拒绝修改协议方案（scheme）、主机、端口、`CONNECT` 方法，以及逐跳/成帧头部（`Host`、`Content-Length`、`Transfer-Encoding`、`Connection`、`Keep-Alive`、`TE`、`Trailer`、`Expect`、`Upgrade`、`Proxy-*`）。
- **敏感动作**：标记 `"sensitive": true` 可在 API 读取时隐藏 `value`（仅返回 `"value_set": true`），并在 `exchange_rewrites` 中仅存储带密钥的 HMAC。
- **限制**：总计最多 `100` 条规则（最多同时启用 `50` 条），单个值/报文体上限 `1 MiB`；涉及报文体的规则会跳过二进制、压缩、流式、WebSocket 或 `≥ 5 MiB`（`StreamLargeBodies`）的响应。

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

## 受限 Go 篡改钩子（`/api/traffic/hooks`）

篡改钩子在进程内虚拟机中运行确定性的 Go 子集（`package hook`），**无需 Python 或外部运行时**。

### 启用方式与管理端点

在服务端环境变量中设置 `ARTEX_TAMPER_HOOKS_ENABLED=1` 并重启 ARTEX。未设置或为 false 时，代理不会加载任何钩子。

| 端点 | 用途 |
| --- | --- |
| `GET /api/traffic/hooks` | 按执行顺序列出钩子（包含 `version`、`load_error`、`last_error`、`enabled_by_env`）。 |
| `POST /api/traffic/hooks` | 校验 AST 与匹配器并创建默认禁用的钩子（`version: 1`）。 |
| `PUT /api/traffic/hooks/{id}` | 校验并更新钩子（递增 `version` 并保存修订历史）。 |
| `DELETE /api/traffic/hooks/{id}` | 删除钩子及其历史版本。 |
| `POST /api/traffic/hooks/{id}/toggle` | 通过 `{"enabled": true\|false}` 启用或禁用钩子。 |
| `GET /api/traffic/hooks/{id}/versions` | 列出最多 20 个历史修订版本（按最新优先）。 |
| `POST /api/traffic/hooks/{id}/rollback` | 通过 `{"version": N}` 回滚至先前版本。 |
| `POST /api/traffic/hooks/dry-run` | 针对合成请求/响应演练已保存（`hook_id`）或内联钩子。 |

### 入口函数与资源限制

- **请求钩子**：`func OnRequest(req *Request) error`（`Method`、`Path`、`RawQuery`、`Headers`、`Body` 可写；`Scheme`、`Host`、`Port` 只读）。
- **响应钩子**：`func OnResponse(req *Request, resp *Response) error`（`req` 只读；`resp.Status`、`resp.Headers`、`resp.Body` 可写）。
- **允许的虚拟标准库**：`strings`、`bytes`、`encoding/json`、`encoding/base64`、`encoding/hex`、`net/url`、`regexp`、`crypto/sha256`、`crypto/hmac`、`strconv`、`errors`。I/O、网络、`os`、`time`、`unsafe`、goroutine 与 `defer` 均会被以 HTTP 400 拒绝。
- **边界限制**：单钩子 `25 ms`、单阶段累计 `100 ms`、`100,000` 条 CPU 步数、`4 MiB` 内存、`64 KiB` 源码、`1 MiB` 报文体、总计 `50` 个钩子（最多同时启用 `20` 个）。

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

启用前请先安全演练钩子：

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

有关检查已改写交互及重放行为的说明，请参阅 [流量、HAR、身份对比与代理](/help?topic=traffic-proxy)。

<!-- en-sha: 7c410011 -->
