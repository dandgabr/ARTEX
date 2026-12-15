# 发现

“发现”是指在任务期间记录的、有证据支撑的已确认安全问题。使用 **测试任务 → 发现** 审阅证据、绑定捕获的 HTTP 流量、发起复测，并在导出报告前核实引用的安全公告。

![发现列表与详情视图](/docs/images/{{locale}}/findings.webp)

[打开发现](/function/findings "cta")

## 查看发现结构与严重级别

每条发现都会记录以下内容：

- **严重级别** — **严重**、**高危**、**中危**、**低危**或**信息**（操作员可在生成报告前调整）。
- **漏洞类别与说明** — 技术分类、受影响目标、安全影响与复现步骤。
- **关联流量与 PoC** — 原始命令输出以及捕获 HTTP 交互的不可变快照。

只有您保留的发现才会出现在最终报告中。您可以驳回误报，或运行**复测**（Retest），让智能体重新执行验证并在保留历史记录的同时附加最新证据。

## 绑定多流量证据

发现详情页中的**关联流量**区域支持跨页多选、角色分配、备注、排序和解除绑定。您也可以在**流量**页面多选记录，一键将其关联到已有发现。

每条绑定的流量交互都带有角色标识：

| 角色 | 用途 |
| --- | --- |
| `baseline` | 用于对比的正常对照请求/响应。 |
| `proof` | 直接证明漏洞存在的请求/响应。 |
| `verification` | 额外的确认或影响范围验证。 |
| `supporting` | 辅助上下文信息（默认）。 |

绑定快照按 SHA-256 哈希不可变地存储在可清理流量库之外，因此常规流量清理永远不会删除发现证据。从父任务继承的证据为只读状态，需在源任务中编辑。

### 启用智能体自动流量绑定

**智能体自动流量绑定**（`/api/settings` 中的 `agent_traffic_binding`）在 **系统管理 → 系统配置** 中**默认关闭**。

- **关闭**时，报告智能体不会检索原始流量或自动绑定记录；手动绑定、读取已保存快照与导出功能均正常工作。
- **开启**时，记录发现会触发报告智能体通过 `traffic_search` / `traffic_get` 核实真实记录，使用 `bind_finding_traffic` 完成绑定，并基于最新的 `evidence_version` 撰写报告。

```json
{
  "traffic_refs": [
    {"traffic_id": "tx_01a2b3", "role": "baseline", "note": "Normal user request"},
    {"traffic_id": "tx_01a2b4", "role": "proof", "note": "Cross-tenant access response"}
  ]
}
```

> [!NOTE]
> 启用 `agent_traffic_binding` 会增加 LLM Token 消耗，因为报告智能体在绑定前需要检查请求与响应内容。变更将在下一次智能体运行时生效。若在报告生成后修改了绑定关系、角色、备注或顺序，报告会被标记为需要更新。

## 离线验证导出的 `md-zip` 证据

当您以 `md-zip` 格式导出现有发现时，ARTEX 会在 `evidence/<finding_id>/<binding_id>/` 下打包 `manifest.json`、`.http` 与 `.bin` 文件。接收方无需运行 ARTEX 实例即可离线校验归档完整性：

```bash
go build -o artex-evidence-verify ./cmd/artex-evidence-verify
./artex-evidence-verify -sha256 <sender-digest> findings-20260102-150405.zip
```

## 研判 CVE 与 GHSA 安全公告

当某条发现引用了 CVE 或 GHSA 编号时，请在定稿报告前手动核实其适用性：

1. 在 **NVD 漏洞检索**（`nvd.nist.gov/vuln/search`）或 **GitHub Advisory Database**（`github.com/advisories`）中查询精确编号。
2. 将公告中的受影响产品、版本范围和修复版本与目标上观测到的版本进行比对。
3. 在审阅备注中记录该编号、公告 URL、最后更新日期以及目标安装版本。若公告与观测版本不一致，请记录差异并暂缓判定适用性，直至确认。

> [!WARNING]
> 仅凭 CVE 或 GHSA 编号本身绝不能证明已安装版本存在漏洞。查询公开数据库时请仅使用公开编号，切勿将私有主机名、日志或凭据带出 ARTEX。

## 相关指南

- [流量、HAR、身份对比与代理](/help?topic=traffic-proxy) — 检查并关联捕获的 HTTP 交互。
- [工作空间与报告](/help?topic=workspace-reports) — 基于已确认发现生成并导出交付报告。
- [术语表](/help?topic=glossary) — ARTEX 证据与溯源术语的标准定义。

<!-- en-sha: 98876a48 -->
