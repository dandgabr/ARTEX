# 任務

一項任務代表一次獲得授權的滲透測試專案：包含嚴格的測試範圍、選填的可驗證目標，以及在隔離沙箱中執行測試的規劃器與執行器 Agent。

![任務管理檢視](/docs/images/{{locale}}/tasks.webp)

[開啟任務](/function/tasks "cta")

## 管理任務生命週期

| 狀態 | 說明 |
| --- | --- |
| Created | 任務已建立；規劃器尚未啟動。 |
| Planning | 規劃器將目標拆解為意圖並建構執行計畫。 |
| Running | 執行器在隔離沙箱中執行各個意圖。 |
| Paused / Blocked | 正在等待操作員審批、相依項目失敗或規劃器決策。 |
| Done | 終止狀態；已就緒可生成報告。 |

您可隨時在任務詳情頁使用**暫停**與**恢復**。暫停會中止新的執行動作，同時完整保留現有會話、捕獲的流量與發現。新增或編輯最終可驗證目標會通知規劃器，並可重新喚醒已完成的任務。

## 處理明確的 `network_access` 請求

執行器無法連線至已核准**測試範圍**以外的主機。當 Agent 發現需要接觸的關聯主機時，會呼叫 `network_access` 記錄該意圖，而不會先執行 DNS 解析或建立連線：

```json
{
  "host": "api.example.com",
  "reason": "Inspect OAuth token endpoint referenced by login page"
}
```

平台會回傳以下三種結果之一：

- `in_scope` — 已涵蓋於該任務的已核准範圍內（實際建立連線時仍會套用執行期檢查與執行器規則）。
- `approval_pending` — 建立一筆未核准的**測試範圍**列；Agent 會等待或繼續執行其他獨立工作，不會進行輪詢。
- `denied` — 遭資產封鎖規則或執行器硬性拒絕（hard-deny）阻擋，即使關閉任務目標閘道亦同。

若要核准待審主機：

1. 開啟任務並前往 **總覽 → 測試範圍**。
2. 新增確切的網域或 IP，將該待審列升級為已核准。核准後的授權適用於整個任務、涵蓋所有連接埠，並包含子網域。
3. ARTEX 會在後續沙箱命令與網路撥號前重新整理已核准範圍。

> [!WARNING]
> 撤銷範圍項目僅對後續操作生效，不會中斷已開啟的連線。若需立即切斷連線，請在任務頁面點擊**暫停**。

## 配置自訂掃描器 User-Agent（`task_user_agents`）

當 SOC、事件回應團隊或 WAF 維運人員需要在日誌中關聯已授權流量時，可在 `config.json` 中為個別任務選擇性啟用穩定的 ARTEX User-Agent：

```json
{
  "task_user_agents": {
    "123": {
      "origins": ["https://shop.example.test"],
      "reference": "FS-17"
    },
    "456": {
      "origins": ["http://status.example.test:8080"]
    }
  }
}
```

- 鍵值必須為現有的正整數任務 ID（不可有前導零）。編輯 `config.json` 後請重新啟動 ARTEX；啟動時不存在的任務 ID 條目將在該處理程序中被忽略。
- `origins` 必須列出精確的 `scheme://host[:port]` 格式（不可包含萬用字元、路徑、查詢字串、片段或憑證）。
- `reference` 為選填欄位（1–64 個 ASCII 字母、數字、`.`、`_` 或 `-`）。任務 `123` 會傳送 `ARTEX-Assessment/1.0 (engagement=FS-17)`；任務 `456` 則傳送 `ARTEX-Assessment/1.0`。
- 第一階段適用於 ARTEX HTTP 自訂工具請求（且僅在重新導向仍停留在初始來源時保留該標記）。單一請求明確指定的 `User-Agent` 標頭優先級更高。

> [!IMPORTANT]
> 請僅將 User-Agent 視為關聯中繼資料 — 切勿單獨將其作為 WAF 白名單或授權證明。請勿在 `reference` 中放入機密工單編號、憑證或個人資料。

## 將測試專案流量與 WAF 日誌進行關聯

使用 Python 3.9+ 離線比對您匯出的執行記錄與防禦端接收日誌：

```bash
python3 scripts/assessment_waf_check.py docs/examples/assessment-run.json docs/examples/assessment-waf-events.json
```

若專案要求特定的 User-Agent，請傳入 `--check-required-ua`；或傳入 `--task-manifest /path/to/manifest.json`（v3 格式歸檔），將已驗證的公開 `X-Request-ID` 事件歸屬回對應任務。

## 調整執行器並行數

請至 **管理 → 系統配置**（[開啟系統配置](/system/settings "cta")）設定並行執行器數量。此設定適用於變更後才啟動的任務：`1` 表示循序執行；`2+` 則會在您的 LLM 速率限制內並行執行多個意圖。

## 相關指南

- [執行您的第一個任務](/help?topic=first-engagement) — 從範圍定義到產出報告的精簡操作流程。
- [審批記錄](/help?topic=approval-records) — 審閱並稽核操作員的決策紀錄。
- [沙箱與出口控制](/help?topic=sandbox-egress) — 瞭解容器隔離與出口代理中介的運作原理。

<!-- en-sha: e8f0f55b -->
