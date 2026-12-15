# 沙箱與出口控制

ARTEX 透過單一任務專屬的 Docker 執行器、具備 DNS 固定（DNS pinning）的範圍出口代理，以及操作員核准範圍與 Agent 探索覆蓋率之間的嚴格隔離，將任務執行與高權限控制平面完全分離。

[開啟攔截規則](/system/intercept "cta")

## 架構與信任邊界

在預設的 `ARTEX_SANDBOX=required` 模式下，ARTEX 將職責劃分給四個元件：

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

1. **控制台（`artex`）** — 執行 API、網頁介面、排程器、LLM 迴圈與純資料庫工具。它絕不掛載 `/var/run/docker.sock`，且當 `artex-runner` 無法連線時會拒絕退回本機執行。
2. **Runner（`artex-runner`）** — 唯一掛載 Docker/Podman socket 的服務，每個端點皆以 `ARTEX_RUNNER_TOKEN` 進行身分驗證。負責為每項任務建立及清理一個執行器與一個出口代理。
3. **執行器（`artex-worker-<id>`）** — 以 `10001:10001` 身分運行，套用 `--read-only`、`--cap-drop ALL`、`--security-opt no-new-privileges:true`、`--pids-limit 512`、`--cpus 2`、預設 `--memory 2g`（可透過 `ARTEX_WORKER_MEMORY_MIB` 調整，範圍 `512` 至 `32768`），於 `/tmp` 與 `/home/exec` 配置容量受限的 `tmpfs`，且僅掛載 `/app/data/tasks/<id>:/workspace:rw`。它**僅**連接至內部網路 `artex-task-<id>`（無預設路由）。
4. **出口代理（`artex-egress-<id>`）** — 中介執行器的所有 HTTP/HTTPS CONNECT（`:3128`）與 SOCKS5（`:1080`）連線，自行解析並固定 DNS（消除 DNS 重綁定視窗），並將防篡改 JSONL 日誌寫入 `/app/data/egress-audit/<id>/egress.jsonl`，執行器無法讀取或修改該日誌。

> [!IMPORTANT]
> 隔離粒度為**每個任務**，而非每個邏輯執行器或單道命令。同一任務內的並行 Bash 呼叫會共用同一個容器與 `/workspace`。當命令逾時或串流中斷時，系統會移除該執行器容器（終止該任務內所有並行命令與背景子處理程序），同時保留 `/workspace` 供重建後的執行器使用。

## 預設拒絕出口與永不放行清單

未設定操作員核准範圍的任務擁有**零**對外網路存取權限。出口代理會依序評估規則：

1. **無條件永不放行清單（`ARTEX_NEVER_CIDRS`）** — 任何範圍皆無法開啟本機迴路、未指定位址、連結本地位址（`169.254.0.0/16`、`fe80::/10`）、雲端中繼資料端點（`169.254.169.254`、`168.63.129.16`、`100.100.100.200`、`fd00:ec2::254`、`fd20:ce::254`）、管理覆蓋網段（`100.64.0.0/10`、`fd7a:115c:a1e0::/48`）、Docker 橋接閘道，以及 `egress-net`、`capture-net` 與任務子網（包含映射／NAT64 形式）。
2. **明確拒絕規則** — 全域資產封鎖與任務層級 `action=block` 規則（`exact_domain`、`domain_suffix`、`fuzzy_domain`、`exact_ip`、`cidr`）會**先於**允許清單評估，並針對解析後的 IP 進行比對。格式錯誤的規則會採預設拒絕（fail closed）。
3. **允許清單** — 由操作員核准的網域後綴與明確 CIDR。RFC1918 私有網段與非公開 IPv6 範圍預設保持拒絕，除非操作員以 CIDR 明確授權。

### 防止範圍漂移（`approved_by_operator`）

僅有操作員控制的動作會將 `approved_by_operator` 設為 `true` 並授予執行器出口權限：

