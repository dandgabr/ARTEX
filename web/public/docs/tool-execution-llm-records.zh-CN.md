# 工具执行与 LLM 录制

使用 **功能 → 工具执行** 审计智能体运行的每条工具与 Shell 命令，使用 **功能 → LLM 录制** 捕获并检查原始模型提示词与响应记录，以便调试智能体行为。

## 审计工具执行

打开 [工具执行](/function/commands "cta") 按时间顺序查看跨任务执行的每一次工具调用日志。

![带任务筛选器、搜索栏与调用统计的工具执行表格](/docs/images/{{locale}}/commands.webp)

### 筛选并检查运行记录

- 按**任务**筛选，或在搜索框中输入关键字以匹配工具名、Shell 命令或 JSON 参数。
- 对于 Bash 调用，ARTEX 会自动解包 `{"command":"..."}` 并在表格中直接展示裸命令；其他工具则展示格式化后的 JSON 参数。
- 点击任意一行（`?command=` 会在浏览器历史记录中跟踪已打开的抽屉）即可查看完整输入、stdout/stderr 输出、退出状态码、耗时与时间戳。

### 查看调用统计

点击**调用统计**打开当前筛选数据集的**调用排行**对话框。在调整 [工具与 Ghidra](/help?topic=tools-ghidra) 绑定或 [拦截规则](/help?topic=interception-rules) 之前，可借此快速识别高噪工具、重复失败或错误激增。

## 录制并检查 LLM 交互

打开 [LLM 录制](/function/llm-records "cta") 检查每轮调用的完整模型请求与响应载荷、Token 计数及延迟。

![LLM 录制开关、筛选栏与提示词/响应检查器](/docs/images/{{locale}}/llm-records.webp)

> [!IMPORTANT]
> **LLM 录制默认关闭**（`settings.llm_record`）。关闭期间后端不会记录任何提示词或响应载荷。请在启动需要追踪的运行前，先在页面上开启录制开关。

### 筛选、检查与清理记录

1. 打开 **LLM 录制**开关，开始捕获规划器、执行器与对话智能体的交互轮次。
2. 按**任务**、**会话**或**模型**缩小范围，以定位特定的推理循环。
3. 点击某条记录（`?record=` 跟踪当前选中项）查看格式化 JSON 请求、模型响应、工具调用、延迟及 Token 消耗；使用各面板的复制按钮导出片段。
4. 调试结束后关闭录制开关，并使用任务级删除操作清理指定任务存储的 LLM 交互记录。

> [!WARNING]
> 录制的 LLM 交互可能包含敏感目标数据、会话令牌及工具输出。不需要提示词级取证时请关闭录制，并在分享备份前清理任务记录。

## 跨视图关联证据

要构建完整的测试审计链，可将这两个视图与以下页面配合使用：

- [流量、HAR、身份对比与代理](/help?topic=traffic-proxy) — 查看命令产生的原始 HTTP 报文。
- [日志、遥测与系统配置](/help?topic=logs-settings) — 查看进程级运行日志与上下文压缩遥测（`ARTEX_CONTEXT_TELEMETRY`）。

```text
# Typical triage workflow
Tool Execution (failed command) -> Traffic (HTTP 403/500) -> LLM Recording (prompt & tool-call args)
```

<!-- en-sha: 6385e39a -->
