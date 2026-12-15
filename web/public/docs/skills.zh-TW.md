# Skill

在 **AI 與工具 → Skill** 中瀏覽、安裝、撰寫並綁定可重複使用的 `SKILL.md` 操作手冊，以跨測試專案標準化 Agent 方法論。

![Skill 庫總覽](/docs/images/{{locale}}/skills.webp)

[開啟 Skill](/system/skills "cta")

## Skill 的運作方式

ARTEX 遵循 `agentskills.io` 規格：每個 Skill 都是一個目錄，內含一份 `SKILL.md` 檔案（YAML 前置中繼資料＋Markdown 指令）以及選用的輔助腳本或參考檔案。

- **依 Agent 控制可見性** — 唯有明確獲得可見性授權的 Agent 才能使用該 Skill（可於 **AI 與工具 → Skill** 或 [Agent 與 Dreamer](/help?topic=agents-dreamer) 中設定）。
- **按需揭露** — Agent 會先看到 Skill 的名稱與描述，只有在任務符合時才載入完整的 `SKILL.md` 本文。
- **延遲解鎖 MCP 工具** — 若 Skill 與某個 MCP 伺服器配對，該伺服器的工具僅在載入該 Skill 時才會揭露與解鎖，藉此保持基礎工具目錄精簡。

> [!TIP]
> 建議讓每個 Skill 聚焦於單一方法論（例如 `ghidra`、`api-recon` 或 `finding-evidence`）。簡短具體的操作手冊能減少上下文膨脹，並提升小型模型的遵循度。

## 建立或上傳 Skill

1. 開啟 **AI 與工具 → Skill**。
2. 選擇以下兩種建立方式之一：
   - **建立 Skill** — 直接在編輯器中撰寫 Skill 名稱、描述與 `SKILL.md` Markdown 內容。
   - **上傳壓縮檔** — 上傳包含 `SKILL.md`（以及同一資料夾內任何輔助檔案）的 `.zip` 壓縮檔。若已存在同名 Skill，請確認是否覆蓋。
3. 選擇建立後應可看見此 Skill 的 Agent。

### 精簡版 `SKILL.md` 結構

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
> 請將 `description` 欄位撰寫為明確的觸發條件（「此 Skill 的功能與適用時機」）。Agent 會依據這段文字判斷是否載入該 Skill。

## 管理可見性與稽核使用情況

- **授予或撤銷可見性** — 在 Skill 庫中選取任一 Skill，即可切換哪些 Agent 可以載入它。
- **Skill 庫總覽** — 追蹤**Skill 總數**與**未使用 Skill**，定期清理 Agent 從未呼叫或描述過於模糊以致無法觸發的操作手冊。
- **刪除** — 移除 Skill 會立即將其從 Skill 庫中刪除；進行中的會話仍會保留已載入上下文的內容。
- **審批安全護欄** — 即使處於 Turbo 模式，由 Agent 發起對 Skill 的持久化變更仍須操作員明確審批。詳情請參閱 [攔截規則](/help?topic=interception-rules)。

<!-- en-sha: 87eae213 -->