| 來源 | 是否授予執行器出口權限？ |
| --- | --- |
| 建立任務時由操作員選取的公司、任務範圍介面／API（`POST /api/tasks/{id}/scope`）、操作員重新指定目標或任務允許規則 | **是** |
| Agent 新增的範圍（`add_task_scope`）或自動發現的資產（`insert_assets`） | **否**（僅供覆蓋率追蹤） |
| 核准目標閘道提示（手動或透過 Turbo 模式） | **否**（僅放行該次工具呼叫閘道） |

> [!WARNING]
> 在 [審批記錄](/help?topic=approval-records) 中核准待審的目標閘道請求只會放行該次工具呼叫閘道。若要讓執行器連線至新主機，請在任務頁面的**測試範圍**中新增並核准該主機。每筆代理 `HTTP 403` 拒絕訊息都會明確提醒此點。

## 控制台工具、流量捕獲與 Nmap

- **控制台端的 `WebFetch`、原生 HTTP 與共用瀏覽器** — 這些工具在執行器容器外部運行，但對每個 URL、重新導向跳轉與固定撥號皆強制執行相同的任務 `EgressPolicy`。當流量捕獲開啟時，`WebFetch` 與錄製代理的 HTTP 呼叫會將上游連線固定回任務策略，確保無法透過 DNS 重綁定繞過。
- **執行器流量捕獲** — 啟用 `traffic_capture` 時，`artex-egress-<id>` 會透過 `capture-net` 攜帶每次啟動生成的捕獲權杖，將放行的 HTTP(S) 請求串接至控制台的錄製代理（`artex:8788`），再由錄製代理將上游撥號交回出口代理的直連通道（`:3129`）。若錄製代理無法連線，請求會回傳 `502`，絕不會繞過捕獲。SOCKS5 流量受出口代理強制控管，但不進行錄製。
- **Nmap 墊片** — 由於執行器沒有預設路由，`/usr/local/bin/nmap` 實際上是透過 `artex-egress-<id>` 走 SOCKS5 的 TCP-connect 墊片。原生 SYN、UDP、ICMP、`-sV`、`-sC` 與 `-O` 皆會被拒絕；未開啟的連接埠會回報為 `inconclusive`，因為無法區分代理拒絕與連接埠關閉。
- **發現複測** — 每次複測都會取得臨時的執行器、代理與工作空間（`tasks/retest-<conversation-id>`），繼承來源任務目前由操作員核准的範圍，並在完成後自動清理容器。

## 檢視生效的出口規則與已知邊界

開啟任務的**總覽**分頁並查看**任務出口**卡片（由 `GET /api/tasks/{id}/egress` 提供資料），即可檢視目前的沙箱模式、傳遞給 `artex-egress-<id>` 的確切 `domains` 與 `cidrs`，以及 `egress.jsonl` 的最新紀錄。

稽核測試專案時請留意以下架構邊界：

- **不透明通道 vs URL 索引** — `egress.jsonl` 記錄的是連線中繼資料（`task`、`time`、`host`、`port`、解析後 IP、協定、決策、位元組數）。CONNECT 與 SOCKS5 條目不會索引完整 URL；若需完整的 HTTP 請求／回應證據，請啟用 [流量捕獲](/help?topic=traffic-proxy)。
- **次級遠端跳轉** — Docker 與出口代理皆無法控制遠端目標自身的對外網路（例如已放行的目標 A 對 B 發起 SSRF 請求）。
- **降級模式（`ARTEX_SANDBOX=off`）** — 僅供本機開發選用。啟動時會記錄警告橫幅並在任務事件日誌中標記 `sandbox=off`。切勿在共用或不受信任的環境中使用。

如需配置範圍與封鎖清單，請參閱 [任務](/help?topic=tasks) 與 [資產攔截](/help?topic=asset-interception)。

<!-- en-sha: 45b1d677 -->
