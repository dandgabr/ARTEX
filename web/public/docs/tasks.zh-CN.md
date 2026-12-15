# 任务

一个任务代表一次授权测试任务：包含严格的测试范围、可选的可验证目标，以及在隔离沙盒中执行测试的规划器与执行器智能体。

![任务管理视图](/docs/images/{{locale}}/tasks.webp)

[打开任务](/function/tasks "cta")

## 管理任务生命周期

| 状态 | 含义 |
| --- | --- |
| Created | 任务已创建；规划器尚未启动。 |
| Planning | 规划器将目标拆解为意图并构建执行计划。 |
| Running | 执行器在隔离沙盒中运行各个意图。 |
| Paused / Blocked | 等待操作员审批、失败的依赖项或规划器决策。 |
| Done | 终态；可开始生成报告。 |

您可以在任务详情页随时点击**暂停**或**继续**。暂停会停止新的执行，同时保留已有会话、捕获的流量和发现。添加或编辑可验证的最终目标会通知规划器，并可重新激活已完成的任务。

## 处理显式 `network_access` 请求

执行器无法访问已审批**测试范围**之外的主机。当智能体发现需要联系的关联主机时，会调用 `network_access` 记录该意图，而不会执行 DNS 解析或建立连接：

```json
{
  "host": "api.example.com",
  "reason": "Inspect OAuth token endpoint referenced by login page"
}
```

平台会返回以下三种结果之一：

- `in_scope` — 已包含在任务的审批范围内（实际发起连接时仍会执行运行时检查与运行器规则）。
- `approval_pending` — 创建一条未审批的**测试范围**记录；智能体会等待或转向处理其他独立任务，而不会轮询。
- `denied` — 被资产拦截规则或运行器硬拒绝策略阻止，即使任务目标审批门禁处于关闭状态也会拒绝。

要审批待处理的主机：

1. 打开任务并进入 **总览 → 测试范围**。
2. 添加精确的域名或 IP，将待审批记录升级为已审批。审批授权对整个任务生效，覆盖所有端口并包含子域名。
3. ARTEX 会在后续沙盒命令与网络拨号前刷新已审批范围。

> [!WARNING]
> 撤销范围记录仅对后续操作生效，不会中断已建立的连接。如需立即切断，请点击任务上的**暂停**。

## 配置自定义扫描器 User-Agent（`task_user_agents`）

当 SOC、应急响应团队或 WAF 运维人员需要在日志中关联授权测试流量时，可在 `config.json` 中为指定任务启用稳定的 ARTEX User-Agent：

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

- 键名必须是已存在的正整数任务 ID（不含前导零）。修改 `config.json` 后需重启 ARTEX；启动时不存在对应任务 ID 的条目将在该进程中被忽略。
- `origins` 必须列出精确的 `scheme://host[:port]`（不支持通配符、路径、查询参数、片段或凭据）。
- `reference` 为可选项（1–64 个 ASCII 字母、数字、`.`、`_` 或 `-`）。任务 `123` 会发送 `ARTEX-Assessment/1.0 (engagement=FS-17)`；任务 `456` 会发送 `ARTEX-Assessment/1.0`。
- 第一阶段适用于 ARTEX HTTP 自定义工具请求（仅在重定向仍停留在初始 origin 时保留该标识）。单个请求显式指定的 `User-Agent` 头优先级更高。

> [!IMPORTANT]
> 请仅将 User-Agent 视为日志关联元数据，切勿单独将其用作 WAF 白名单或授权凭据。请勿在 `reference` 中填写机密工单号、凭据或个人隐私数据。

## 将测试流量与 WAF 日志关联

使用 Python 3.9+ 离线比对导出的运行记录与防守方接收端日志：

```bash
python3 scripts/assessment_waf_check.py docs/examples/assessment-run.json docs/examples/assessment-waf-events.json
```

当项目要求精确匹配 User-Agent 时可传入 `--check-required-ua`；或传入 `--task-manifest /path/to/manifest.json`（v3 格式归档）将已核实的公开 `X-Request-ID` 事件归属回对应任务。

## 调整执行器并发数

在 **系统管理 → 系统配置**（[打开系统配置](/system/settings "cta")）中设置并发执行器数量。该设置对修改后启动的任务生效：`1` 表示串行执行；`2+` 会在您 LLM 速率限制范围内并行执行多个意图。

## 相关指南

- [运行您的首个任务](/help?topic=first-engagement) — 从定义范围到导出报告的最简操作指南。
- [审批记录](/help?topic=approval-records) — 审阅并审计操作员决策。
- [沙盒与出网控制](/help?topic=sandbox-egress) — 了解容器隔离与出口代理中介的工作原理。

<!-- en-sha: e8f0f55b -->
