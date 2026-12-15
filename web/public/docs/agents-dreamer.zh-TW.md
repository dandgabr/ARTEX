# Agent 與 Dreamer

在 **AI 與工具 → Agent** 中自訂規劃器與執行器的角色設定，綁定模型、工具、Skill 與 MCP 伺服器，並可依任務選擇性啟用 **Dreamer** 背景整合。

![Agent 配置畫面](/docs/images/{{locale}}/agents.webp)

[開啟 Agent](/system/agents "cta")

## 配置 Agent

**AI 與工具 → Agent** 中的每個項目分別控制測試專案中的不同角色（例如規劃器、執行器或專職 Agent）：

1. 從**Agent 清單**選取既有 Agent，或建立新 Agent。
2. **模型綁定** — 保留為**跟隨啟用配置檔**以繼承任務或全域 LLM 配置檔，或從 [LLM 配置檔與本地模型](/help?topic=llm-profiles) 固定綁定專屬配置檔。
3. **內建工具、Skill 與 MCP 可見性** — 勾選允許此 Agent 看見的內建工具、[Skill](/help?topic=skills) 與 [MCP 伺服器](/help?topic=mcp)。與特定 Skill 關聯的工具在載入該 Skill 前會維持隱藏。
4. **系統提示詞與審批策略** — 調整角色指令，並選擇工具呼叫與 [攔截規則](/help?topic=interception-rules) 及人工審批的互動方式。

> [!NOTE]
> 模型與可見性變更將於新的執行與會話生效。執行中的執行器會保留啟動當下的配置快照。

## Dreamer 背景整合

**Dreamer** 是一項可選的單一任務背景回合，會檢視近期任務活動，並將遺漏的觀察結果或後續線索提升至任務的探索圖譜中。此功能**預設為關閉**。

### Dreamer 運作方式

- **頻率與上限** — 每台伺服器由一個循序背景工作者每分鐘檢查一次已啟動、執行中、未暫停且未排隊的任務，並以 PostgreSQL 租約（lease）防止跨伺服器重複處理。每項任務兩次回合之間至少間隔 **5 分鐘**，且每個資料庫日上限為 **48 次嘗試**（重啟或切換開關不會重設每日配額）。
- **受限且去敏的輸入** — 每次回合最多讀取 **20** 筆未處理活動記錄與 **4** 筆近期事實，並在呼叫模型前移除已儲存的任務憑證與常見機密樣式。若憑證讀取失敗則採預設拒絕（fail closed）。
- **無工具呼叫、獨立帳本** — Dreamer 使用任務儲存的 LLM 配置檔（若任務未指定則使用全域配置檔）發送單次無工具補全請求（2 分鐘期限、請求 4096 Token 輸出），且不啟用自動故障轉移。Token 用量記錄於獨立的 Dreamer 帳本。
- **候選項目寫回** — 當批次發布時，每個候選項目都會以 `origin: dreamer` 與優先級 `5` 原子性地提升至探索圖譜：

| 候選類型 | 寫回探索圖譜的內容 |
| --- | --- |
| `candidate_fact` | 攜帶證據引文的事實節點（`inferred` / `unverified`） |
| `relation` | 連結 `from_fact_id` 與 `to_fact_id` 的事實節點 |
| `advice` | 追溯至任務來源事實的開放意圖節點 |

> [!WARNING]
> 啟用 Dreamer 即允許其在**無須逐項審批**的情況下，向任務新增未驗證的事實與開放意圖。這些節點會出現在 `graph_overview` 與 `list_facts` 中，並可能影響後續規劃器與執行器的步驟。

### 在任務中啟用或停用 Dreamer

在 [任務](/function/tasks "cta") 中開啟目標任務並切換至其 Dreamer 分頁：

1. 切換**為此任務啟用 Dreamer**並儲存。單純開啟該分頁只會讀取目前狀態。
2. 隨時點擊**重新載入**以更新每日嘗試次數、Token 總量（`input` / `output`）、上次完成時間與候選批次。
3. 關閉開關並儲存即可停止新增。停用 Dreamer 會使目前租約失效，並完整保留既有的候選項目、事實與意圖。

Dreamer 設定亦提供採用樂觀並行控制（`revision`）的已驗證 REST 端點：

```bash
# Read current setting and revision
curl -sS -H "Authorization: Bearer $ARTEX_TOKEN" \
  "http://127.0.0.1:8787/api/tasks/42/dreamer/settings"

# Enable Dreamer using the revision returned above
curl -sS -X PUT -H "Authorization: Bearer $ARTEX_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"enabled":true,"revision":"0"}' \
  "http://127.0.0.1:8787/api/tasks/42/dreamer/settings"
```

過期的 `revision` 會回傳 HTTP `409`，避免並行編輯互相靜默覆寫。暫停或停止任務會取消進行中的 Dreamer 回合。

<!-- en-sha: 3aa003ba -->
