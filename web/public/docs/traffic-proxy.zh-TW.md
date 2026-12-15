# 流量、HAR、身分差異與代理伺服器

使用 **證據 → 流量** 檢視捕獲的 HTTP 互動、重放請求、匯入／匯出 **HAR 1.2** 檔案、透過 `diff_identity` 比對不同授權會話，以及選擇性啟用非 HTTP 捕獲監聽器。

![包含篩選器、時間區間與互動檢視器的流量捕獲清單](/docs/images/{{locale}}/traffic.webp)

## 檢視、篩選與重放 HTTP 流量

開啟 [流量](/function/traffic "cta") 以檢視 MITM 捕獲代理所記錄的每筆 HTTP/HTTPS 互動。

- 支援依 `host`、`method`、`path`、`status`、全文關鍵字（`q`）、內文搜尋、回應大小（`resp_min` / `resp_max`）、重寫狀態（**全部**、**已重寫**、**原始**）以及本地時間捕獲區間（**捕獲起點**／**捕獲終點**）進行篩選。
- 點擊**清除篩選**可一次重設所有條件（包含時間區間）。
- 選取任一列（`?exchange=` 會在瀏覽器歷史紀錄中追蹤檢視器）即可檢視原始請求／回應標頭與本文、將互動綁定為 [發現](/help?topic=findings) 的證據，或點擊**重放**修改並透過代理重新發送請求。

> [!NOTE]
> **重放**預設會略過捕獲重寫規則（`apply_rules: false`）。若希望對重放的請求套用 [重寫規則與篡改掛鉤](/help?topic=traffic-rewrite-tamper) 中已啟用的規則，請在重放面板中勾選**套用捕獲重寫規則**。

## 匯入與匯出 HAR 1.2

ARTEX 在流量頁面（**匯入 HAR**／**匯出 HAR**）與管理 API 中皆支援 **HAR 1.2**。

### 匯入 HAR（`POST /api/traffic/import/har`）

```bash
curl -X POST \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  --data-binary @capture.har \
  http://127.0.0.1:8787/api/traffic/import/har
```

- 限制：原始 HTTP 本文上限 **32 MiB**（超過回傳 `413`）、每個 HAR 最多 **2,000** 筆條目（超過回傳 `400`），以及解碼後請求＋回應本文總位元組數上限 **32 MiB**（達上限時會平順中止並標記 `"truncated": true`）。
- 重新匯入 ARTEX 匯出的檔案會保留 `_artexExchangeId` 並略過重複項目；外部 HAR 則會配發以內容雜湊為基礎的決定性 `har-<sha256>` ID。
- HAR 匯入會直接寫入儲存區：**絕不**對匯入的互動套用捕獲重寫規則（`rewritten: false`）。

### 匯出 HAR（`GET /api/traffic/export/har`）

```bash
curl -H "Authorization: Bearer $TOKEN" \
  "http://127.0.0.1:8787/api/traffic/export/har?host=api.example.com&since=2026-06-01T08:00:00Z" \
  -o artex-traffic.har
```

- 共用與流量清單相同的篩選參數（`host`、`method`、`path`、`status`、`q`、`body`、`rewritten`、`resp_min`、`resp_max`，以及 RFC 3339 UTC 格式的 `since`、`until`）。
- 限制：最多 **1,000** 筆條目、原始標頭＋本文上限 **20 MiB**，並設有 **31 MiB** JSON 安全上限，確保每份匯出檔案都能在 32 MiB 限制內重新匯入。
- 截斷絕不會靜默發生：請檢查 `X-ARTEX-HAR-Truncated`、`X-ARTEX-HAR-Truncated-Reason`、`X-ARTEX-HAR-Exported` 與 `X-ARTEX-HAR-Matched` 標頭（以及 JSON `log` 物件中的 `_truncated` 欄位）。

## 比對授權會話（`diff_identity`）

