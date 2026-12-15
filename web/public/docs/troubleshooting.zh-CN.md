# 故障排除

面向 LLM 配置、任务停滞、自托管本地模型、出网/代理、浏览器自动化及日志诊断的“现象—修复”速查手册。

[打开日志](/system/logs "cta") [打开系统配置](/system/settings "cta") [打开大语言模型](/system/llm "cta")

## LLM 与模型提供商错误

| 现象 | 可能原因 | 解决方法 |
| --- | --- | --- |
| 任务一直停留在 **Planning**，从不调度执行器 | 没有健康的 LLM 配置、API Key 无效或提供商熔断器已断开 | 打开 **系统 → 大语言模型**，对激活配置执行健康测试、检查熔断状态、修正凭据或切换至故障转移配置。 |
| LLM 调用返回 `401 Unauthorized` 或 `403 Forbidden` | API Key 过期、被撤销或填错提供商；协议格式不匹配（Anthropic vs OpenAI 兼容） | 在 **系统 → 大语言模型** 重新填写密钥，并核对 Base URL 与协议格式是否匹配。 |
| 频繁触发 `429` 限流或响应缓慢 | 过多并发执行器共享同一个受限流的密钥 | 在 **系统 → 系统配置** 中降低**并发设置**，或在故障转移池中添加备用配置。 |
| 任务创建后毫无动静 | 规划器正在等待失败或超时的 LLM 请求 | 查看 **功能 → LLM 录制**（`/function/llm-records`）获取精确 HTTP 状态码和错误响应体。 |

## 任务卡住或无法启动

| 现象 | 可能原因 | 解决方法 |
| --- | --- | --- |
| 提示“无可用执行器（No workers available）” | 执行器并发数为 `0` 或 `artex-runner` 容器已停止 | 在 **系统 → 系统配置** 中将**并发设置**设为 ≥ 1，并检查 `artex-runner` 健康状态（`docker compose ps`）。 |
| 任务刚启动就因隔离错误立即失败 | 执行器容器未通过沙盒隔离自检（常见于未启用叠加文件的 macOS/Windows Docker Desktop） | 使用桌面版 Compose 叠加文件（`docker-compose.desktop.yml`）启动，并保持 `ARTEX_SANDBOX=required` 开启。 |
| 执行器在任务中途暂停且无新发现 | 存在待处理的人工审批，阻塞了受管控的命令或目标 | 打开 **系统 → 审批记录**（`/system/intercept/approvals`）或任务详情页，放行或拒绝待审请求。 |
| 探索提前结束且零发现 | 任务范围过窄、目标不可达或被全局资产拦截规则阻止 | 在 [任务](/help?topic=tasks) 中核查任务范围，检查 [资产拦截](/help?topic=asset-interception)，并查看任务的**覆盖图谱**。 |
| 报告被标记为**已过期（Stale）** | 报告生成后底层证据发生变更（复测或新绑定流量） | 在 [工作空间与报告](/help?topic=workspace-reports) 重新生成报告——系统绝不会静默覆盖已有报告。 |

## 自托管与本地模型（四个隐性阻碍）

在自托管模型（Ollama、vLLM、`llama-server`、LM Studio）上，有四项错误配置会**无报错静默失效**：发现已上报，但目标始终未关闭，任务一直运行至超时，因为 `prove_goal` 要求经核实的证据。

| 现象 | 可能原因 | 解决方法 |
| --- | --- | --- |
| 已有发现上报，但 `prove_goal` 持续拒绝，目标一直未关闭直至超时 | **1. 未开启流量捕获**（`traffic_capture` 默认关闭；HTTP 发现需要经核实的捕获流量才能证明目标） | 在 **系统管理 → 系统配置** 中开启**流量捕获**。 |
| 已捕获流量，但 Web 发现仍没有用于 `prove_goal` 的绑定流量 | **2. 未开启智能体自动流量绑定**（`agent_traffic_binding` 默认关闭，会隐藏绑定工具及 `report_finding` 的流量字段） | 在 **系统管理 → 系统配置** 中开启**智能体自动流量绑定**。 |
| 模型服务端报上下文溢出错误，或在多轮后长时间停滞 | **3. `context_window_k` 仍为 `0`**（ARTEX 将 `0` 默认视为 `200K` 窗口，导致 128K 或更小窗口的模型在触发压缩前就溢出） | 在 **系统 → 大语言模型** 中将该配置的**上下文窗口**设为略低于服务端实际窗口（例如 128K 服务端设为 `120`）。 |
| 模型服务端排队积压，导致大量意图触发超时 | **4. 模型服务端并发槽位不足**（ARTEX 大约发起 `workers + 3` 路并发模型调用） | 增加服务端并发槽位（例如 2 个执行器对应 `llama-server --parallel 5`），或降低**并发设置**。 |
| 事实引用了工具输出，但从未被视为有效证据 | 运行了 `#1098` 之前的旧版本，小型模型调用 `record_fact` 时遗漏了 `confidence` | 升级 ARTEX，使工具支撑的事实自动默认标记为 `observed`。 |

