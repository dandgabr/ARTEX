# 疑難排解

針對 LLM 配置檔、任務停滯、自架本地模型、出口／代理伺服器、瀏覽器自動化與日誌診斷的症狀對照排查參考。

[開啟日誌](/system/logs "cta") [開啟系統配置](/system/settings "cta") [開啟 LLM](/system/llm "cta")

## LLM 與供應商錯誤

| 症狀 | 可能原因 | 解決方法 |
| --- | --- | --- |
| 任務停留在**規劃中（Planning）**且始終未派發執行器 | 沒有正常的 LLM 配置檔、API 金鑰無效，或供應商熔斷器已開啟 | 開啟 **AI 與工具 → LLM**，對啟用中的配置檔執行健康檢查、檢視熔斷狀態、修正憑證或切換至故障轉移配置檔。 |
| LLM 呼叫出現 `401 Unauthorized` 或 `403 Forbidden` | API 金鑰已過期、撤銷或對應錯誤供應商；協定選錯（Anthropic 與相容 OpenAI） | 在 **AI 與工具 → LLM** 重新輸入金鑰，並確認 Base URL 與協定符合該供應商。 |
| 頻繁出現 `429` 速率限制或回合回應緩慢 | 過多並行執行器共用同一組受限金鑰 | 在 **管理 → 系統配置** 調低**工作並行數**，或在故障轉移池中新增備援配置檔。 |
| 建立任務後毫無動靜 | 規劃器正在等待失敗或逾時的 LLM 請求 | 檢視 **證據 → LLM 錄製**（`/function/llm-records`）以查看確切的 HTTP 狀態碼與錯誤本文。 |

## 任務卡住或無法啟動

| 症狀 | 可能原因 | 解決方法 |
| --- | --- | --- |
| 顯示「沒有可用的執行器」 | 執行器並行數為 `0` 或 `artex-runner` 容器已停止 | 在 **管理 → 系統配置** 將**工作並行數**設為 ≥ 1，並確認 `artex-runner` 正常運行（`docker compose ps`）。 |
| 任務啟動後立即因隔離錯誤失敗 | 執行器容器未通過沙箱隔離自我檢測（常見於未套用疊加檔的 macOS/Windows Docker Desktop） | 使用桌面版 Compose 疊加檔啟動（`docker-compose.desktop.yml`）。請務必保持啟用 `ARTEX_SANDBOX=required`。 |
| 執行器於任務中途暫停且無新發現 | 有待處理的人工審批阻擋了受控命令或目標 | 開啟 **安全護欄 → 審批記錄**（`/system/intercept/approvals`）或任務詳情頁，核准或拒絕待審請求。 |
| 探索過早結束且零發現 | 任務範圍過窄、目標無法連線，或遭全域資產規則封鎖 | 在 [任務](/help?topic=tasks) 檢查任務範圍、查看 [資產攔截](/help?topic=asset-interception)，並檢視任務的**覆蓋圖譜**。 |
| 報告標記為**已過期（Stale）** | 報告生成後證據有所變更（複測或新綁定流量） | 前往 [工作空間與報告](/help?topic=workspace-reports) 重新生成報告 — 系統絕不會靜默覆寫既有報告。 |

## 自架與本地模型（四項靜默阻礙）

在自架模型（Ollama、vLLM、`llama-server`、LM Studio）上，以下四項配置錯誤會在**沒有任何錯誤訊息**的情況下失效：發現雖然會出現，但目標持續保持未完成，任務最終因逾時結束，因為 `prove_goal` 要求具備已驗證的證據。

| 症狀 | 可能原因 | 解決方法 |
| --- | --- | --- |
| 已回報發現，但 `prove_goal` 持續拒絕，目標維持未完成直到逾時 | **1. 流量捕獲未開啟**（`traffic_capture` 預設關閉；HTTP 發現需要已驗證的捕獲流量才能證明目標） | 在 **管理 → 系統配置** 中開啟**流量捕獲**。 |
| 已捕獲流量，但 Web 發現仍未綁定流量供 `prove_goal` 使用 | **2. Agent 自動流量綁定未開啟**（`agent_traffic_binding` 預設關閉，會隱藏綁定工具與 `report_finding` 的流量欄位） | 在 **管理 → 系統配置** 中開啟 **Agent 自動流量綁定**。 |
| 模型伺服器回傳上下文溢位錯誤，或多回合後長時間停滯 | **3. `context_window_k` 留為 `0`**（ARTEX 預設將 `0` 視為 `200K` 視窗，導致 `128K` 以下模型在壓縮啟動前即溢位） | 在 **AI 與工具 → LLM** 中將該配置檔的**上下文視窗**設為略低於伺服器提供值（例如 `128K` 伺服器設為 `120`）。 |
| 模型伺服器排隊處理請求時，大量意圖觸發時間上限 | **4. 模型伺服器的並行插槽不足**（ARTEX 大約會同時發起 `workers + 3` 個並行模型呼叫） | 增加伺服器並行插槽（例如 2 個執行器配置 `llama-server --parallel 5`）或調低**工作並行數**。 |
| 事實引用了工具輸出，但始終不被計為證明 | 執行 `#1098` 之前的舊版，小型模型在呼叫 `record_fact` 時省略了 `confidence` | 升級 ARTEX，使具工具佐證的事實自動預設為 `observed`。 |