`diff_identity` 是一項 Agent 流量工具（預設綁定至執行器；可在 [工具](/system/tools) 中配置），用於比對兩筆以不同會話捕獲的既錄互動，無須重新請求目標即可調查 IDOR/BOLA 與功能層級授權缺陷。

1. 先以資源擁有者帳號捕獲基準互動，再以另一個帳號（或未驗證狀態）使用相同的方法、URL 與本文捕獲對照互動。
2. 透過 `traffic_search` 或流量介面找出兩筆互動 ID，然後呼叫 `diff_identity`：

```json
{"baseline_id": "1700000000-0001", "comparison_id": "1700000000-0002"}
```

3. 檢視結構化結果：`request_matches`、`credentials`（`same` | `different` | `not_observed` — 絕不會回傳標頭值）、`body_equal`（針對 1 MiB 以內的 JSON 忽略空白與鍵順序，並自動解碼 gzip/deflate/Brotli）、最多 20 個 `changed_json_fields` 欄位名稱，以及 `limitations`。

> [!IMPORTANT]
> `diff_identity` 絕不會直接給出漏洞判定。憑證不同或雙雙回傳 `200 OK` 本身並不足以證明未授權存取 — 請務必使用 `traffic_get` 或流量介面檢視完整互動，再透過 [發現](/help?topic=findings) 綁定證據。

## 介面管理的 HTTP MITM vs 選用的非 HTTP 代理

所有非 HTTP 監聽器**預設皆為關閉**，須先啟用流量錄製器方可使用，在撥號前同樣強制執行目標閘道與出口控管器，並將記錄獨立儲存於 SQLite（`raw_tcp_streams` / `raw_udp_datagrams`），不會產生 HTTP `exchanges` 資料列。

| 代理／監聽器 | 配置位置 | 預設狀態 | 協定與儲存位置 | 主要限制 |
| --- | --- | --- | --- | --- |
| **HTTP/HTTPS MITM** | 網頁介面（**流量**／**系統配置**） | 流量捕獲開啟時即啟用 | HTTP/HTTPS → SQLite `exchanges` | Agent 預設代理（`HTTP_PROXY` / `HTTPS_PROXY` / `ALL_PROXY`）。 |
| **SOCKS5 TCP（`CONNECT`）** | 環境變數：`ARTEX_SOCKS5_ENABLED=1`、`ARTEX_SOCKS5_ADDR` | 關閉（`127.0.0.1:1080`） | 原始 TCP → SQLite `raw_tcp_streams` | 僅限本機迴路（loopback）用戶端；支援 IPv4/網域/IPv6；Agent 不會自動切換至 SOCKS5。 |
| **SOCKS5 UDP（`UDP ASSOCIATE`）** | 環境變數：`ARTEX_SOCKS5_UDP_ENABLED=1`（+ `ARTEX_SOCKS5_ADDR`） | 關閉（須先啟用 SOCKS5） | 原始 IPv4 UDP → SQLite `raw_udp_datagrams` | 本機迴路控制連線；僅支援 IPv4；`FRAG != 0` 直接丟棄；逐資料報執行目標閘道與預設拒絕（fail-closed）丟棄。 |
| **透明 TCP（Linux）** | 環境變數：`ARTEX_TRANSPARENT_TCP_ENABLED=1`、`ARTEX_TRANSPARENT_TCP_ADDR` | 關閉（`127.0.0.1:1081`） | 原始 IPv4 TCP（`SO_ORIGINAL_DST`）→ SQLite `raw_tcp_streams` | 僅支援 Linux IPv4；須由操作員自行管理 `iptables`/`nftables` `REDIRECT` 規則並排除 `artex` UID；套用 IP/CIDR 規則（無 DNS 主機名稱）。 |

### Linux 透明 TCP 重導向範例（`nftables`）

ARTEX 絕不會自行安裝或修改主機防火牆規則。請排除 `artex` UID 以免產生重導向迴圈，並在測試完成後清除該資料表：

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
