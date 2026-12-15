# 通知推送与聊天机器人

ARTEX 将**出站通知推送**（将发现告警推送到聊天群、邮件或 Webhook）与**入站聊天机器人**（在 Telegram 中与 ARTEX 对话并审批操作）相互解耦。您可以单独使用其中任意一项，也可以同时启用。

[打开通知推送](/system/notify "cta") [打开聊天机器人](/system/chat-bridge "cta")

## 出站通知推送

![通知推送控制台](/docs/images/{{locale}}/notify.webp)

### 配置全局通知设置

打开 **系统管理 → 通知推送** 并检查**全局设置**：

- **回链地址（Link-back URL）** — ARTEX 控制台的外部访问基地址（例如 `https://artex.example.com`），用于通知中的“查看详情”按钮以及聊天机器人回复中的链接。
- **汇总间隔（分钟）** — 设为**汇总（Digest）**模式的渠道的批量合并窗口（1–1440）。
- **摘要长度（字符）** — 发现摘要的最大长度（`0` 表示不截断，最大 `4000`）。
- **单条发现展示资产数** — 每条告警最多列出的受影响资产数量（`0` 表示列出全部，最大 `50`）。

### 添加通知渠道

1. 在**渠道**标签页下点击**添加渠道**。
2. 填写渠道**名称**并选择渠道类型：
   - **Slack**（Incoming Webhook URL）
   - **Microsoft Teams**（Power Automate 工作流 Webhook URL；不再接受旧版 Office 365 连接器）
   - **Telegram**（`Bot Token`、`Chat ID`、可选自托管 `API URL`）
   - **Email**（SMTP 服务器、`587` 端口 STARTTLS 或 `465` 端口**隐式 TLS**、凭据、`From` 以及逗号分隔的 `Recipients`）
   - **通用 Webhook**（目标 URL、HTTP 方法、自定义请求头 `KEY=VALUE`、可选 Go 报文体模板）
   - **钉钉（DingTalk）**、**飞书（Feishu）**或**企业微信（WeCom）**（Webhook URL 与可选签名密钥）
3. 选择**实时（Realtime）**或**汇总（Digest）**模式并配置筛选条件：最低严重级别（`Low`、`Medium`、`High`、`Critical`）、漏洞类别包含/排除关键词、任务 ID、资产 ID 以及状态变更通知。
4. 保存并点击**测试**验证投递。可在**投递日志**标签页监控重试与错误记录。

**通用 Webhook** 报文体模板示例（字符串字段请始终使用 `{{json ...}}`，避免标题中的引号破坏 JSON 结构）：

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

## 入站聊天机器人（Telegram）

![聊天机器人控制台](/docs/images/{{locale}}/chat-bridge.webp)

聊天机器人通过出站 HTTPS 长轮询（`getUpdates`）连接，因此 ARTEX **无需开放任何入站端口**。

### 连接并将聊天加入白名单

1. 通过 `@BotFather` 创建专用机器人并复制令牌。请勿复用已被其他轮询器或 Webhook 占用的令牌。
2. 打开 **系统管理 → 聊天机器人**，粘贴 **Bot token**，开启**启用**开关并点击**保存**。
3. 点击**测试连接**验证机器人身份。轮询启动后，**状态**卡片会切换为**在线**。
4. 当**允许的 Chat ID**为空时，机器人不会响应任何会话。从您的私聊或群组向机器人发送任意消息，它会回复一次包含该 Chat ID 的拒绝提示。
5. 将 Chat ID（每行一个；群组 ID 为负数，例如 `-1001234567890`）粘贴到**允许的 Chat ID**中。
6. 对于群组，还需将授权操作员的数字用户 ID 添加到**允许的用户 ID（群组）**。未列入名单的群成员会收到附带其用户 ID 的拒绝提示。
7. 保存。变更立即生效，无需重启 ARTEX。

> [!WARNING]
> 白名单群组中的每位成员都能看到机器人发送的所有消息（任务列表、发现与审批提示）。请仅允许所有成员均获授权查看测试元数据的群组。

### 机器人命令与远程审批

| 命令 | 操作 |
| --- | --- |
| `/tasks` | 列出最近 10 个任务（置顶优先），附带状态与发现数量。 |
| `/task <id>` | 为当前会话选择活跃任务（省略 `<id>` 查看当前所选任务）。 |
| `/pause [id]` | 暂停当前选中或指定的任务。 |
| `/resume [id]` | 恢复当前选中或指定的任务。 |
| `/findings [id]` | 显示发现统计及最严重的 10 条发现。 |
| `/whoami` | 显示当前 Chat ID 与您的用户 ID。 |
| `/help` | 显示命令列表。 |

任何非命令消息都会发送给所选任务的**主智能体**（与 [对话](/help?topic=chat) 中展示的是同一会话）。

当所选任务上的拦截规则或目标审批门禁需要审批时，机器人会发送一次性的**放行**与**阻止**按钮（有效期 30 分钟，由单次 SHA-256 随机数保护），并在 [审批记录](/help?topic=approval-records) 中将审批人记为 `telegram:<user id>`。

> [!NOTE]
> **发送文本摘要**默认关闭：回复仅包含固定文案、标题、状态、数量与链接。仅当该聊天被允许接收经过滤的智能体回复（移除代码块、脱敏常见凭据、上限 1,500 字符）时才开启此项。

### 聊天桥接 API

管理员也可以通过认证 HTTP API 管理聊天桥接：

```bash
# Inspect status and masked configuration
curl -H "Authorization: Bearer $ARTEX_TOKEN" https://artex.example.com/api/chat-bridges

# Test the stored Telegram token
curl -X POST -H "Authorization: Bearer $ARTEX_TOKEN" https://artex.example.com/api/chat-bridges/telegram/test
```

## 下一步

- 在 [审批记录](/help?topic=approval-records) 中审计远程与 Web 端审批。
- 在 Web 控制台通过 [对话](/help?topic=chat) 直接与智能体交互。
- 在 [日志、遥测与系统配置](/help?topic=logs-settings) 中查看 `[tgbot]` 日志条目。

<!-- en-sha: 0d49f1f0 -->
