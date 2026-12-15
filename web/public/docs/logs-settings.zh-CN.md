# 日志、遥测与系统配置

使用 **系统管理 → 日志** 查看实时运行活动，使用 **系统管理 → 系统配置** 调整全局行为，并通过环境变量配置 LLM 上下文遥测与 S3 任务归档存储。

[打开日志](/system/logs "cta") [打开系统配置](/system/settings "cta")

## 系统日志

![系统日志控制台](/docs/images/{{locale}}/logs.webp)

**系统管理 → 日志** 通过 Server-Sent Events（`/api/logs/stream`）实时推送后端日志，并支持向前翻页查看持久化历史日志（`/api/logs/history`）。

- **筛选（文本 / 标签）…** — 匹配日志消息或子系统标签中的子串（例如 `engine`、`planner`、`work#1`、`guard`、`tgbot`）。
- **级别按钮** — 在**全部**、`info`、`warn` 与 `error` 之间切换。
- **暂停 / 清空** — 排查异常激增时冻结自动滚动，或清空本地视口。
- **加载更早日志** — 拉取实时环形缓冲区之前存储的历史日志批次。

> [!TIP]
> 排查被拦截的命令或出网拒绝时，按 `guard` 或执行器标签（如 `work#1`）筛选即可快速定位具体规则或范围不匹配原因。

## 系统配置

![系统配置控制台](/docs/images/{{locale}}/settings.webp)

打开 **系统管理 → 系统配置** 调整运行时开关：

| 配置项 | 用途 |
| --- | --- |
| **流量捕获** | 将智能体的全部 HTTP 流量路由至录制 MITM 代理，并注入 `traffic_search` / `traffic_get` 工具。默认关闭；验证 HTTP 发现必需。 |
| **智能体自动流量绑定** | 允许报告智能体在创建发现时自动检索并绑定捕获的 HTTP 交互（默认关闭；会增加 Token 消耗）。 |
| **流量保留周期** | 自动删除超过 `N` 天的已录制 HTTP 流量（`0` 表示永久保留）。已绑定的发现证据副本不受影响；点击**立即清理**可马上执行。 |
| **并发设置 · 执行器数量** | 每个任务的并发执行器智能体数（默认 `3`）。对新启动的任务生效。 |
| **全局代理** | 将目标流量经由 `http`、`https` 或 `socks5` 代理出站。开启流量捕获时作为 MITM 上游代理，使忽略 `ALL_PROXY` 的工具也能走 SOCKS5。 |
| **操作约束注入** | 控制是否将任务放行/拒绝约束注入**规划器**和**执行器**提示词（默认均开启）。 |
| **网络搜索** | 总开关与搜索引擎选择（`DuckDuckGo`、`Brave`、`Tavily`、`Keenable` 或 `DeepSeek`），支持可选独立出口代理与**测试搜索**。 |
| **噪声配置 / DNSLog / SSRF 验证** | 控制扫描激进程度、Interactsh 带外回调配置及 SSRF 验证探测。 |
| **自定义脚本 · Python 解释器** | 自定义脚本工具使用的 Python 可执行文件或 venv 显式路径（留空时自动探测）。 |
| **实验性功能** | 切换 `noa 上下文压缩`（对新运行替代内置压缩）。 |
| **对话输入发送快捷键** | 浏览器本地快捷键偏好（保存在 `localStorage`，不跨浏览器同步）。 |

## LLM 上下文遥测

仅记录体积的按次调用上下文遥测（`ARTEX_CONTEXT_TELEMETRY`）**默认开启**。它会在 PostgreSQL 的 `llm_context` 表中记录字节长度、消息/工具计数以及 Token 用量，但不保存提示词或工具正文。

查询聚合摘要（需管理员 JWT）：

```bash
curl -H "Authorization: Bearer $ARTEX_TOKEN" \
  "https://artex.example.com/api/llm/context/summary?days=30&top=20"
```

- **关闭遥测**：设置 `ARTEX_CONTEXT_TELEMETRY=0`（或 `false`、`off`、`no`）并重启 ARTEX。
- **清理历史行**：

```sql
DELETE FROM llm_context WHERE ts < now() - interval '30 days';
```

- **执行器缓存前缀拆分**：`ARTEX_CACHE_PREFIX` **默认开启**，使同一任务中的并列执行器共享可缓存的静态系统提示词前缀（位于 `DynamicBoundary = 1` 之前的 `System[0]`）。设置 `ARTEX_CACHE_PREFIX=0` 可回退至旧版未拆分提示词。

## 任务归档存储（S3）

任务归档默认使用本地磁盘。如需将冷数据 `.tar.zst` 任务包迁移至兼容 S3 的存储桶，同时在界面中保留**归档**、**还原**与**删除**功能，请配置以下服务端环境变量并重启 ARTEX：

```dotenv
ARTEX_ARCHIVE_STORAGE=s3
ARTEX_ARCHIVE_S3_ENDPOINT=https://s3.us-east-1.amazonaws.com
ARTEX_ARCHIVE_S3_REGION=us-east-1
ARTEX_ARCHIVE_S3_BUCKET=your-artex-archives
ARTEX_ARCHIVE_S3_PREFIX=artex/tasks
ARTEX_ARCHIVE_S3_SSE=AES256
```

- **加密**：`ARTEX_ARCHIVE_S3_SSE` 支持 `AES256`（SSE-S3，默认）或 `aws:kms`（SSE-KMS，可在 `ARTEX_ARCHIVE_S3_KMS_KEY_ID` 中指定完整 ARN）。ARTEX 会通过 `HEAD` 校验加密元数据，并在删除本地文件前执行完整的 SHA-256 回读校验。
- **凭据**：使用 AWS SDK 默认凭据链（EC2/ECS 角色、共享配置）或专用的 `ARTEX_ARCHIVE_S3_ACCESS_KEY_ID` / `ARTEX_ARCHIVE_S3_SECRET_ACCESS_KEY` 覆盖。ARTEX 启动时会从进程环境中剥离归档凭据变量，确保智能体 Shell 与 MCP 服务器绝不会继承这些密钥。
- **路径风格端点**：对于 MinIO 或路径风格 S3 服务，请设置 `ARTEX_ARCHIVE_S3_PATH_STYLE=true`。

在归档生产任务前，先验证存储桶实时权限（上传、校验、下载、删除）：

```bash
go run ./cmd/artex-archive-check
```

> [!IMPORTANT]
> S3 归档存储属于任务冷存储，不能替代整站备份。请始终备份 PostgreSQL、本地 `data/` 目录（含 `data/archives/tasks/.remote` 清理日志）以及您的加密密钥/角色。

## 下一步

- 在 [控制台](/help?topic=dashboard) 查看实时执行器指标。
- 使用 [故障排除](/help?topic=troubleshooting) 诊断运行时错误。
- 在 [工作空间与报告](/help?topic=workspace-reports) 管理任务产物与交付报告。

<!-- en-sha: 6efa5ef8 -->
