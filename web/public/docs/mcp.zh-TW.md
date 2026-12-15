# MCP 伺服器與整合

ARTEX 以雙向方式支援 Model Context Protocol（MCP）：透過 **AI 與工具 → MCP** 讓 ARTEX Agent **取用外部 MCP 伺服器**，以及透過 `artex-mcp-server` 將 **ARTEX 本身暴露**給外部 IDE 與 MCP 用戶端。

![MCP 伺服器配置](/docs/images/{{locale}}/mcp.webp)

[開啟 MCP](/system/mcp "cta")

## 1. 在 ARTEX Agent 中取用 MCP 伺服器（`/system/mcp`）

使用 **AI 與工具 → MCP** 註冊外部工具伺服器，並針對個別 Agent 授予可見性。

### 遠端 HTTP / SSE 伺服器

1. 開啟 **AI 與工具 → MCP** 並點擊**新增 MCP 伺服器**。
2. 選擇 HTTP/SSE 傳輸方式，輸入伺服器的私有 Streamable HTTP 端點，並透過 ARTEX 的機密欄位配置所需的 Bearer 權杖。
3. 點擊**重新整理**以探索工具，接著將該伺服器綁定至目標 Agent（或附加至某個 [Skill](/help?topic=skills)，使其工具僅在載入該 Skill 時才解鎖）。

> [!WARNING]
> 本機迴路（Loopback）MCP 目標預設會遭封鎖。設定 `ARTEX_MCP_ALLOW_LOCAL=1` 會為**所有**控制台 MCP 連線開啟本機迴路存取 — 請僅在明確需要時啟用。

### 任務範圍的 stdio MCP 容器（`ARTEX_SANDBOX=required`）

啟用 `ARTEX_SANDBOX=required` 時，ARTEX 不會在控制台直接執行本地 stdio MCP 伺服器。取而代之的是，每個 stdio MCP 伺服器都會**依任務與 MCP 名稱運行於專屬的 Docker 容器中**，並由管理員擁有、以唯讀方式掛載至 `artex-runner` 的 `mcp-profiles.json` 控制。

1. 在 runner 的 Docker 引擎上建置或拉取 MCP 映像（runner 絕不會依需求任意拉取映像）。
2. 在所有任務工作空間之外建立由管理員擁有的配置檔，例如 `/srv/artex/mcp-profiles.json`：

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

3. 將該檔案以唯讀方式掛載至 `artex-runner`，設定 `ARTEX_MCP_PROFILES_FILE=/etc/artex/mcp-profiles.json`，然後重建 runner。
4. 在 **AI 與工具 → MCP** 中以**相同名稱**（`rea`）註冊一個 stdio 伺服器，並綁定至所需的 Agent。

stdio MCP 容器的核心執行期規則：

- **以 runner 配置檔為準** — 在沙箱模式下，runner 配置檔中的 `image`、`command`、`args`、`env` 與 `memory_mib` 會覆寫介面表單儲存的值；任務與 LLM 無法注入 Docker 選項或映像。
- **共用任務工作空間、隔離網路** — Bash 與 MCP 容器皆會在 `/workspace` 看到任務目錄（唯讀根檔案系統、uid/gid `10001`、2-CPU / 256-PID 上限），並僅加入位於範圍出口代理後的任務內部網路。
- **禁止機密環境變數** — 配置檔的 `env` 會拒絕憑證命名格式（`*_KEY`、`*_TOKEN`、`*_PASSWORD`、`*_SECRET`）。
- **綁定任務的探索機制** — 全域**重新整理**在沒有任務的情況下無法探索工具；工具會在首次任務執行時探索。暫停或刪除任務會移除其所有 MCP 容器。

## 2. 將 ARTEX 暴露給 IDE（`artex-mcp-server`）

`artex-mcp-server` 執行檔透過 MCP JSON-RPC 2.0 `stdio` 暴露執行中的 ARTEX 實例，讓外部 IDE 與 MCP 用戶端能透過 ARTEX 的已驗證 HTTP API 檢視任務、覆蓋率、發現、出口態勢與報告，或啟動任務及發現複測。

### 建置與配置

```bash
go build -trimpath -o artex-mcp-server ./cmd/artex-mcp-server
```

使用兩個環境變數配置您的 MCP 用戶端：

| 變數 | 必填 | 說明 |
| --- | --- | --- |
| `ARTEX_URL` | 是 | ARTEX 的基礎 `http://` 或 `https://` URL（例如 `http://127.0.0.1:8787`）。URL 中不得內嵌憑證。 |
| `ARTEX_TOKEN` | 建議 | 透過 `Authorization: Bearer <token>` 傳送的操作員 Bearer JWT。絕不會被記錄於日誌或錯誤訊息中。 |

MCP 用戶端配置範例：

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

### 暴露的工具與安全邊界

- **唯讀工具** — `artex_health`、`artex_list_tasks`、`artex_get_task`、`artex_list_findings`、`artex_get_task_coverage`、`artex_get_task_frontier`、`artex_get_task_egress`、`artex_get_task_report`。
- **操作員動作** — `artex_create_task`、`artex_start_finding_retest`。
- **硬性安全護欄** — 目標閘道與命令攔截審批**絕不**透過 MCP 暴露（僅限人工於網頁介面操作）。系統會拒絕 HTTP 重新導向以防 Bearer 權杖外洩，`task_id`/`finding_id` 必須為正整數，且酬載大小受限（JSON-RPC 輸入上限 1 MiB、HTTP 回應上限 512 KiB）。

若需瞭解 MCP 容器如何繼承任務出口策略，請參閱 [沙箱與出口控制](/help?topic=sandbox-egress)。

<!-- en-sha: e48cef8f -->
