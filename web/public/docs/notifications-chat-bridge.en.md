# Notifications and chat bot

ARTEX separates **outbound notifications** (pushing finding alerts to chat, email, or webhooks) from the **inbound chat bot** (talking to ARTEX and approving actions from Telegram). You can use either feature independently or enable both together.

[Open Notifications](/system/notify "cta") [Open Chat bot](/system/chat-bridge "cta")

## Outbound notifications

![Notifications console](/docs/images/{{locale}}/notify.webp)

### Configure global notification settings

Open **Administration → Notifications** and review **Global settings**:

- **Link-back URL** — public base URL of your ARTEX console (for example, `https://artex.example.com`). Used for "View details" buttons in notifications and links in chat bot replies.
- **Digest interval (minutes)** — batching window (1–1440) for channels set to **Digest** mode.
- **Summary length (characters)** — maximum finding summary length (`0` disables truncation, max `4000`).
- **Assets listed per finding** — maximum affected assets shown per alert (`0` lists all, max `50`).

### Add a notification channel

1. Click **Add channel** under the **Channels** tab.
2. Enter a channel **Name** and choose a channel type:
   - **Slack** (Incoming Webhook URL)
   - **Microsoft Teams** (Power Automate workflow webhook URL; legacy Office 365 connectors are not accepted)
   - **Telegram** (`Bot Token`, `Chat ID`, optional self-hosted `API URL`)
   - **Email** (SMTP server, port `587` with STARTTLS or `465` with **Implicit TLS**, credentials, `From`, comma-separated `Recipients`)
   - **Generic Webhook** (Target URL, HTTP method, custom headers `KEY=VALUE`, optional Go body template)
   - **DingTalk**, **Feishu**, or **WeCom** (Webhook URL and optional signing secret)
3. Choose **Realtime** or **Digest** mode and configure filters: minimum severity (`Low`, `Medium`, `High`, `Critical`), vulnerability class include/exclude keywords, task IDs, asset IDs, and status-change notifications.
4. Save and click **Test** to verify delivery. Monitor retries and errors in the **Delivery log** tab.

Example **Generic Webhook** body template (always use `{{json ...}}` for string fields so quotes in titles never break JSON):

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

## Inbound chat bot (Telegram)

![Chat bot console](/docs/images/{{locale}}/chat-bridge.webp)

The chat bot connects over outbound HTTPS long polling (`getUpdates`), so ARTEX requires **no inbound port**.

### Connect and allowlist your chats

1. Create a dedicated bot with `@BotFather` and copy its token. Do not share a token already used by another poller or webhook.
2. Open **Administration → Chat bot**, paste the **Bot token**, toggle **Enabled**, and click **Save**.
3. Click **Test connection** to verify the bot identity. The **Status** card switches to **Online** once polling starts.
4. With **Allowed chat IDs** empty, the bot serves no chat. Send any message to the bot from your private chat or group — it replies once with a refusal naming the chat ID.
5. Paste the chat IDs (one per line; group IDs are negative such as `-1001234567890`) into **Allowed chat IDs**.
6. For groups, also add authorized operators' numeric user IDs to **Allowed user IDs (groups)**. Unlisted group members receive a refusal naming their user ID.
7. Save. Changes apply immediately without restarting ARTEX.

> [!WARNING]
> Every member of an allowed group can read all messages the bot sends there (task lists, findings, and approval prompts). Only allow groups where every member is authorized to see engagement metadata.

### Bot commands and remote approvals

| Command | Action |
| --- | --- |
| `/tasks` | List the 10 most recent tasks (pinned first) with status and finding counts. |
| `/task <id>` | Select the active task for this chat (omit `<id>` to view the current selection). |
| `/pause [id]` | Pause the selected or named task. |
| `/resume [id]` | Resume the selected or named task. |
| `/findings [id]` | Show finding counts and the 10 most severe findings. |
| `/whoami` | Display the current chat ID and your user ID. |
| `/help` | Show the command list. |

Any non-command message goes to the **main agent** of the selected task (the same conversation shown in [Chat](/help?topic=chat)).

When an interception rule or target gate requires approval on the selected task, the bot posts one-time **Allow** and **Block** buttons (valid for 30 minutes, backed by a single-use SHA-256 nonce) and records the approver as `telegram:<user id>` in [Approval records](/help?topic=approval-records).

> [!NOTE]
> **Send text excerpts** is off by default: replies only include fixed wording, titles, statuses, counts, and links. Turn it on only if the chat is permitted to receive filtered agent answers (code blocks dropped, common credentials masked, capped at 1,500 characters).

### Chat bridge API

Administrators can also manage the chat bridge over the authenticated HTTP API:

```bash
# Inspect status and masked configuration
curl -H "Authorization: Bearer $ARTEX_TOKEN" https://artex.example.com/api/chat-bridges

# Test the stored Telegram token
curl -X POST -H "Authorization: Bearer $ARTEX_TOKEN" https://artex.example.com/api/chat-bridges/telegram/test
```

## Next steps

- Audit remote and web approvals in [Approval records](/help?topic=approval-records).
- Interact with agents directly in the web console via [Chat](/help?topic=chat).
- Inspect `[tgbot]` log entries in [Logs, telemetry and system settings](/help?topic=logs-settings).
