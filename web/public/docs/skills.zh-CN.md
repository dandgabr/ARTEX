# 技能

在 **系统 → 技能** 中浏览、安装、编写并绑定可复用的 `SKILL.md` 指南，以在各类测试任务中统一智能体的方法论。

![技能库](/docs/images/{{locale}}/skills.webp)

[打开技能](/system/skills "cta")

## 技能的工作原理

ARTEX 遵循 `agentskills.io` 规范：每个技能都是一个包含 `SKILL.md` 文件（YAML Frontmatter + Markdown 指令）及可选辅助脚本或参考文件的目录。

- **按智能体控制可见性** — 技能仅对被显式授予可见性的智能体可用（可在 **系统 → 技能** 或 [智能体与 Dreamer](/help?topic=agents-dreamer) 中配置）。
- **按需披露** — 智能体首先只看到技能名称与描述，仅当任务匹配时才加载完整的 `SKILL.md` 正文。
- **延迟解锁 MCP 工具** — 若某项技能关联了 MCP 服务器，该服务器的工具仅在该技能加载时才会披露并解锁，从而保持基础工具目录精简。

> [!TIP]
> 建议让每个技能聚焦于单一方法论（例如 `ghidra`、`api-recon` 或 `finding-evidence`）。简短具体的指南可减少上下文膨胀，并显著提升小型模型的遵循度。

## 创建或上传技能

1. 打开 **系统 → 技能**。
2. 选择以下两种创建方式之一：
   - **创建技能** — 直接在编辑器中编写技能名称、描述及 `SKILL.md` Markdown 内容。
   - **上传压缩包** — 上传包含 `SKILL.md`（及同目录辅助文件）的 `.zip` 压缩包。若已存在同名技能，需确认是否覆盖。
3. 选择创建后应可见该技能的智能体。

### 最小 `SKILL.md` 结构

```markdown
---
name: api-auth-check
description: "Verify broken object-level and function-level authorization on REST APIs. Invoke when an engagement includes authenticated JSON endpoints."
---

# API authorization verification

1. Capture a baseline request for a low-privilege user and record the resource ID.
2. Replay the request with a second identity and compare status codes and response bodies.
3. Confirm the finding with bound HTTP traffic before calling `report_finding`.
```

> [!IMPORTANT]
> 请将 `description` 字段写为清晰的触发条件（“该技能的作用以及何时使用”）。智能体依赖这段文本来决定是否加载该技能。

## 管理可见性与审计使用情况

- **授予或撤销可见性** — 在技能库中选中任意技能，切换可加载该技能的智能体。
- **技能库总览** — 跟踪**技能总数**与**未使用技能**，及时清理智能体从未调用或描述过于模糊而无法触发的指南。
- **删除** — 删除技能会立即将其从技能库移除；进行中的会话仍会保留已加载到上下文中的内容。
- **审批护栏** — 即使在 Turbo 模式下，由智能体发起的技能持久化变更仍需操作员明确审批。详情请参阅 [拦截规则](/help?topic=interception-rules)。

## 修复调用缺口

当代理调用无法解析的技能时，技能页面会显示该缺口，并附上调用时的分类：

- **库中存在，未绑定到代理** — 点击 *绑定到代理* 会打开该代理的技能标签页并高亮该技能；绑定后下一次调用即可成功。
- **可能是现有技能的拼写错误** — 报告会给出真实名称；代理会被告知用它重试一次。
- **库中不存在** — 编写该技能，或如果是一次性的就丢弃该行。

当同一代理随后对同一技能的成功调用出现时，该缺口即从开放列表中移除。在缺口流上使用 `?resolved=1`（或打开审计视图）查看已修复的行。

## 在 Markdown 编辑器中编辑技能

技能文件编辑器提供 **编辑 / 分屏 / 预览** 三种模式：等宽原始文本编辑、并排预览（宽屏）以及渲染预览。工具栏包裹所选内容（粗体、斜体、标题、列表、引用、代码、链接），文本框中支持 `Ctrl+B / Ctrl+I / Ctrl+K`；`Ctrl+Shift+P` 循环切换模式。预览中会标记未保存的更改。编辑器下方的可选翻译面板仅用于阅读 — 代理仍读取磁盘上的文件。

## 引导导览

每个主要页面标题中都有一个不起眼的 `?`，可运行简短的引导导览，说明主要字段（任务创建、LLM 配置、worker 并发）。没有锚点的页面会回退到帮助中心的对应主题。


<!-- en-sha: 87d2f823 -->
