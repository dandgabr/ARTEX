# 重寫規則與篡改掛鉤

> [!NOTE]
> 建立、編輯、切換與刪除重寫規則和篡改掛鉤目前僅透過管理員 HTTP API（`/api/traffic/rewrite-rules*` 與 `/api/traffic/hooks*`）管理。篡改掛鉤另須開啟伺服器總開關 `ARTEX_TAMPER_HOOKS_ENABLED=1`。在 [流量](/function/traffic) 頁面中會顯示**已重寫**徽章、重寫篩選器（**全部**／**已重寫**／**原始**），以及**重放**面板中的**套用捕獲重寫規則**開關。

這兩種機制皆於捕獲代理內部執行，在 `request` 與 `response` 階段即時修改 HTTP 流量，遇錯時採預設放行（fail open），並在 SQLite `exchange_rewrites` 資料表記錄欄位層級的溯源資訊。兩者皆不會暴露為 Agent 工具。

## 執行順序與溯源

每一筆通過捕獲代理的 HTTP 互動會依序執行：

1. **宣告式重寫規則**在作用中階段優先執行（依 `priority ASC, id ASC` 排序）。
2. **受限 Go 篡改掛鉤**（當 `ARTEX_TAMPER_HOOKS_ENABLED=1` 時）隨後執行（依 `priority ASC, id ASC` 排序），並接收經過重寫規則處理後的訊息。
3. 互動資料表（`exchanges`）永遠保留用戶端發出的**原始**請求與目標回傳的**原始**回應；`traffic_search` 僅搜尋原始值，而 `traffic_get` 會在至少有一條規則或掛鉤生效時印出 `=== REWRITTEN ===`。

> [!WARNING]
> 規則與掛鉤屬於操作員便利工具，而非安全控制措施。任何錯誤、逾時或遭禁止的修改都會原子性地回滾該條規則或掛鉤，並將先前訊息原封不動地轉發（fail open）。

## 宣告式重寫規則（`/api/traffic/rewrite-rules`）

### 管理員端點

所有路由皆須攜帶 `Authorization: Bearer <admin-token>`。規則建立時一律為**停用**狀態（`enabled: false`），並以靜態加密方式儲存於 PostgreSQL（`traffic_rewrite_rules`）。

| 端點 | 用途 |
| --- | --- |
| `GET /api/traffic/rewrite-rules` | 依執行順序列出規則（包含 `load_error` 與記憶體中的 `last_error`）。 |
| `POST /api/traffic/rewrite-rules` | 建立一條停用的規則。 |
| `PUT /api/traffic/rewrite-rules/{id}` | 原子性地取代整條規則。 |
| `DELETE /api/traffic/rewrite-rules/{id}` | 刪除規則。 |
| `POST /api/traffic/rewrite-rules/{id}/toggle` | 以 `{"enabled": true\|false}` 啟用或停用規則。 |

### 匹配條件與動作

規則上的所有匹配條件必須同時成立（未設定的條件視為全部匹配）；正規表示式採用 RE2（`≤ 1 KiB`）。

- **匹配條件**：`methods`、`host`（精確比對或 `*.example.com`）、`url_regex`、`headers`（`{name, value_regex}`）、`body_regex`，以及（僅限回應階段）`status`（`404`、`4xx`）、`resp_headers`、`resp_body_regex`。
- **動作**：`set_method`、`set_path_query`、`replace_url`（請求階段）；`delete_header`、`set_header`、`replace_header`、`set_body`、`replace_body`（兩階段皆可）；`set_status`（`200..599`，不含 `204`/`304`，回應階段）。
- **禁止修改項目**：Scheme、主機、連接埠、`CONNECT` 方法，以及逐跳／訊框標頭（`Host`、`Content-Length`、`Transfer-Encoding`、`Connection`、`Keep-Alive`、`TE`、`Trailer`、`Expect`、`Upgrade`、`Proxy-*`）皆會被拒絕。
- **敏感動作**：標記 `"sensitive": true` 可於 API 讀取時省略 `value`（改顯示 `"value_set": true`），並僅在 `exchange_rewrites` 中儲存帶金鑰的 HMAC。
- **限制**：總數上限 `100` 條規則（最多同時啟用 `50` 條）、值／本文上限 `1 MiB`；涉及本文的規則會略過二進位、壓縮、串流、WebSocket 或 `≥ 5 MiB`（`StreamLargeBodies`）的回應。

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

## 受限 Go 篡改掛鉤（`/api/traffic/hooks`）

篡改掛鉤在處理程序內虛擬機器中執行決定性的 Go 子集（`package hook`），**不依賴 Python 或任何外部執行環境**。

### 啟用方式與管理員端點

在伺服器環境中設定 `ARTEX_TAMPER_HOOKS_ENABLED=1` 並重新啟動 ARTEX。若未設定或為 false，代理伺服器不會載入任何掛鉤。

| 端點 | 用途 |
| --- | --- |
| `GET /api/traffic/hooks` | 依執行順序列出掛鉤（`version`、`load_error`、`last_error`、`enabled_by_env`）。 |
| `POST /api/traffic/hooks` | 驗證 AST 與匹配條件並建立停用的掛鉤（`version: 1`）。 |
| `PUT /api/traffic/hooks/{id}` | 驗證並更新掛鉤（遞增 `version` 並保存修訂歷史）。 |
| `DELETE /api/traffic/hooks/{id}` | 刪除掛鉤及其保存的版本紀錄。 |
| `POST /api/traffic/hooks/{id}/toggle` | 以 `{"enabled": true\|false}` 啟用或停用掛鉤。 |
| `GET /api/traffic/hooks/{id}/versions` | 列出最多 20 個已儲存的修訂版本（由新到舊）。 |
| `POST /api/traffic/hooks/{id}/rollback` | 以 `{"version": N}` 還原至先前版本。 |
| `POST /api/traffic/hooks/dry-run` | 以合成的請求／回應測試已儲存（`hook_id`）或行內撰寫的掛鉤。 |

### 進入點與資源限制

- **請求掛鉤**：`func OnRequest(req *Request) error`（`Method`、`Path`、`RawQuery`、`Headers`、`Body` 可寫；`Scheme`、`Host`、`Port` 唯讀）。
- **回應掛鉤**：`func OnResponse(req *Request, resp *Response) error`（`req` 唯讀；`resp.Status`、`resp.Headers`、`resp.Body` 可寫）。
- **允許的虛擬標準函式庫**：`strings`、`bytes`、`encoding/json`、`encoding/base64`、`encoding/hex`、`net/url`、`regexp`、`crypto/sha256`、`crypto/hmac`、`strconv`、`errors`。I/O、網路、`os`、`time`、`unsafe`、goroutine 與 `defer` 皆會以 HTTP 400 拒絕。
- **執行邊界**：單一掛鉤上限 `25 ms`、單階段累計上限 `100 ms`、`100,000` CPU 步數、`4 MiB` 記憶體、`64 KiB` 原始碼、`1 MiB` 本文、總數上限 `50` 個掛鉤（最多同時啟用 `20` 個）。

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

啟用前請先安全地測試掛鉤：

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

如需檢視已重寫的互動與重放行為，請參閱 [流量、HAR、身分差異與代理伺服器](/help?topic=traffic-proxy)。

<!-- en-sha: 7c410011 -->
