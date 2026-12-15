# 瀏覽器

使用 **證據 → 瀏覽器** 觀看由 Agent 透過 MCP 操作的共用 Chromium 實例；當流程需要人工介入（例如 CAPTCHA、SSO、OTP）時可手動接管控制，完成後再交還給 Agent，且不會遺失 Cookie 或會話狀態。

![包含分頁選擇器、網址列與接管控制按鈕的共用瀏覽器即時檢視](/docs/images/{{locale}}/browser.webp)

## 觀看即時共用瀏覽器

開啟 [瀏覽器](/function/browser "cta") 以連線至即時 CDP 畫面串流（透過 SSE 的 `/api/browser/stream`）。

- 工具列顯示目前開啟的分頁、導覽控制項（**上一頁**、**下一頁**、**重新載入**、**新分頁**）、網址列，以及目前由 Agent 或操作員掌握控制權。
- 當流量錄製啟用時，共用瀏覽器的所有 HTTP/HTTPS 流量皆會經過 ARTEX 捕獲代理，因此造訪過的頁面會自動顯示在 [流量](/help?topic=traffic-proxy) 中。

## 接管與交還控制權

當 Agent 遇到登入表單、MFA 驗證或防機器人驗證時：

1. 點擊頂部列的**接管**。當您掌握控制權期間，Agent 的瀏覽器工具呼叫會安全暫停。
2. 直接在即時畫面中點擊、輸入、捲動或導覽，完成登入、輸入 OTP 或通過驗證。
3. 驗證完成且會話就緒後，點擊**交還**。Agent 會在**同一個分頁**中以**相同的 Cookie 與 DOM 狀態**繼續執行。

> [!TIP]
> 若您希望提前完成複雜的 SSO 登入，也可以在啟動任務前先點擊**啟動瀏覽器**手動開啟共用瀏覽器並預先驗證。

## 控制台 URL 導覽與深層連結

ARTEX 會將檢視狀態保存在 URL 查詢參數中，讓瀏覽器的**上一頁**／**下一頁**能順暢切換分頁與檢視器，同時不會將機密或表單內容寫入 URL：

| 控制台檢視 | 查詢參數 |
| --- | --- |
| 任務詳情、發現詳情、歸檔、資產、模型、規則、工具、通知推送 | `tab` |
| 發現分組 | `view` |
| 對話會話（包含空白草稿） | `c` |
| 工作空間目錄 | `path` |
| 流量／工具執行／LLM 錄製檢視器 | `exchange` / `command` / `record` |
| 從任務內開啟發現後的上下文返回 | `from_task` |

> [!NOTE]
> 檢視器選取項目（`exchange`、`command`、`record`）會在記憶體中保留最多 100 筆已檢視列，以供用戶端上一頁／下一頁導覽。若重新整理整個頁面，所選取的資料列必須存在於已載入的清單中。

## 執行瀏覽器導覽回歸檢查（開發用）

若您修改了控制台路由或導覽掛鉤，請針對模擬前端執行單元測試與 Playwright 回歸腳本（切勿對正式環境資料集執行）：

```bash
# Terminal 1: start the mock frontend
cd web
NEXT_PUBLIC_MOCK=1 npm run dev -- --hostname 127.0.0.1 --port 18791

# Terminal 2: run the Playwright navigation suite
ARTEX_TEST_URL=http://127.0.0.1:18791 python3 web/scripts/navigation-browser.py
```

<!-- en-sha: d5f12f74 -->
