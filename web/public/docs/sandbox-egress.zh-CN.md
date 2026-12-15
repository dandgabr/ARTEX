# 沙盒与出网控制

ARTEX 通过按任务隔离的 Docker 执行器、带 DNS 固定的范围出口代理，以及操作员已审批范围与智能体发现覆盖面之间的严格分离，将任务执行与特权控制平面彻底隔离。

[打开拦截规则](/system/intercept "cta")

## 架构与信任边界

在 `ARTEX_SANDBOX=required`（默认模式）下，ARTEX 将职责拆分到四个组件中：

```text
artex (panel: API, UI, DB, LLM keys, no docker.sock)
   │  Bearer ARTEX_RUNNER_TOKEN (internal runner-net)
   ▼
artex-runner (:8789, sole holder of /var/run/docker.sock)
   ├── artex-worker-<id>   (uid 10001, read-only rootfs, /workspace:rw only)
   │      │  per-task internal:true network (artex-task-<id>)
   │      ▼
   └── artex-egress-<id>   (HTTP CONNECT :3128, SOCKS5 :1080, DNS pinning)
          │  egress-net (and capture-net when traffic capture is on)
          ▼
       approved target  +  /app/data/egress-audit/<id>/egress.jsonl
```

1. **控制面板（`artex`）** — 运行 API、Web UI、调度器、LLM 循环与纯数据库工具。绝不挂载 `/var/run/docker.sock`，且在 `artex-runner` 不可用时拒绝回退到本地执行。
2. **运行器（`artex-runner`）** — 唯一挂载 Docker/Podman 套接字的服务，每个端点均通过 `ARTEX_RUNNER_TOKEN` 认证。负责为每个任务创建和清理一个执行器容器与一个出口代理容器。
3. **执行器（`artex-worker-<id>`）** — 以 `10001:10001` 身份运行，启用 `--read-only`、`--cap-drop ALL`、`--security-opt no-new-privileges:true`、`--pids-limit 512`、`--cpus 2`，默认 `--memory 2g`（可通过 `ARTEX_WORKER_MEMORY_MIB` 在 `512` 至 `32768` 之间调整），在 `/tmp` 与 `/home/exec` 上挂载有界 `tmpfs`，且仅挂载 `/app/data/tasks/<id>:/workspace:rw`。它**仅**接入内部网络 `artex-task-<id>`（无默认路由）。
4. **出口代理（`artex-egress-<id>`）** — 中介执行器的全部 HTTP/HTTPS CONNECT（`:3128`）与 SOCKS5（`:1080`）连接，自行执行带固定（Pinning）的 DNS 解析（消除 DNS 重绑定窗口），并将防篡改 JSONL 日志写入执行器无法读取或修改的 `/app/data/egress-audit/<id>/egress.jsonl`。

> [!IMPORTANT]
> 隔离粒度为**按任务**，而非按逻辑执行器或单条命令。同一任务内的并发 Bash 调用共享同一个容器与 `/workspace`。命令超时或断流会移除该执行器容器（终止该任务内所有并发命令与后台子进程），同时为重建的执行器保留 `/workspace`。

## 默认拒绝出网与永久禁止名单

未配置任何操作员审批范围的任务具有**零**出站网络权限。出口代理按以下顺序评估规则：

1. **无条件永久禁止名单（`ARTEX_NEVER_CIDRS`）** — 任何范围都无法放行环回地址、未指定地址、链路本地地址（`169.254.0.0/16`、`fe80::/10`）、云元数据端点（`169.254.169.254`、`168.63.129.16`、`100.100.100.200`、`fd00:ec2::254`、`fd20:ce::254`）、管理覆盖网段（`100.64.0.0/10`、`fd7a:115c:a1e0::/48`）、Docker 网桥网关，以及 `egress-net`、`capture-net` 与任务子网（含映射/NAT64 形式）。
2. **显式拒绝规则** — 全局资产拦截规则与任务级 `action=block` 规则（`exact_domain`、`domain_suffix`、`fuzzy_domain`、`exact_ip`、`cidr`）**优先于**白名单执行，并对解析后的 IP 同样生效。格式错误的规则默认失败关闭（fail closed）。
3. **白名单** — 操作员审批的域名后缀与显式 CIDR。私有 RFC1918 与非公网 IPv6 网段默认保持拒绝，除非操作员显式授予对应 CIDR 许可。