> [!TIP]
> 要确认一次运行是否**凭证据闭环完成**，请检查：每个已达成目标是否都列出了证明它的发现或事实、Web 发现是否携带角色为 `proof` 的绑定流量，以及任务活动中的绝大多数 `prove_goal` 调用是否均被接受而非拒绝。

## 代理、出网与沙盒

| 现象 | 可能原因 | 解决方法 |
| --- | --- | --- |
| 智能体报告无法访问目标 | 目标不在任务授权范围内，或被 [资产拦截](/help?topic=asset-interception) 阻止 | 确认主机/CIDR 位于范围内，检查任务数据目录下的 `data/egress-audit`，若已获授权则审批该范围记录后恢复任务。 |
| CLI 工具忽略了已配置的 SOCKS5 **全局代理** | 未开启**流量捕获**，因此各工具需自行遵循 `ALL_PROXY` | 在 **系统管理 → 系统配置** 中开启**流量捕获**，让 MITM 代理透明拨号至上游 SOCKS5 代理。 |
| S3 归档上传被拒绝 | 存储桶 SSE 模式或 KMS ARN 与 `ARTEX_ARCHIVE_S3_SSE` / `ARTEX_ARCHIVE_S3_KMS_KEY_ID` 不匹配，或端点返回 HTTP 重定向 | 对齐存储桶默认加密方式，使用无重定向的最终 HTTPS 端点，并运行 `go run ./cmd/artex-archive-check` 验证。 |

> [!WARNING]
> 切勿为绕过隔离报错而关闭 `ARTEX_SANDBOX=required`——请修复容器运行时或 Compose 叠加配置。

## 浏览器自动化

| 现象 | 可能原因 | 解决方法 |
| --- | --- | --- |
| 无头浏览器无法启动或启动后立即崩溃 | 运行器容器共享内存（`/dev/shm`）不足，或缺少 Chromium 沙盒所需能力 | 确保 `artex-runner` 具备充足的内存与 `/dev/shm` 配额，并检查运行器日志中的 Chromium stderr 输出。 |
| 浏览器会话内出现 TLS 证书错误 | 浏览器上下文尚未信任流量捕获 MITM CA 证书 | 切换**流量捕获**后重启任务，让执行器环境与浏览器上下文加载最新 MITM CA。 |
| SPA 导航不断跳回登录页 | 运行中途会话 Cookie 过期，或 CSRF/反自动化令牌发生轮换 | 打开 **功能 → 浏览器**（`/function/browser`），查看实时会话/DOM 截图，手动刷新凭据或通过 [对话](/help?topic=chat) 引导智能体。 |

## 通过日志诊断

在升级问题或提交工单前，请收集以下信息：

1. **ARTEX 版本** — 启动时打印在日志中（`version x.y.z · linux/arm64 · go1.x · listening on :8787`）。
2. **实时与历史日志** — 在 **系统管理 → 日志** 中按 `error` 或 `warn` 筛选，或运行：

```bash
docker compose logs --since 30m artex artex-runner
```

3. **上下文大小遥测** — 检查各执行器/模型的 Token 增长与缓存命中率：

```bash
curl -H "Authorization: Bearer $ARTEX_TOKEN" \
  "https://artex.example.com/api/llm/context/summary?days=7&top=10"
```

> [!WARNING]
> 公开分享日志前请务必审查内容。后端日志与流量捕获记录可能包含凭据、会话 Cookie 或敏感目标数据。

<!-- en-sha: cc03969f -->
