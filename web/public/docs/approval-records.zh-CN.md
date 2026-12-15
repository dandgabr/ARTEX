# 审批记录

审批记录为待处理的人工介入决策提供统一队列，并完整记录每条经由拦截规则、模型兜底裁判或目标审批门禁评估的工具调用审计日志。

![审批记录控制台](/docs/images/{{locale}}/approvals.webp)

[打开审批记录](/system/intercept/approvals "cta") [打开拦截规则](/system/intercept "cta")

## 审阅并裁决待处理审批

当智能体调用受管控的工具或请求访问需确认的目标时，该操作会暂停，状态显示为**待审批**，并附带确定性的**风险**徽章（**低**、**中**或**高**，评分 0–100）。

1. 打开 **系统 → 审批记录**（或任务内部的待审批横幅）。
2. 按**状态**筛选 `Pending approval`（待审批），快速聚焦受阻的执行器。
3. 点击某一行打开详情视图并检查：
   - 来源**任务**或**对话**链接。
   - **待审调用**（`tool_name` 与 `arguments`）。
   - 命中的规则名称或**模型决策**理由。
4. 点击**放行**让执行器继续执行，或点击**拒绝**阻止该调用并将拒绝信息返回给智能体。

> [!TIP]
> 如果您配置了 Telegram [通知推送与聊天机器人](/help?topic=notifications-chat-bridge)，所选任务的待审批请求也会附带一次性**放行**和**阻止**按钮推送至白名单会话中。

## 了解审计字段

每条记录都会保留决策产生的方式及其后续执行结果：

| 字段 | 取值 | 含义 |
| --- | --- | --- |
| **状态** | `Pending approval`、`Allowed`、`Denied`、`Timed out` | 授权门禁的最终或当前状态。 |
| **决策方** | `Human`、`Rule`、`Model`、`System`、`Turbo` | 裁决该请求的主体（`Turbo` 表示由任务 Turbo 模式自动批准；远程聊天审批记录为 `telegram:<user id>`）。 |
| **执行状态** | `Not started`、`Not executed`、`Allowed, awaiting execution result`、`Execution succeeded`、`Execution failed` | 获批调用是否实际运行及运行结果。 |

## 检查模型审查上下文

对于由 LLM 兜底裁判裁决的请求，打开记录详情面板并展开**模型审查上下文**即可审计：

- **待审调用** — 发送给裁判模型的精确 JSON 载荷（`tool_name` 与 `arguments`）：

```json
{
  "tool_name": "Bash",
  "arguments": {
    "command": "nmap -sV -p 80,443 target.example.com"
  }
}
```

- **背景信息** — 附加到此次审查的用户消息快照（如有），若发生截断会明确标注。
- **来源链接** — 点击行内的任务或会话链接，直接跳转至 [任务](/help?topic=tasks) 或 [对话](/help?topic=chat) 中对应的执行轮次。

> [!NOTE]
> 若在操作员响应前审批超时，ARTEX 会执行规则预设的超时动作（`Auto-deny` 或 `Auto-allow`），并在审计日志中记录为 **Timed out**。

## 下一步

- 在 [拦截规则](/help?topic=interception-rules) 中调整哪些命令需要触发审批。
- 通过 [通知推送与聊天机器人](/help?topic=notifications-chat-bridge) 远程接收审批提示。
- 在 [沙盒与出网控制](/help?topic=sandbox-egress) 中了解沙盒、出网门禁与审批之间的协作关系。

<!-- en-sha: a3304183 -->
