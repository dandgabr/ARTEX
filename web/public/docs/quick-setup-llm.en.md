# Configure your first LLM

ARTEX needs at least one healthy LLM profile before a planner or worker can start. This tutorial connects a provider and verifies it with a live test.

![LLM profiles screen](/docs/images/{{locale}}/llm.webp)

## 1. Open the LLM configuration screen

Navigate to **AI & Tools → LLM** ([Open LLM](/system/llm "cta")) and create a new profile.

## 2. Fill in the provider fields

Choose the **Format** that matches your provider and enter the endpoint, model name, and credentials:

| Provider | Format | Example Base URL | Example Model |
| --- | --- | --- | --- |
| Anthropic | `anthropic` | `https://api.anthropic.com` | `claude-sonnet-4-20250514` |
| OpenAI / compatible | `openai` | `https://api.openai.com/v1` | `gpt-4.1` |
| Local Ollama | `ollama` | `http://host.docker.internal:11434` | `qwen2.5:32b` |

For a local Ollama instance reachable from Docker, verify the endpoint from the host before saving:

```bash
curl -s http://localhost:11434/api/tags | head -c 300
```

> [!TIP]
> Running local models (Ollama, vLLM, or `llama-server`) requires a large enough context window and clean network reachability from the ARTEX container. If a local profile connects but stalls during tasks, see [LLM profiles and local models](/help?topic=llm-profiles).

## 3. Save, test, and set as active

1. Click **Save** to store the profile.
2. Run the connection test on the profile and confirm the status badge turns **Healthy**.
3. Click **Set as active** so new tasks and chat sessions use this profile by default.

> [!IMPORTANT]
> An unhealthy profile or missing API key is the most common reason tasks stay idle after creation. Confirm the badge shows **Healthy** before starting an engagement.

## Next steps

- Ready to test a target? Continue to [Run your first task](/help?topic=first-engagement).
- Need failover pools, per-agent model bindings, or local-model tuning? Read [LLM profiles and local models](/help?topic=llm-profiles).
- Connection test failed? Check [Troubleshooting](/help?topic=troubleshooting).
