# 配置您的首个 LLM

在规划器或执行器启动之前，ARTEX 至少需要一个健康的 LLM 配置。本教程将指导您接入模型提供商并通过实时连通性测试完成验证。

![LLM 配置界面](/docs/images/{{locale}}/llm.webp)

## 1. 打开大语言模型配置页面

前往 **AI 与工具 → 大语言模型**（[打开大语言模型](/system/llm "cta")）并创建一个新配置。

## 2. 填写模型提供商字段

选择与您的提供商匹配的 **Format**，并填写接口地址、模型名称和凭据：

| 提供商 | Format | 示例 Base URL | 示例模型 |
| --- | --- | --- | --- |
| Anthropic | `anthropic` | `https://api.anthropic.com` | `claude-sonnet-4-20250514` |
| OpenAI / 兼容接口 | `openai` | `https://api.openai.com/v1` | `gpt-4.1` |
| 本地 Ollama | `ollama` | `http://host.docker.internal:11434` | `qwen2.5:32b` |

对于可从 Docker 访问的本地 Ollama 实例，建议在保存前先在宿主机上验证接口是否可达：

```bash
curl -s http://localhost:11434/api/tags | head -c 300
```

> [!TIP]
> 运行本地模型（Ollama、vLLM 或 `llama-server`）需要足够大的上下文窗口，并确保 ARTEX 容器能够顺畅访问该服务。如果本地配置能够连接但在任务执行中停滞，请参阅 [LLM 配置与本地模型](/help?topic=llm-profiles)。

## 3. 保存、测试并设为激活

1. 点击**保存**以存储该配置。
2. 对该配置运行连接测试，确认状态徽章变为**正常**（Healthy）。
3. 点击**设为激活**，使新任务和对话会话默认使用该配置。

> [!IMPORTANT]
> 配置状态异常或缺少 API 密钥，是任务创建后一直停留在空闲状态的最常见原因。在发起测试任务前，请先确认徽章显示为**正常**。

## 下一步

- 准备好测试目标了吗？请继续阅读 [运行您的首个任务](/help?topic=first-engagement)。
- 需要故障转移池、按智能体绑定模型或本地模型调优？请参阅 [LLM 配置与本地模型](/help?topic=llm-profiles)。
- 连接测试失败？请查看 [故障排除](/help?topic=troubleshooting)。

<!-- en-sha: 3d2196d4 -->
