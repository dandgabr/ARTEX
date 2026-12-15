#!/usr/bin/env node

// Captures localized WebP screenshots (1280x720) of the ARTEX console UI across
// all 7 supported locales using the statically-exported mock build (NEXT_PUBLIC_MOCK=1).
//
// Usage (inside a Playwright container or host with playwright installed):
//   node scripts/capture-help-screenshots.mjs [--out-dir out] [--locales en,pt-BR]

import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";

const webRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);

function getArg(name, fallback) {
  const idx = args.indexOf(name);
  return idx !== -1 && args[idx + 1] ? args[idx + 1] : fallback;
}

const staticDir = path.resolve(webRoot, getArg("--out-dir", "out"));
const requestedLocales = getArg("--locales", "en,pt-BR,fr,tr,vi,zh-CN,zh-TW")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);

const SCREENS = [
  { slug: "dashboard", route: "/dashboard" },
  { slug: "chat", route: "/chat" },
  { slug: "tasks", route: "/function/tasks" },
  { slug: "findings", route: "/function/findings" },
  { slug: "assets", route: "/function/assets" },
  { slug: "sync", route: "/function/sync" },
  { slug: "workspace", route: "/function/workspace" },
  { slug: "traffic", route: "/function/traffic" },
  { slug: "browser", route: "/function/browser" },
  { slug: "commands", route: "/function/commands" },
  { slug: "llm-records", route: "/function/llm-records" },
  { slug: "llm", route: "/system/llm" },
  { slug: "agents", route: "/system/agents" },
  { slug: "skills", route: "/system/skills" },
  { slug: "tools", route: "/system/tools" },
  { slug: "mcp", route: "/system/mcp" },
  { slug: "intercept", route: "/system/intercept" },
  { slug: "intercept-assets", route: "/system/intercept/assets" },
  { slug: "approvals", route: "/system/intercept/approvals" },
  { slug: "notify", route: "/system/notify" },
  { slug: "chat-bridge", route: "/system/chat-bridge" },
  { slug: "logs", route: "/system/logs" },
  { slug: "settings", route: "/system/settings" },
];

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".json": "application/json; charset=utf-8",
  ".woff2": "font/woff2",
  ".md": "text/markdown; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
};

function startStaticServer(rootDir) {
  return new Promise((resolve) => {
    const server = createServer((req, res) => {
      const urlPath = decodeURIComponent((req.url || "/").split("?")[0]);
      const clean = path.posix.normalize(urlPath).replace(/^\/+/, "");
      const candidates = [
        path.join(rootDir, clean || "index.html"),
        path.join(rootDir, clean, "index.html"),
        path.join(rootDir, `${clean}.html`),
      ];
      let target = null;
      for (const cand of candidates) {
        if (cand.startsWith(rootDir) && existsSync(cand) && statSync(cand).isFile()) {
          target = cand;
          break;
        }
      }
      if (!target && !clean.startsWith("docs/")) {
        const fallback = path.join(rootDir, "index.html");
        if (existsSync(fallback)) target = fallback;
      }
      if (!target) {
        res.writeHead(404);
        res.end("Not Found");
        return;
      }
      const ext = path.extname(target).toLowerCase();
      res.writeHead(200, { "Content-Type": MIME[ext] || "application/octet-stream" });
      res.end(readFileSync(target));
    });
    server.listen(0, "127.0.0.1", () => {
      const addr = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${addr.port}` });
    });
  });
}

async function main() {
  if (!existsSync(staticDir)) {
    throw new Error(
      `Static export directory not found: ${staticDir}. Run NEXT_PUBLIC_MOCK=1 npm run build:static first.`,
    );
  }
  const pwSpec = process.env.PLAYWRIGHT_PATH || "playwright";
  const { chromium } = await import(pwSpec);
  const { server, baseUrl } = await startStaticServer(staticDir);
  const browser = await chromium.launch({ headless: true });

  try {
    for (const loc of requestedLocales) {
      const outDir = path.join(webRoot, "public", "docs", "images", loc);
      mkdirSync(outDir, { recursive: true });

      const context = await browser.newContext({
        viewport: { width: 1280, height: 720 },
        deviceScaleFactor: 1,
        colorScheme: "light",
        reducedMotion: "reduce",
      });
      await context.addCookies([
        { name: "artex_token", value: "1", url: baseUrl },
        { name: "sidebar_state", value: "true", url: baseUrl },
      ]);
      await context.addInitScript((activeLocale) => {
        window.localStorage.setItem("artex.locale", activeLocale);
        window.localStorage.setItem("artex_token", "mock-demo");
        window.localStorage.setItem("theme", "light");
      }, loc);

      const page = await context.newPage();
      const cdp = await context.newCDPSession(page);

      for (const screen of SCREENS) {
        const url = `${baseUrl}${screen.route}`;
        await page.goto(url, { waitUntil: "networkidle", timeout: 30000 });
        await page.waitForTimeout(600);
        const { data } = await cdp.send("Page.captureScreenshot", {
          format: "webp",
          quality: 82,
        });
        const dest = path.join(outDir, `${screen.slug}.webp`);
        writeFileSync(dest, Buffer.from(data, "base64"));
      }
      await context.close();
      console.log(`Captured ${SCREENS.length} WebP screenshots for locale ${loc}`);
    }
  } finally {
    await browser.close();
    server.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
