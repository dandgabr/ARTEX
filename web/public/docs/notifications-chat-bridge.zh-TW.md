# 通知推送與聊天機器人

ARTEX 將**對外通知推送**（將發現告警推播至聊天室、電子郵件或 Webhook）與**對內聊天機器人**（從 Telegram 與 ARTEX 對話及審批操作）分離管理。您可單獨使用其中任一功能，或同時啟用。

[開啟通知推送](/system/notify "cta") [開啟聊天機器人](/system/chat-bridge "cta")

## 對外通知推送

![通知推送控制台](/docs/images/{{locale}}/notify.webp)

### 配置全域通知設定

開啟 **管理 → 通知推送** 並檢視**全域設定**：

- **回連 URL** — 您的 ARTEX 控制台公開基礎 URL（例如 `https://artex.example.com`），用於通知中的「檢視詳情」按鈕以及聊天機器人回覆中的連結。
- **彙整間隔（分鐘）** — 設定為**彙整（Digest）**模式的通道所使用的批次彙整視窗（1–1440）。
- **摘要長度（字元）** — 發現摘要的最大長度（`0` 表示不截斷，上限 `4000`）。
- **每項發現展示的資產數** — 單筆告警顯示的受影響資產數量上限（`0` 表示全部列出，上限 `50`）。

### 新增通知通道

1. 在**通道**分頁下點擊**新增通道**。
2. 輸入通道**名稱**並選擇通道類型：
   - **Slack**（Incoming Webhook URL）
   - **Microsoft Teams**（Power Automate 工作流程 Webhook URL；不支援舊版 Office 365 連接器）
   - **Telegram**（`Bot Token`、`Chat ID`、選填自架 `API URL`）
   - **電子郵件**（SMTP 伺服器、使用 STARTTLS 的連接埠 `587` 或**隱式 TLS** 的 `465`、憑證、`寄件者`、以逗號分隔的`收件者`）
   - **通用 Webhook**（目標 URL、HTTP 方法、自訂標頭 `KEY=VALUE`、選填 Go 本文範本）
   - **釘釘（DingTalk）**、**飛書（Feishu）**或**企業微信（WeCom）**（Webhook URL 與選填簽章密鑰）
3. 選擇**即時**或**彙整**模式並設定篩選條件：最低嚴重性（`低危`、`中危`、`高危`、`嚴重`）、漏洞類別包含／排除關鍵字、任務 ID、資產 ID 與狀態變更通知。
4. 儲存並點擊**測試**以驗證投遞。您可在**投遞日誌**分頁監控重試與錯誤。

**通用 Webhook** 本文範本範例（字串欄位請務必使用 `{{json ...}}`，避免標題中的引號破壞 JSON 結構）：

```json
{
  "title": {{json .Title}},
  "count": {{.Count}},
  "url": {{json .HomeURL}},
  "items": [
    {{- range $i, $it := .Items -}}
    {{- if $i }},{{ end -}}
    {"name": {{json $it.Name}}, "severity": {{json $it.Severity}}, "detail": {{json $it.DetailURL}}}
    {{- end -}}
  ]
}
```

## 對內聊天機器人（Telegram）

![聊天機器人控制台](/docs/images/{{locale}}/chat-bridge.webp)

聊天機器人採用對外 HTTPS 長輪詢（`getUpdates`）連線，因此 ARTEX **無須開放任何對內連接埠**。

### 連線並設定聊天室白名單

1. 透過 `@BotFather` 建立專屬機器人並複製其權杖。切勿共用已被其他輪詢器或 Webhook 使用中的權杖。
2. 開啟 **管理 → 聊天機器人**，貼上 **Bot 權杖**、開啟**啟用**開關，然後點擊**儲存**。
3. 點擊**測試連線**驗證機器人身分。開始輪詢後，**狀態**卡片會切換為**在線**。
4. 當**允許的聊天室 ID**為空時，機器人不會回應任何聊天室。請從您的私訊或群組傳送任意訊息給機器人 — 它會回覆一次拒絕訊息並附上該聊天室 ID。
5. 將聊天室 ID（每行一筆；群組 ID 為負數，例如 `-1001234567890`）貼入**允許的聊天室 ID**。
6. 若為群組，請同時將授權操作員的數字使用者 ID 加入**允許的使用者 ID（群組）**。未列入名單的群組成員會收到附帶其使用者 ID 的拒絕訊息。
7. 點擊儲存。變更會立即生效，無須重新啟動 ARTEX。

> [!WARNING]
> 允許群組中的每位成員都能閱讀機器人傳送至該群組的所有訊息（任務清單、發現與審批提示）。請僅允許全體成員皆有權檢視測試專案中繼資料的群組。

### 機器人指令與遠端審批

| 指令 | 動作 |
| --- | --- |
| `/tasks` | 列出最近 10 項任務（置頂優先），附帶狀態與發現數量。 |
| `/task <id>` | 為目前聊天室選取作用中任務（省略 `<id>` 可檢視目前選取項目）。 |
| `/pause [id]` | 暫停目前選取或指定 ID 的任務。 |
| `/resume [id]` | 恢復目前選取或指定 ID 的任務。 |
| `/findings [id]` | 顯示發現總數與最嚴重的 10 項發現。 |
| `/whoami` | 顯示目前的聊天室 ID 與您的使用者 ID。 |
| `/help` | 顯示指令清單。 |

任何非指令訊息都會轉交給所選任務的**主 Agent**（與 [對話](/help?topic=chat) 中顯示的為同一會話）。

當所選任務觸發需要審批的攔截規則或目標閘道時，機器人會傳送一次性**允許**與**封鎖**按鈕（有效期 30 分鐘，採用單次使用 SHA-256 nonce），並在 [審批記錄](/help?topic=approval-records) 中將審批者記錄為 `telegram:<user id>`。

> [!NOTE]
> **傳送文字摘錄**預設為關閉：回覆僅包含固定文案、標題、狀態、數量與連結。唯有當該聊天室獲准接收過濾後的 Agent 回覆（移除程式碼區塊、遮罩常見憑證、上限 1,500 字元）時，才應開啟此選項。

### 聊天橋接 API

管理員亦可透過已驗證的 HTTP API 管理聊天橋接：

```bash
# Inspect status and masked configuration
curl -H "Authorization: Bearer $ARTEX_TOKEN" https://artex.example.com/api/chat-bridges

# Test the stored Telegram token
curl -X POST -H "Authorization: Bearer $ARTEX_TOKEN" https://artex.example.com/api/chat-bridges/telegram/test
```

## 下一步

- 在 [審批記錄](/help?topic=approval-records) 中稽核遠端與網頁審批紀錄。
- 透過 [對話](/help?topic=chat) 直接在網頁控制台與 Agent 互動。
- 在 [日誌、遙測與系統配置](/help?topic=logs-settings) 中檢視 `[tgbot]` 日誌項目。

<!-- en-sha: 0d49f1f0 -->