### 防止范围漂移（`approved_by_operator`）

只有操作员触发的操作才会将 `approved_by_operator = true` 并授予执行器出网权限：

| 来源 | 是否授予执行器出网权限？ |
| --- | --- |
| 创建任务时操作员选择的公司、任务范围 UI/API（`POST /api/tasks/{id}/scope`）、操作员重定目标或任务放行规则 | **是** |
| 智能体添加的范围（`add_task_scope`）或自动发现的资产（`insert_assets`） | **否**（仅作覆盖范围记录） |
| 审批通过目标门禁提示（手动或通过 Turbo 模式） | **否**（仅放行工具调用门禁） |

> [!WARNING]
> 在 [审批记录](/help?topic=approval-records) 中批准待处理的目标门禁请求仅放行工具调用门禁。要允许执行器访问新主机，请在任务页面的**测试范围**中将其添加并审批。出口代理返回的每一条 `HTTP 403` 拒绝信息都会明确提示这一点。

## 控制面板工具、流量捕获与 Nmap

- **控制面板侧 `WebFetch`、原生 HTTP 与共享浏览器** — 这些工具运行在执行器容器之外，但对每个 URL、重定向跳数及固定拨号都强制执行相同的任务 `EgressPolicy`。开启流量捕获时，`WebFetch` 与录制代理 HTTP 调用会通过任务策略固定上游连接，使 DNS 重绑定无法绕过限制。
- **执行器流量捕获** — 启用 `traffic_capture` 后，`artex-egress-<id>` 会携带每次启动生成的捕获令牌，将允许的 HTTP(S) 请求串联至控制面板的录制代理（通过 `capture-net` 访问 `artex:8788`），录制代理再将上游拨号交回出口代理的直连端口（`:3129`）。若录制代理不可达，请求会返回 `502` 而绝不绕过捕获。SOCKS5 流量受出口代理管控，但不做录制。
- **Nmap 垫片** — 由于执行器没有默认路由，`/usr/local/bin/nmap` 是通过 `artex-egress-<id>` 的 SOCKS5 执行 TCP connect 扫描的垫片程序。原始 SYN、UDP、ICMP、`-sV`、`-sC` 和 `-O` 均会被拒绝；非开放端口报告为 `inconclusive`，因为无法区分代理拒绝与端口关闭。
- **发现复测** — 每次复测都会创建临时执行器、代理和工作空间（`tasks/retest-<conversation-id>`），继承源任务当前的操作员审批范围，并在结束后自动清理容器。

## 检查生效的出网策略与已知边界

打开任务的**总览**标签页，查看**任务出网**卡片（由 `GET /api/tasks/{id}/egress` 提供数据），即可检查当前沙盒模式、下发给 `artex-egress-<id>` 的精确 `domains` 与 `cidrs`，以及 `egress.jsonl` 的最新记录。

审计测试任务时请牢记以下架构边界：

- **不透明隧道 vs. URL 索引** — `egress.jsonl` 记录连接元数据（`task`、`time`、`host`、`port`、解析后的 IP、协议、决策、字节数）。CONNECT 与 SOCKS5 记录不会索引完整 URL；如需完整 HTTP 请求/响应证据，请启用 [流量捕获](/help?topic=traffic-proxy)。
- **远端二次跳转** — Docker 与出口代理均无法控制远端目标自身的出站网络（例如已放行的目标 A 发起指向 B 的 SSRF 请求）。
- **降级模式（`ARTEX_SANDBOX=off`）** — 仅供本地开发按需启用。启动时会打印警告横幅，并在任务事件日志中写入 `sandbox=off`。切勿在共享或不可信环境中使用。

有关配置范围与黑名单，请参阅 [任务](/help?topic=tasks) 与 [资产拦截](/help?topic=asset-interception)。

<!-- en-sha: 45b1d677 -->