> [!TIP]
> 若要確認任務確實**憑證據完成**，請檢查每個已達成的目標是否都指明對應的證明發現或事實、Web 發現是否附帶角色為 `proof` 的綁定流量，且任務活動中多數 `prove_goal` 呼叫皆獲接受而非遭到拒絕。

## 代理伺服器、出口與沙箱

| 症狀 | 可能原因 | 解決方法 |
| --- | --- | --- |
| Agent 回報無法連線目標 | 目標位於任務授權範圍之外，或遭 [資產攔截](/help?topic=asset-interception) 封鎖 | 確認該主機／CIDR 是否在範圍內、檢查任務資料目錄下的 `data/egress-audit`，若已獲授權則核准該範圍項目並恢復任務。 |
| CLI 工具忽略已配置的 SOCKS5 **全域代理** | **流量捕獲**未開啟，因此工具必須自行遵循 `ALL_PROXY` | 在 **管理 → 系統配置** 開啟**流量捕獲**，讓 MITM 代理透明地透過上游 SOCKS5 代理撥號。 |
| S3 歸檔上傳遭拒 | 儲存貯體 SSE 模式或 KMS ARN 與 `ARTEX_ARCHIVE_S3_SSE` / `ARTEX_ARCHIVE_S3_KMS_KEY_ID` 不符，或端點回傳 HTTP 重新導向 | 對齊儲存貯體預設加密設定、改用不發生重新導向的最終 HTTPS 端點，並以 `go run ./cmd/artex-archive-check` 測試。 |

> [!WARNING]
> 切勿為了繞過隔離錯誤而停用 `ARTEX_SANDBOX=required` — 請改為修正容器執行環境或 Compose 疊加檔。

## 瀏覽器自動化

| 症狀 | 可能原因 | 解決方法 |
| --- | --- | --- |
| 無頭瀏覽器無法啟動或立即崩潰 | 共用記憶體（`/dev/shm`）不足，或 runner 容器缺少 Chromium 沙箱權能 | 確認 `artex-runner` 具備足夠的記憶體／shm 配置，並檢視 runner 日誌中的 Chromium stderr 輸出。 |
| 瀏覽器會話中出現 TLS 憑證錯誤 | 瀏覽器上下文尚未信任流量捕獲 MITM CA 憑證 | 切換**流量捕獲**後請重新啟動任務，讓執行器環境與瀏覽器上下文載入最新的 MITM CA。 |
| SPA 導覽不斷重導回登入頁 | 會話 Cookie 過期，或 CSRF／防機器人權杖於執行中途輪替 | 開啟 **證據 → 瀏覽器**（`/function/browser`）檢視即時會話／DOM 截圖，並更新憑證或透過 [對話](/help?topic=chat) 引導 Agent。 |

## 透過日誌進行診斷

回報問題或升級處理前，請先收集以下資訊：

1. **ARTEX 版本** — 啟動時會記錄於日誌中（`version x.y.z · linux/arm64 · go1.x · listening on :8787`）。
2. **即時與歷史日誌** — 在 **管理 → 日誌** 以 `error` 或 `warn` 篩選，或執行：

```bash
docker compose logs --since 30m artex artex-runner
```

3. **上下文大小遙測** — 檢查各執行器／模型的 Token 成長與快取命中率：

```bash
curl -H "Authorization: Bearer $ARTEX_TOKEN" \
  "https://artex.example.com/api/llm/context/summary?days=7&top=10"
```

> [!WARNING]
> 公開分享日誌前請務必先行審查。後端日誌與流量捕獲可能包含憑證、會話 Cookie 或敏感目標資料。

<!-- en-sha: cc03969f -->
