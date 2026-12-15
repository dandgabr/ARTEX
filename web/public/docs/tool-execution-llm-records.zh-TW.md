# 工具執行與 LLM 錄製

使用 **證據 → 工具執行** 稽核 Agent 所執行的每項工具與 Shell 命令，並使用 **證據 → LLM 錄製** 捕獲及檢視原始模型提示詞與回應紀錄，以利除錯 Agent 行為。

## 稽核工具執行

開啟 [工具執行](/function/commands "cta")，依時間順序審閱跨任務執行的每一筆工具呼叫日誌。

![包含任務篩選、搜尋列與呼叫統計的工具執行表格](/docs/images/{{locale}}/commands.webp)

### 篩選與檢視執行紀錄

- 可依**任務**篩選，或在搜尋框輸入關鍵字以比對工具名稱、Shell 命令或 JSON 參數。
- 針對 Bash 呼叫，ARTEX 會自動展開 `{"command":"..."}`，直接在表格中顯示純命令內容；其他工具則顯示格式化後的 JSON 參數。
- 點擊任一列（`?command=` 會在瀏覽器歷史紀錄中追蹤開啟的面板）即可檢視完整輸入、stdout/stderr 輸出、結束狀態碼、耗時與時間戳記。

### 檢視呼叫統計

點擊**工具呼叫統計**開啟目前篩選資料集的**呼叫排行**對話框。您可藉此找出高雜訊工具、重複失敗或錯誤飆升的情形，再據以調整 [工具與 Ghidra](/help?topic=tools-ghidra) 綁定或 [攔截規則](/help?topic=interception-rules)。

## 錄製與檢視 LLM 互動

開啟 [LLM 錄製](/function/llm-records "cta") 以檢視每個回合完整的模型請求與回應內容、Token 數量與延遲。

![LLM 錄製開關、篩選列與提示詞／回應檢視器](/docs/images/{{locale}}/llm-records.webp)

> [!IMPORTANT]
> **LLM 錄製預設為關閉**（`settings.llm_record`）。關閉期間後端不會記錄任何提示詞／回應內容。在啟動想要追蹤的執行前，請先在頁面上開啟錄製開關。

### 篩選、檢視與清理紀錄

1. 開啟 **LLM 錄製**開關，開始捕獲規劃器、執行器與對話 Agent 的所有回合。
2. 依**任務**、**會話**或**模型**縮小範圍，定位特定的推理迴圈。
3. 點擊任一筆記錄（`?record=` 會追蹤目前選取項目），檢視格式化 JSON 請求、模型回應、工具呼叫、延遲與 Token 用量；您也可利用各窗格的複製按鈕匯出片段。
4. 除錯完成後，請關閉錄製開關，並使用任務層級的刪除動作清除特定任務所儲存的 LLM 紀錄。

> [!WARNING]
> 已錄製的 LLM 互動可能包含敏感的目標資料、會話權杖與工具輸出。當您不需要進行提示詞層級的鑑識分析時，請關閉錄製功能，並在分享備份前清除任務紀錄。

## 跨檢視關聯證據

若需建立完整的測試專案稽核軌跡，請搭配以下檢視：

- [流量、HAR、身分差異與代理伺服器](/help?topic=traffic-proxy) — 查看命令產生的原始 HTTP 封包。
- [日誌、遙測與系統配置](/help?topic=logs-settings) — 檢視處理程序層級的執行期日誌與上下文壓縮遙測（`ARTEX_CONTEXT_TELEMETRY`）。

```text
# Typical triage workflow
Tool Execution (failed command) -> Traffic (HTTP 403/500) -> LLM Recording (prompt & tool-call args)
```

<!-- en-sha: 6385e39a -->
