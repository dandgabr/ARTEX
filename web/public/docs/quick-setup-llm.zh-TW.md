# 配置您的第一個 LLM

在規劃器或執行器啟動之前，ARTEX 至少需要一個狀態正常的 LLM 配置檔。本教學將帶您連線模型供應商，並透過即時測試進行驗證。

![LLM 配置檔畫面](/docs/images/{{locale}}/llm.webp)

## 1. 開啟 LLM 配置畫面

前往 **AI 與工具 → LLM**（[開啟 LLM](/system/llm "cta")）並建立新的配置檔。

## 2. 填寫供應商欄位

選擇與您的供應商相符的**格式**，並輸入端點、模型名稱與憑證：

| 供應商 | 格式 | 範例 Base URL | 範例模型 |
| --- | --- | --- | --- |
| Anthropic | `anthropic` | `https://api.anthropic.com` | `claude-sonnet-4-20250514` |
| OpenAI／相容服務 | `openai` | `https://api.openai.com/v1` | `gpt-4.1` |
| 本地 Ollama | `ollama` | `http://host.docker.internal:11434` | `qwen2.5:32b` |

若使用可從 Docker 連線的本地 Ollama 實例，儲存前請先從主機驗證端點是否可達：

```bash
curl -s http://localhost:11434/api/tags | head -c 300
```

> [!TIP]
> 執行本地模型（Ollama、vLLM 或 `llama-server`）需要足夠大的上下文視窗，以及從 ARTEX 容器到模型端點的暢通網路連線。若本地配置檔可連線但在執行任務時停滯，請參閱 [LLM 配置檔與本地模型](/help?topic=llm-profiles)。

## 3. 儲存、測試並設為啟用

1. 點擊**儲存**以保存配置檔。
2. 對該配置檔執行連線測試，並確認狀態徽章變為**正常**。
3. 點擊**設為啟用**，使新任務與對話會話預設使用此配置檔。

> [!IMPORTANT]
> 配置檔狀態異常或缺少 API 金鑰，是任務建立後持續閒置的最常見原因。啟動測試專案前，請務必確認狀態徽章顯示為**正常**。

## 下一步

- 準備好測試目標了嗎？請繼續閱讀 [執行您的第一個任務](/help?topic=first-engagement)。
- 需要故障轉移池、依 Agent 綁定模型或調校本地模型？請參閱 [LLM 配置檔與本地模型](/help?topic=llm-profiles)。
- 連線測試失敗？請查看 [疑難排解](/help?topic=troubleshooting)。

<!-- en-sha: 3d2196d4 -->
