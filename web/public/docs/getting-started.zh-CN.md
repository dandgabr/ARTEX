# 欢迎与首次访问

ARTEX 是一款由 LLM 驱动的自主渗透测试控制台，在严格的范围与出网控制下运行隔离的执行器沙盒。本教程将引导您完成首次登录，并介绍控制台的整体布局。

![ARTEX 控制台总览](/docs/images/{{locale}}/dashboard.webp)

## 1. 获取一次性初始配置令牌

全新安装时，ARTEX 会在启动时生成一个一次性的**初始配置令牌（Setup token）**。

1. 在浏览器中打开 ARTEX 地址（本地安装默认为 `http://localhost:8787`）。
2. 从服务端日志中读取初始配置令牌：

```bash
docker compose logs artex | grep "Setup token"
```

3. 在初始化页面输入您的**用户名**、**密码**以及 **Setup token**，然后登录。

> [!NOTE]
> 初始配置令牌仅在创建首个操作员账号时使用一次。后续登录只需使用用户名和密码。

## 2. 了解六个控制台区域

左侧导航栏将 ARTEX 划分为六个功能区域：

- **总览** — [控制台](/dashboard) 用于查看实时系统态势，[对话](/chat) 用于交互式引导智能体。
- **测试任务** — [任务](/function/tasks)、[发现](/function/findings)、[资产](/function/assets)、[资产同步](/function/sync) 和 [工作空间](/function/workspace)。
- **证据** — [流量](/function/traffic)、[浏览器](/function/browser)、[工具执行](/function/commands) 和 [LLM 录制](/function/llm-records)。
- **AI 与工具** — [大语言模型](/system/llm)、[智能体](/system/agents)、[技能](/system/skills)、[工具](/system/tools) 和 [MCP](/system/mcp)。
- **安全护栏** — [拦截规则](/system/intercept)、[资产拦截](/system/intercept/assets) 和 [审批记录](/system/intercept/approvals)。
- **系统管理** — [通知推送](/system/notify)、[聊天机器人](/system/chat-bridge)、[日志](/system/logs) 和 [系统配置](/system/settings)。

## 3. 理解安全边界

每项任务都在隔离的执行器容器中运行，无法不受限制地访问互联网。所有出站请求都会经过可审计的出口代理，仅放行任务已审批范围内的主机。有关隔离机制与范围门禁的工作原理，请参阅 [沙盒与出网控制](/help?topic=sandbox-egress)。

> [!WARNING]
> 仅对您已获得明确授权的系统运行任务。请始终将每个任务的测试范围严格限定在已批准的域名、主机和网段内。

## 下一步

1. 在 [配置您的首个 LLM](/help?topic=quick-setup-llm) 中接入模型提供商。
2. 在 [运行您的首个任务](/help?topic=first-engagement) 中启动并完成一次测试任务。

[打开控制台](/dashboard "cta")

<!-- en-sha: cff0b0f4 -->
