# 工具与 Ghidra

在 **系统 → 工具** 中管理内置与自定义安全工具，了解 Docker 沙盒模式下脚本目标提取的行为方式，并启用可选的 Ghidra Sidecar 进行静态二进制分析。

![工具管理](/docs/images/{{locale}}/tools.webp)

[打开工具](/system/tools "cta")

## 系统工具与自定义工具

**系统 → 工具** 将工具分为两组：

- **内置工具** — ARTEX 核心工具（Bash、文件操作、HTTP、发现上报、`ghidra_*` 等）。您可以自定义描述、默认参数以及按智能体分配的绑定关系。
- **自定义工具** — 点击**创建自定义工具**，定义可复用的 `command`、`script` 或 `http` 处理器，并将其绑定到指定智能体。

> [!NOTE]
> 在 `ARTEX_SANDBOX=required` 模式下，Bash 以及自定义 `command`/`script` 工具会在按任务隔离的 Docker 执行器中运行，使用 `Dockerfile.worker` 中安装的软件包（Bash、curl、DNS 工具、Git、jq、Nmap 垫片、Python）。自定义 `http` 工具则在控制面板侧运行，并受任务范围强制约束。

## Docker 沙盒模式下的脚本目标提取

在 `ARTEX_SANDBOX=required` 模式下，Bash 以及渲染后的自定义 `command`/`script` 处理器都在强制的按任务出口代理之后运行：

- **默认安装（预置阻止规则生效）** — 由于四条预置的全局阻止规则默认开启，ARTEX 仍会对 Bash 与脚本正文执行经典目标提取扫描。不建议仅为绕过扫描而禁用全局阻止规则。
- **未启用任何全局/任务阻止规则或任务放行规则的任务** — 在 Bash/脚本正文中打印 URL、heredoc 或 IP 不再在扫描阶段触发目标门禁审批提示；实际网络连接仍由按任务出口代理依据已审批任务范围强制校验。
- **始终受门禁管控** — 原生 HTTP 工具、自定义 `http` 处理器、预检参数扫描、非托管远程工具、发现复测以及 `ARTEX_SANDBOX=off` 始终保留经典目标审批门禁。

## 使用 Ghidra 进行静态二进制分析

ARTEX 可通过可选的自托管 `ghidra-headless-rest` Sidecar 分析原生二进制文件（ELF、PE、Mach-O、`.so`/`.dll`）。分析过程纯属静态——Sidecar 绝不会执行上传的二进制文件。未配置该组件时，ARTEX 照常运行，`ghidra_*` 工具会返回 `"Ghidra is not configured"`。

### 启用 Ghidra Sidecar

使用附带的 Ghidra Compose 叠加文件启动 ARTEX：

```bash
docker compose -f docker-compose.yml -f docker-compose.ghidra.yml up -d
```

该 Sidecar 仅在内部 Docker 网络 `ghidra-internal`（`http://ghidra:9090`）上监听，**不向宿主机暴露端口**，且**无互联网出站能力**（`internal: true`）。它以只读模式运行，配置了 `cap_drop: [ALL]`、`no-new-privileges:true`、`mem_limit: 4g`、`cpus: 2.0` 以及 `MAX_CONCURRENT_ANALYSES: 1`（最大上传 512 MiB）。

如需让 ARTEX 指向位于带认证反向代理之后的外部 Sidecar，请在 `.env` 中设置以下变量：

```bash
ARTEX_GHIDRA_URL=http://ghidra.internal:9090
ARTEX_GHIDRA_API_KEY=your-bearer-token
```

> [!WARNING]
> 附带的 `biniamfd/ghidra-headless-rest` 镜像仅提供 `linux/amd64` 版本（在 arm64 上可通过模拟运行但速度明显更慢），且无内置认证。切勿将其端口直接暴露到宿主机；远程部署时请搭配认证代理与 `ARTEX_GHIDRA_API_KEY`。任务结束后请删除 `ghidra-data` 数据卷。

### 内置 Ghidra 工具

全部七个工具均内置于执行器（无需 MCP 服务器），读取输出在 96 KB 处截断并附带明确的截断说明：

| 工具 | 用途 |
| --- | --- |
| `ghidra_status` | 首次使用前检查 Sidecar 健康状态、版本与能力 |
| `ghidra_analyze` | 从执行器受限运行目录上传二进制文件并启动 `analyzeHeadless` |
| `ghidra_job` | 轮询任务状态（`queued`、`running`、`done`、`failed`、`cancelled`、`interrupted`） |
| `ghidra_attack_surface` | 按确定性风险评分对函数排序（`band`、`category`、`min_score`） |
| `ghidra_functions` | 按名称、显示名或地址列出并筛选函数 |
| `ghidra_decompile` | 返回指定函数入口地址的类 C 伪代码 |
| `ghidra_strings` | 提取超过最小长度的可打印字符串 |

攻击面评分仅作为审查优先级参考，而非漏洞证明——请务必在 `ghidra_decompile` 中核实发现，并引用 `job_id` 与函数地址。如需审计工具运行记录，请参阅 [工具执行与 LLM 录制](/help?topic=tool-execution-llm-records)。

## 离线 VEDAS 特征目录（CLI）

如果您维护了经过审查的本地 VEDAS 特征仓库（Nuclei 模板与 Suricata 规则），ARTEX 提供了一次性操作员 CLI，可在不启动服务端、不将目录挂载进执行器的前提下离线校验 SHA-256 清单并浏览元数据：

```bash
artex -vedas-catalog-root "$CATALOG_ROOT" -vedas-revision "$REVIEWED_SHA" \
  -vedas-query CVE-2026 -vedas-limit 20
```

由于执行器仅能访问其任务工作空间且没有逐模板审批记录，该目录为只读状态，不提供导入或自动激活操作。快照准备与清单校验步骤请参阅仓库中的 `docs/vedas-catalog.md`。

<!-- en-sha: f45ebbb2 -->
