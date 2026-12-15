# 歡迎與初次存取

ARTEX 是一款由 LLM 驅動的自主滲透測試控制台，可在嚴格的範圍與出口控制下執行隔離的執行器沙箱。本教學將引導您完成首次登入，並介紹控制台的整體架構。

![ARTEX 控制台總覽](/docs/images/{{locale}}/dashboard.webp)

## 1. 取得一次性初始化令牌

全新安裝完成後，ARTEX 會在啟動時生成一組一次性的 **初始化令牌**。

1. 在瀏覽器開啟 ARTEX 網址（若為本地安裝，預設為 `http://localhost:8787`）。
2. 從伺服器日誌中讀取初始化令牌：

```bash
docker compose logs artex | grep "Setup token"
```

3. 在初始化畫面輸入您的**使用者名稱**、**密碼**以及**初始化令牌**，然後登入。

> [!NOTE]
> 初始化令牌僅在建立首位操作員帳號時需要輸入一次。後續登入只需使用您的使用者名稱與密碼即可。

## 2. 認識六大控制台區域

左側導覽列將 ARTEX 劃分為六個操作區域：

- **總覽** — [控制台](/dashboard)用於掌握即時系統態勢，[對話](/chat)用於與 Agent 互動並即時引導。
- **測試專案** — [任務](/function/tasks)、[發現](/function/findings)、[資產](/function/assets)、[資產同步](/function/sync) 與 [工作空間](/function/workspace)。
- **證據** — [流量](/function/traffic)、[瀏覽器](/function/browser)、[工具執行](/function/commands) 與 [LLM 錄製](/function/llm-records)。
- **AI 與工具** — [LLM](/system/llm)、[Agent](/system/agents)、[Skill](/system/skills)、[工具](/system/tools) 與 [MCP](/system/mcp)。
- **安全護欄** — [攔截規則](/system/intercept)、[資產攔截](/system/intercept/assets) 與 [審批記錄](/system/intercept/approvals)。
- **管理** — [通知推送](/system/notify)、[聊天機器人](/system/chat-bridge)、[日誌](/system/logs) 與 [系統配置](/system/settings)。

## 3. 瞭解安全邊界

每項任務都在隔離的執行器容器中運行，無法不受限制地存取網際網路。所有對外請求皆會通過受稽核的出口代理，僅放行任務已核准範圍內的主機。請參閱 [沙箱與出口控制](/help?topic=sandbox-egress) 以瞭解隔離機制與範圍閘道的運作方式。

> [!WARNING]
> 請僅針對您已取得明確授權的系統執行任務。務必將每項任務的測試範圍限制在已核准的網域、主機與網段內。

## 下一步

1. 在 [配置您的第一個 LLM](/help?topic=quick-setup-llm) 中連線模型供應商。
2. 在 [執行您的第一個任務](/help?topic=first-engagement) 中啟動並完成一次測試任務。

[開啟控制台](/dashboard "cta")

<!-- en-sha: cff0b0f4 -->
