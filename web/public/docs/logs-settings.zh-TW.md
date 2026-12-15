# 日誌、遙測與系統配置

使用 **管理 → 日誌** 檢視即時執行期活動、使用 **管理 → 系統配置** 調整全域行為，並透過環境變數配置 LLM 上下文遙測與 S3 任務歸檔儲存。

[開啟日誌](/system/logs "cta") [開啟系統配置](/system/settings "cta")

## 系統日誌

![系統日誌控制台](/docs/images/{{locale}}/logs.webp)

**管理 → 日誌** 透過 Server-Sent Events（`/api/logs/stream`）即時串流後端日誌，並支援往前翻閱持久化歷史紀錄（`/api/logs/history`）。

- **篩選（文字／標籤）…** — 比對日誌訊息或子系統標籤中的子字串（例如 `engine`、`planner`、`work#1`、`guard`、`tgbot`）。
- **嚴重性按鈕** — 在**全部**、`info`、`warn` 與 `error` 之間切換。
- **暫停／清除** — 在調查日誌暴增時凍結自動捲動，或清除目前畫面顯示。
- **載入更早日誌** — 擷取即時環形緩衝區之前已儲存的較早批次日誌。

> [!TIP]
> 診斷遭封鎖的命令或出口拒絕時，請以 `guard` 或執行器標籤（例如 `work#1`）進行篩選，即可快速定位確切的規則或範圍不符原因。

## 系統配置

![系統配置控制台](/docs/images/{{locale}}/settings.webp)

開啟 **管理 → 系統配置** 以調整執行期開關：

| 設定項目 | 用途 |
| --- | --- |
| **流量捕獲** | 將所有 Agent HTTP 流量導經錄製型 MITM 代理並注入 `traffic_search` / `traffic_get` 工具。預設關閉；可證明 HTTP 發現的必要條件。 |
| **Agent 自動流量綁定** | 讓報告 Agent 在建立發現時自動搜尋並綁定捕獲的 HTTP 互動（預設關閉；會增加 Token 用量）。 |
| **流量保留** | 刪除超過 `N` 天的已錄製 HTTP 流量（`0` 表示永久保留）。已綁定的發現證據副本會保留；點擊**立即清理**可馬上執行。 |
| **工作並行數 · 執行器 Agent 數量** | 每個任務的並行執行器 Agent 數（預設 `3`），適用於變更後新啟動的任務。 |
| **全域代理** | 透過 `http`、`https` 或 `socks5` 代理轉發目標流量。啟用流量捕獲時，將作為 MITM 上游代理，使忽略 `ALL_PROXY` 的工具也能套用 SOCKS5。 |
| **操作約束注入** | 切換是否將任務允許／拒絕約束注入至**規劃器**與**執行器**提示詞（兩者預設皆開啟）。 |
| **網頁搜尋** | 總開關與供應商選擇（`DuckDuckGo`、`Brave`、`Tavily`、`Keenable` 或 `DeepSeek`），支援選填專屬出口代理與**測試搜尋**。 |
| **雜訊設定檔／DNSLog／SSRF 驗證** | 控制掃描積極程度、Interactsh 帶外（OOB）回呼設定與 SSRF 驗證探針。 |
| **自訂腳本 · Python 直譯器** | 自訂腳本工具使用的 Python 執行檔或虛擬環境明確路徑（留空則自動偵測）。 |
| **實驗性功能** | 切換 `noa context compaction`（新執行將取代內建壓縮機制）。 |
| **會話輸入框傳送鍵位** | 瀏覽器本機快捷鍵偏好設定（儲存於 `localStorage`，不跨瀏覽器同步）。 |

## LLM 上下文遙測

僅記錄大小的逐次呼叫上下文遙測（`ARTEX_CONTEXT_TELEMETRY`）**預設為開啟**。它會在 PostgreSQL 的 `llm_context` 資料表中記錄位元組長度、訊息／工具數量與 Token 用量，且不儲存提示詞或工具本文。

查詢彙總摘要（需管理員 JWT）：

```bash
curl -H "Authorization: Bearer $ARTEX_TOKEN" \
  "https://artex.example.com/api/llm/context/summary?days=30&top=20"
```

- **停用遙測**：設定 `ARTEX_CONTEXT_TELEMETRY=0`（或 `false`、`off`、`no`）並重新啟動 ARTEX。
- **清除舊資料列**：

```sql
DELETE FROM llm_context WHERE ts < now() - interval '30 days';
```

- **執行器快取前綴拆分**：`ARTEX_CACHE_PREFIX` **預設為開啟**，使同一任務內的同層執行器共用可快取的靜態系統提示詞前綴（`DynamicBoundary = 1` 之前的 `System[0]`）。設定 `ARTEX_CACHE_PREFIX=0` 可恢復為舊版未拆分提示詞。

## 任務歸檔儲存（S3）

任務歸檔預設儲存在本機磁碟。若要將冷資料 `.tar.zst` 任務封裝移至相容 S3 的儲存貯體，同時保留介面中的**歸檔**、**還原**與**刪除**功能，請配置以下伺服器環境變數並重新啟動 ARTEX：

```dotenv
ARTEX_ARCHIVE_STORAGE=s3
ARTEX_ARCHIVE_S3_ENDPOINT=https://s3.us-east-1.amazonaws.com
ARTEX_ARCHIVE_S3_REGION=us-east-1
ARTEX_ARCHIVE_S3_BUCKET=your-artex-archives
ARTEX_ARCHIVE_S3_PREFIX=artex/tasks
ARTEX_ARCHIVE_S3_SSE=AES256
```

- **加密**：`ARTEX_ARCHIVE_S3_SSE` 支援 `AES256`（SSE-S3，預設）或 `aws:kms`（SSE-KMS，可選填完整 ARN 於 `ARTEX_ARCHIVE_S3_KMS_KEY_ID`）。ARTEX 會透過 `HEAD` 驗證加密中繼資料，並在移除本機檔案前執行完整的 SHA-256 讀回校驗。
- **憑證**：使用 AWS SDK 預設憑證鏈（EC2/ECS 角色、共用配置檔），或以專屬的 `ARTEX_ARCHIVE_S3_ACCESS_KEY_ID` / `ARTEX_ARCHIVE_S3_SECRET_ACCESS_KEY` 覆寫。ARTEX 會在啟動時從處理程序環境中剝離歸檔憑證變數，確保 Agent Shell 與 MCP 伺服器絕不會繼承這些憑證。
- **路徑樣式端點**：若使用 MinIO 或路徑樣式 S3 伺服器，請設定 `ARTEX_ARCHIVE_S3_PATH_STYLE=true`。

在歸檔正式環境任務前，請先驗證儲存貯體的即時權限（上傳、校驗、下載、刪除）：

```bash
go run ./cmd/artex-archive-check
```

> [!IMPORTANT]
> S3 歸檔儲存屬於任務冷儲存，而非完整安裝備份。請務必另行備份 PostgreSQL、本機 `data/` 目錄（包含 `data/archives/tasks/.remote` 清理日誌），以及您的加密金鑰／角色。

## 下一步

- 在 [控制台](/help?topic=dashboard) 檢視即時執行器指標。
- 使用 [疑難排解](/help?topic=troubleshooting) 診斷執行期錯誤。
- 在 [工作空間與報告](/help?topic=workspace-reports) 中管理任務產物與交付文件。

<!-- en-sha: 6efa5ef8 -->
