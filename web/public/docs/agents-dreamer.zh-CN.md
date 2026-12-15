# 智能体与 Dreamer

在 **系统 → 智能体** 中自定义规划器与执行器的角色设定，绑定模型、工具、技能与 MCP 服务器，并按需为单个任务启用后台 **Dreamer** 信息整合。

![智能体配置页面](/docs/images/{{locale}}/agents.webp)

[打开智能体](/system/agents "cta")

## 配置智能体

**系统 → 智能体** 中的每个条目对应测试任务中的一个独立角色（如规划器、执行器或专项智能体）：

1. 从**智能体列表**中选择现有智能体，或新建一个智能体。
2. **模型绑定** — 保持为**跟随激活配置**以继承任务或全局 LLM 配置，或从 [LLM 配置与本地模型](/help?topic=llm-profiles) 中固定绑定一个专用配置。
3. **内置工具、技能与 MCP 可见性** — 勾选允许该智能体看到的内置工具、[技能](/help?topic=skills)与 [MCP 服务器](/help?topic=mcp)。关联到某项技能的工具在该技能加载前保持隐藏。
4. **系统提示词与审批策略** — 调整角色指令，并设定工具调用与 [拦截规则](/help?topic=interception-rules) 及人工审批的交互方式。

> [!NOTE]
> 模型与可见性变更仅对新启动的运行和会话生效。正在运行中的执行器会保持其启动时的配置快照。

## Dreamer 后台信息整合

**Dreamer** 是一项可选的按任务开启的后台轮次机制，用于复盘近期任务活动，并将遗漏的观察线索或跟进方向提升至任务探索图谱中。该功能**默认关闭**。

### Dreamer 工作原理

- **调度节奏与限额** — 每台服务器由单个顺序工作线程每分钟检查一次已启动、运行中、未暂停且未排队的任务。PostgreSQL 租约机制可防止多服务器重复处理。每个任务两次轮次之间至少间隔 **5 分钟**，且每个数据库自然日上限为 **48 次尝试**（重启服务或切换开关不会重置每日配额）。
- **有界且脱敏的输入** — 每轮最多读取 **20** 条未处理活动记录与 **4** 条近期事实，在调用模型前会剥离已存储的任务凭据及常见密钥模式。若凭据读取失败则默认失败关闭（fail closed）。
- **无工具调用与独立账本** — Dreamer 使用任务绑定的 LLM 配置（若未配置则使用全局配置）发送单次无工具补全请求（2 分钟超时、4096 Token 输出请求），不触发自动故障转移。Token 用量计入独立的 Dreamer 账本。
- **候选信息回写** — 批次发布时，每条候选信息会以 `origin: dreamer`、优先级 `5` 原子写入探索图谱：

| 候选类型 | 探索图谱回写形式 |
| --- | --- |
| `candidate_fact` | 携带证据引文的事实节点（`inferred` / `unverified`） |
| `relation` | 连接 `from_fact_id` 与 `to_fact_id` 的事实节点 |
| `advice` | 追溯至任务源事实的待处理意图节点 |

> [!WARNING]
> 启用 Dreamer 后，它会在**无需逐条审批**的情况下向任务添加未经验证的事实和待处理意图。这些节点会出现在 `graph_overview` 与 `list_facts` 中，并可能影响后续规划器与执行器的决策步骤。

### 为任务启用或禁用 Dreamer

在 [任务](/function/tasks "cta") 中打开目标任务并切换至其 Dreamer 标签页：

1. 切换**为此任务启用 Dreamer**并保存。仅打开该标签页只会读取当前状态。
2. 随时点击**重新加载**以刷新每日尝试次数、Token 总量（`input` / `output`）、上次完成时间与候选批次。
3. 关闭开关并保存即可停止新增写入。禁用 Dreamer 会立即使当前租约失效，但会保留已有的候选信息、事实与意图。

Dreamer 设置同时提供采用乐观并发控制（`revision`）的认证 REST 接口：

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

过期的 revision 会返回 HTTP `409`，防止并发编辑静默相互覆盖。暂停或停止任务会取消所有进行中的 Dreamer 轮次。

<!-- en-sha: 3aa003ba -->
