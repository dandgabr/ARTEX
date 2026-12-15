# 浏览器

使用 **功能 → 浏览器** 实时观看智能体通过 MCP 驱动的共享 Chromium 实例，在遇到需要人工交互的流程（如 CAPTCHA、SSO、OTP）时接管操作，并在不丢失 Cookie 或会话状态的前提下将控制权交还给智能体。

![带标签页选择器、地址栏与接管控制的共享浏览器实时视图](/docs/images/{{locale}}/browser.webp)

## 观看实时共享浏览器

打开 [浏览器](/function/browser "cta") 即可连接到实时 CDP 投屏流（基于 SSE 的 `/api/browser/stream`）。

- 工具栏会显示已打开的标签页、导航控件（**后退**、**前进**、**刷新**、**新建标签页**）、地址栏，以及当前是由智能体还是操作员持有控制权。
- 当流量录制开启时，共享浏览器的全部 HTTP/HTTPS 流量都会经由 ARTEX 捕获代理，因此访问过的页面会自动出现在 [流量](/help?topic=traffic-proxy) 中。

## 接管与交还控制权

当智能体遇到登录表单、MFA 验证或反自动化验证时：

1. 点击顶部栏中的**接管**（Take over）。在您持有控制权期间，智能体的浏览器工具调用会安全暂停。
2. 直接在实时视口中点击、输入、滚动或导航，完成登录、输入 OTP 或通过人机验证。
3. 认证会话就绪后点击**交还**（Hand back）。智能体会在**同一标签页**中基于**相同的 Cookie 和 DOM 状态**继续执行。

> [!TIP]
> 如果您需要提前完成复杂的 SSO 登录，也可以在启动任务前手动点击**启动浏览器**先开启共享浏览器并完成预认证。

## 控制台 URL 导航与深层链接

ARTEX 将视图状态保存在 URL 查询参数中，使浏览器的**后退** / **前进**按钮在各标签页与检查器之间无缝工作，同时绝不会将密钥或表单内容写入 URL：

| 控制台视图 | 查询参数 |
| --- | --- |
| 任务详情、发现详情、归档、资产、模型、规则、工具、通知推送 | `tab` |
| 发现分组 | `view` |
| 对话会话（含空草稿） | `c` |
| 工作空间目录 | `path` |
| 流量 / 工具执行 / LLM 录制检查器 | `exchange` / `command` / `record` |
| 从任务内打开的发现返回上下文 | `from_task` |

> [!NOTE]
> 检查器选中项（`exchange`、`command`、`record`）会在内存中保留最多 100 条访问记录以支持客户端前进/后退导航。整页刷新后，目标记录必须存在于当前加载的列表中。

## 运行浏览器导航回归检查（开发）

若您修改了控制台路由或导航钩子，请针对 Mock 前端运行单元测试与 Playwright 回归脚本（切勿针对生产数据运行）：

```bash
# Terminal 1: start the mock frontend
cd web
NEXT_PUBLIC_MOCK=1 npm run dev -- --hostname 127.0.0.1 --port 18791

# Terminal 2: run the Playwright navigation suite
ARTEX_TEST_URL=http://127.0.0.1:18791 python3 web/scripts/navigation-browser.py
```

<!-- en-sha: d5f12f74 -->
