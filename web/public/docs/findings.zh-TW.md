# 發現

「發現」是指在任務執行期間記錄、經確認且具證據支撐的資安問題。請使用 **測試專案 → 發現** 來審閱證據、綁定捕獲的 HTTP 流量、觸發複測，並在匯出報告前驗證所引用的資安公告。

![發現列表與詳情檢視](/docs/images/{{locale}}/findings.webp)

[開啟發現](/function/findings "cta")

## 檢視發現結構與嚴重性

每項發現會記錄以下資訊：

- **嚴重性** — **嚴重**、**高危**、**中危**、**低危**或**資訊**（操作員可在生成報告前手動調整）。
- **漏洞類別與說明** — 技術分類、受影響目標、影響範圍與重現步驟。
- **關聯流量與 PoC** — 原始命令輸出，以及已捕獲 HTTP 互動的不可變快照。

僅有您保留的發現會出現在最終報告中。您可以駁回誤報，或執行**複測**讓 Agent 重新驗證並附加最新證據，同時完整保留歷史紀錄。

## 綁定多筆流量證據

發現詳情頁的**關聯流量**區塊支援跨頁多選、指派角色、新增備註、調整順序與解除綁定。您也可以在**流量**頁面多選多筆記錄，一次性連結至現有發現。

每筆綁定的流量互動都帶有一項角色：

| 角色 | 用途 |
| --- | --- |
| `baseline` | 作為對照組的正常請求與回應。 |
| `proof` | 直接證明漏洞存在的請求與回應。 |
| `verification` | 額外的確認或影響驗證。 |
| `supporting` | 輔助上下文資訊（預設值）。 |

已綁定的快照會以 SHA-256 雜湊值不可變地儲存在可清理流量儲存區之外，因此例行流量清理絕不會刪除發現證據。繼承自父任務的證據為唯讀狀態，如需修改請回到來源任務編輯。

### 啟用 Agent 自動流量綁定

**Agent 自動流量綁定**（`/api/settings` 中的 `agent_traffic_binding`）在 **管理 → 系統配置** 中**預設為關閉**。

- **關閉**時，報告 Agent 不會搜尋原始流量或自動綁定記錄；手動綁定、讀取已儲存快照與匯出功能皆正常運作。
- **開啟**時，記錄發現後會觸發報告 Agent 透過 `traffic_search` / `traffic_get` 驗證真實記錄、以 `bind_finding_traffic` 進行綁定，並依據最新的 `evidence_version` 撰寫報告。

```json
{
  "traffic_refs": [
    {"traffic_id": "tx_01a2b3", "role": "baseline", "note": "Normal user request"},
    {"traffic_id": "tx_01a2b4", "role": "proof", "note": "Cross-tenant access response"}
  ]
}
```

> [!NOTE]
> 啟用 `agent_traffic_binding` 會增加 LLM Token 消耗，因為報告 Agent 在綁定前需要檢視請求與回應內容。變更將於下一次 Agent 執行時生效。若報告撰寫完成後修改了綁定、角色、備註或順序，系統會將該報告標記為需要更新。

## 離線驗證匯出的 `md-zip` 證據

當您將發現匯出為 `md-zip` 時，ARTEX 會在 `evidence/<finding_id>/<binding_id>/` 目錄中打包 `manifest.json`、`.http` 與 `.bin` 檔案。接收方無須執行 ARTEX 實例即可離線驗證歸檔完整性：

```bash
go build -o artex-evidence-verify ./cmd/artex-evidence-verify
./artex-evidence-verify -sha256 <sender-digest> findings-20260102-150405.zip
```

## 分流 CVE 與 GHSA 資安公告

當發現引用了 CVE 或 GHSA 編號時，請在定稿報告前手動確認適用性：

1. 在 **NVD 漏洞搜尋**（`nvd.nist.gov/vuln/search`）或 **GitHub Advisory Database**（`github.com/advisories`）查詢確切的編號。
2. 比對公告所列受影響產品、版本範圍與修補版本，確認是否與目標上觀測到的版本相符。
3. 在審閱備註中記錄編號、公告網址、最後更新日期與目標安裝版本。若公告與觀測版本不一致，請註明差異並暫緩適用性判定，待進一步確認。

> [!WARNING]
> 單憑 CVE 或 GHSA 編號絕不足以證明目標安裝版本存在漏洞。查詢公開資料庫時請僅使用公開編號 — 切勿將內部主機名稱、日誌與憑證帶出 ARTEX。

## 相關指南

- [流量、HAR、身分差異與代理伺服器](/help?topic=traffic-proxy) — 檢視並連結已捕獲的 HTTP 互動。
- [工作空間與報告](/help?topic=workspace-reports) — 依據已確認的發現生成並匯出交付報告。
- [術語表](/help?topic=glossary) — ARTEX 證據與溯源術語的標準定義。

<!-- en-sha: 98876a48 -->
