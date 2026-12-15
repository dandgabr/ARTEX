# 工具與 Ghidra

在 **AI 與工具 → 工具** 中管理內建與自訂資安工具、瞭解 Docker 沙箱模式下的腳本目標擷取行為，並啟用選用的 Ghidra Sidecar 進行靜態二進位分析。

![工具管理畫面](/docs/images/{{locale}}/tools.webp)

[開啟工具](/system/tools "cta")

## 系統工具與自訂工具

**AI 與工具 → 工具** 將工具分為兩大類：

- **內建工具** — ARTEX 核心工具（Bash、檔案操作、HTTP、發現回報、`ghidra_*` 等）。您可以自訂說明、參數預設值與個別 Agent 的綁定關係。
- **自訂工具** — 點擊**建立自訂工具**以定義可重複使用的 `command`、`script` 或 `http` 處理常式，並綁定至特定 Agent。

> [!NOTE]
> 在 `ARTEX_SANDBOX=required` 模式下，Bash 與自訂 `command`/`script` 工具會在單一任務專屬的 Docker 執行器內執行，使用 `Dockerfile.worker` 所安裝的套件（Bash、curl、DNS 工具、Git、jq、Nmap 墊片、Python）。自訂 `http` 工具則於控制台執行，並套用任務範圍強制檢查。

## Docker 沙箱模式下的腳本目標擷取

在 `ARTEX_SANDBOX=required` 模式下，Bash 與轉譯後的自訂 `command`/`script` 處理常式皆會透過強制的單一任務出口代理運行：

- **預設安裝（預設封鎖規則啟用中）** — 由於四條預設全域封鎖規則處於啟用狀態，ARTEX 會持續對 Bash 與腳本本文執行傳統的目標擷取掃描。不建議為了略過掃描而停用全域封鎖規則。
- **未啟用任何全域／任務封鎖或任務允許規則的任務** — 在 Bash／腳本本文中印出 URL、heredoc 或 IP 不會再於掃描階段觸發目標閘道審批提示；實際網路連線仍由單一任務出口代理依據已核准任務範圍強制控管。
- **一律受閘道控管** — 原生 HTTP 工具、自訂 `http` 處理常式、執行前參數掃描、非受管遠端工具、發現複測，以及 `ARTEX_SANDBOX=off` 模式一律保留傳統目標閘道。

## 使用 Ghidra 進行靜態二進位分析

ARTEX 可透過選用的自架 `ghidra-headless-rest` Sidecar 分析原生二進位檔（ELF、PE、Mach-O、`.so`/`.dll`）。分析過程完全靜態 — Sidecar 絕不會執行上傳的二進位檔。未配置時，ARTEX 仍可正常運作，且 `ghidra_*` 工具會回應 `"Ghidra is not configured"`。

### 啟用 Ghidra Sidecar

使用隨附的 Ghidra 疊加檔啟動 ARTEX：

```bash
docker compose -f docker-compose.yml -f docker-compose.ghidra.yml up -d
```

此 Sidecar 僅監聽內部 `ghidra-internal` Docker 網路（`http://ghidra:9090`），**不對主機發布連接埠**且**無對外網際網路出口**（`internal: true`）。它以唯讀模式運行，套用 `cap_drop: [ALL]`、`no-new-privileges:true`、`mem_limit: 4g`、`cpus: 2.0`，且 `MAX_CONCURRENT_ANALYSES: 1`（單檔上傳上限 512 MiB）。

若要改為將 ARTEX 指向位於驗證反向代理後的外部 Sidecar，請在 `.env` 中設定以下環境變數：

```bash
ARTEX_GHIDRA_URL=http://ghidra.internal:9090
ARTEX_GHIDRA_API_KEY=your-bearer-token
```

> [!WARNING]
> 隨附的 `biniamfd/ghidra-headless-rest` 映像僅發布 `linux/amd64` 版本（在 arm64 上可透過模擬執行但速度明顯較慢），且無內建身分驗證。切勿將其連接埠直接發布至主機；遠端託管時請務必搭配驗證代理與 `ARTEX_GHIDRA_API_KEY`。測試專案結束後請刪除 `ghidra-data` 磁碟區。

### 內建 Ghidra 工具

全部七項工具皆內建於執行器中（無須 MCP 伺服器），且讀取輸出會在 96 KB 處截斷並附上明確的截斷提示：

| 工具 | 用途 |
| --- | --- |
| `ghidra_status` | 首次使用前檢查 Sidecar 健康狀態、版本與功能 |
| `ghidra_analyze` | 從執行器受限執行目錄上傳二進位檔並啟動 `analyzeHeadless` |
| `ghidra_job` | 輪詢作業狀態（`queued`、`running`、`done`、`failed`、`cancelled`、`interrupted`） |
| `ghidra_attack_surface` | 依決定性風險分數排列函式（`band`、`category`、`min_score`） |
| `ghidra_functions` | 依名稱、顯示名稱或位址列出並篩選函式 |
| `ghidra_decompile` | 回傳指定函式進入點位址的類 C 虛擬碼 |
| `ghidra_strings` | 擷取超過最小長度的可列印字串 |

攻擊面分數僅作為審閱優先順序參考，而非漏洞證明 — 務必在 `ghidra_decompile` 中驗證發現，並引用 `job_id` 與函式位址。若需稽核工具執行紀錄，請參閱 [工具執行與 LLM 錄製](/help?topic=tool-execution-llm-records)。

## 離線 VEDAS 特徵目錄（CLI）

若您維護經審閱的本地 VEDAS 特徵儲存庫（Nuclei 範本與 Suricata 規則），ARTEX 提供單次執行的操作員 CLI，無須啟動伺服器或將目錄掛載至執行器即可離線驗證 SHA-256 清單並瀏覽中繼資料：

```bash
artex -vedas-catalog-root "$CATALOG_ROOT" -vedas-revision "$REVIEWED_SHA" \
  -vedas-query CVE-2026 -vedas-limit 20
```

由於執行器僅能存取自身的任務工作空間，且不具備逐範本審批記錄，此目錄為唯讀狀態，不提供匯入或自動啟用動作。快照準備與清單驗證步驟請參閱儲存庫中的 `docs/vedas-catalog.md`。

<!-- en-sha: f45ebbb2 -->
