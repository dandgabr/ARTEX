# MCP 服务器与集成

ARTEX 以双向方式参与模型上下文协议（MCP）：通过 **系统 → MCP** 在 ARTEX 智能体内部**消费外部 MCP 服务器**，以及通过 `artex-mcp-server` 将 **ARTEX 自身暴露**给外部 IDE 与 MCP 客户端。

![MCP 服务器配置](/docs/images/{{locale}}/mcp.webp)

[打开 MCP](/system/mcp "cta")

## 1. 在 ARTEX 智能体中消费 MCP 服务器（`/system/mcp`）

使用 **系统 → MCP** 注册外部工具服务器，并按智能体授予可见性。

### 远程 HTTP / SSE 服务器

1. 打开 **系统 → MCP** 并点击**添加 MCP 服务器**。
2. 选择 HTTP/SSE 传输方式，填写服务器的私有 Streamable HTTP 端点，并通过 ARTEX 密钥字段配置所需的 Bearer 令牌。
3. 点击**刷新**以发现工具，然后将该服务器绑定至目标智能体（或将其关联到某项 [技能](/help?topic=skills)，使其工具仅在该技能加载时才解锁）。

> [!WARNING]
> 默认阻止访问环回（Loopback）地址的 MCP 目标。设置 `ARTEX_MCP_ALLOW_LOCAL=1` 会为**所有**控制面板 MCP 连接开启环回访问——请仅在确有必要时启用。

### 按任务隔离的 stdio MCP 容器（`ARTEX_SANDBOX=required`）

当启用 `ARTEX_SANDBOX=required` 时，ARTEX 不会在控制面板直接运行本地 stdio MCP 服务器。相反，每个 stdio MCP 服务器都会以**按任务与 MCP 名称独立的 Docker 容器**运行，并由管理员维护、以只读方式挂载进 `artex-runner` 的 `mcp-profiles.json` 控制。

1. 在运行器的 Docker 引擎上预先构建或拉取 MCP 镜像（运行器绝不会按需拉取任意镜像）。
2. 在所有任务工作空间之外创建由管理员拥有的配置文件，例如 `/srv/artex/mcp-profiles.json`：

```json
{
  "rea": {
    "image": "artex-mcp-rea:local",
    "command": "/usr/local/bin/rea-task",
    "args": ["mcp"],
    "env": {
      "REA_JADX_HEAP_MIB": "2048"
    },
    "memory_mib": 4096
  }
}
```

3. 将该文件只读挂载至 `artex-runner`，设置 `ARTEX_MCP_PROFILES_FILE=/etc/artex/mcp-profiles.json`，然后重建运行器容器。
4. 在 **系统 → MCP** 中注册**同名**（`rea`）的 stdio 服务器，并绑定至所需智能体。

stdio MCP 容器的核心运行规则：

- **以运行器配置为准** — 在沙盒模式下，运行器配置文件中的 `image`、`command`、`args`、`env` 与 `memory_mib` 会覆盖 UI 表单中存储的值；任务和 LLM 无法注入 Docker 参数或镜像。
- **共享任务工作空间、隔离网络** — Bash 与 MCP 容器都在 `/workspace` 看到同一任务目录（只读根文件系统、uid/gid `10001`、2 CPU / 256 PID 上限），且仅接入位于范围出口代理之后的任务内部网络。
- **禁止密钥类环境变量** — 配置文件 `env` 拒绝凭据类命名（`*_KEY`、`*_TOKEN`、`*_PASSWORD`、`*_SECRET`）。
- **按任务发现工具** — 在没有任务上下文时，全局**刷新**无法发现工具；工具会在首次任务运行时自动发现。暂停或删除任务会清理其全部 MCP 容器。

## 2. 向 IDE 暴露 ARTEX（`artex-mcp-server`）

`artex-mcp-server` 可执行文件通过 MCP JSON-RPC 2.0 `stdio` 暴露运行中的 ARTEX 实例，使外部 IDE 和 MCP 客户端能够经由 ARTEX 认证 HTTP API 查看任务、覆盖率、发现、出网态势与报告，或发起任务与发现复测。

### 构建与配置

```bash
go build -trimpath -o artex-mcp-server ./cmd/artex-mcp-server
```

为您的 MCP 客户端配置两个环境变量：

| 变量 | 是否必需 | 说明 |
| --- | --- | --- |
| `ARTEX_URL` | 是 | ARTEX 的基础 `http://` 或 `https://` 地址（如 `http://127.0.0.1:8787`）。拒绝在 URL 中内嵌凭据。 |
| `ARTEX_TOKEN` | 建议 | 经由 `Authorization: Bearer <token>` 发送的操作员 Bearer JWT。绝不会记入日志或在报错中回显。 |

MCP 客户端配置示例：

```json
{
  "mcpServers": {
    "artex": {
      "command": "/usr/local/bin/artex-mcp-server",
      "env": {
        "ARTEX_URL": "http://127.0.0.1:8787",
        "ARTEX_TOKEN": "<operator-jwt>"
      }
    }
  }
}
```

### 暴露的工具与安全边界

- **只读工具** — `artex_health`、`artex_list_tasks`、`artex_get_task`、`artex_list_findings`、`artex_get_task_coverage`、`artex_get_task_frontier`、`artex_get_task_egress`、`artex_get_task_report`。
- **操作员操作** — `artex_create_task`、`artex_start_finding_retest`。
- **硬性护栏** — 目标门禁与命令拦截审批**绝不**通过 MCP 暴露（始终仅限在 Web UI 中人工处理）。拒绝 HTTP 重定向以防 Bearer 令牌泄漏，`task_id`/`finding_id` 必须为正整数，且载荷大小受限（JSON-RPC 输入上限 1 MiB，HTTP 响应上限 512 KiB）。

有关 MCP 容器如何继承任务出网策略，请参阅 [沙盒与出网控制](/help?topic=sandbox-egress)。

<!-- en-sha: e48cef8f -->
