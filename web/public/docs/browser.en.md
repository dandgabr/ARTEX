# Browser

Use **Functions → Browser** to watch the shared Chromium instance driven by agents over MCP, take manual control when a flow requires human interaction (CAPTCHA, SSO, OTP), and hand control back without losing cookies or session state.

![Shared Browser live view with tab selector, address bar, and Take over control](/docs/images/{{locale}}/browser.webp)

## Watch the live shared browser

Open [Browser](/function/browser "cta") to connect to the live CDP screencast stream (`/api/browser/stream` over SSE).

- The toolbar displays open tabs, navigation controls (**Back**, **Forward**, **Reload**, **New tab**), the address bar, and whether an agent or an operator currently holds control.
- All HTTP/HTTPS traffic from the shared browser flows through the ARTEX capture proxy when traffic recording is enabled, so pages visited appear automatically in [Traffic](/help?topic=traffic-proxy).

## Take over and hand back control

When an agent reaches a login form, MFA challenge, or anti-bot gate:

1. Click **Take over** in the top bar. Agent browser tool calls pause cleanly while you hold control.
2. Click, type, scroll, or navigate directly inside the live viewport to complete sign-in, enter an OTP, or solve a challenge.
3. Click **Hand back** when the authenticated session is ready. The agent resumes in the **same tab** with the **same cookies and DOM state**.

> [!TIP]
> You can also start the shared browser manually with **Start browser** before launching a task if you want to pre-authenticate a complex SSO session ahead of time.

## Console URL navigation and deep links

ARTEX keeps view state in URL query parameters so browser **Back** / **Forward** works cleanly across tabs and inspectors without writing secrets or form payloads into the URL:

| Console view | Query parameter |
| --- | --- |
| Task detail, finding detail, archive, assets, models, rules, tools, notifications | `tab` |
| Findings grouping | `view` |
| Chat conversation (including empty draft) | `c` |
| Workspace directory | `path` |
| Traffic / tool execution / LLM record inspector | `exchange` / `command` / `record` |
| Contextual return from a finding opened inside a task | `from_task` |

> [!NOTE]
> Inspector selections (`exchange`, `command`, `record`) keep up to 100 visited rows in memory for client-side Back/Forward navigation. After a full page reload, the selected row must be present in the loaded list.

## Run browser navigation regression checks (development)

If you modify console routing or navigation hooks, run the unit suite and the Playwright regression script against the mock frontend (never against a production dataset):

```bash
# Terminal 1: start the mock frontend
cd web
NEXT_PUBLIC_MOCK=1 npm run dev -- --hostname 127.0.0.1 --port 18791

# Terminal 2: run the Playwright navigation suite
ARTEX_TEST_URL=http://127.0.0.1:18791 python3 web/scripts/navigation-browser.py
```
