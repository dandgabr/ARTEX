import ts from "typescript";

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import vm from "node:vm";

const web = new URL("../../", import.meta.url).pathname;

function loadModule(relPath, extraGlobals = {}) {
  const src = readFileSync(`${web}${relPath}`, "utf8");
  const output = ts.transpileModule(src, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const sandbox = {
    exports: {},
    require: (name) => {
      if (name.startsWith("driver.js"))
        return {
          driver: () => ({
            destroy() {
              void 0;
            },
          }),
        };
      if (name.endsWith(".css")) return { default: undefined }; // css has no runtime export
      if (name.endsWith("help-popover"))
        return { helpEntry: (f) => ({ title: "t:" + f, body: "b:" + f, topic: "topics" }) };
      if (name.endsWith("i18n")) return { t: (k) => k };
      throw new Error(`unexpected import ${name}`);
    },
    ...extraGlobals,
  };
  vm.runInNewContext(output, sandbox);
  return sandbox.exports;
}

test("every PAGE_TOURS step references a known HELP_REGISTRY entry or inline copy", () => {
  const { PAGE_TOURS } = loadModule("src/lib/page-tours.ts");
  // help-popover is TSX; extract the registry keys statically instead of
  // transpiling JSX in this harness.
  const src = readFileSync(`${web}src/components/help-popover.tsx`, "utf8");
  const block = src.slice(src.indexOf("export const HELP_REGISTRY"), src.indexOf("export function helpEntry"));
  const registry = Object.fromEntries([...block.matchAll(/"([a-z_.\-]+)":\s*\{/g)].map((m) => [m[1], {}]));
  for (const [route, steps] of Object.entries(PAGE_TOURS)) {
    assert.ok(steps.length > 0, `${route}: empty tour`);
    for (const step of steps) {
      if (step.helpEntry) {
        assert.ok(registry[step.helpEntry], `${route}: helpEntry ${step.helpEntry} not in HELP_REGISTRY`);
      } else {
        assert.ok(step.title && step.body, `${route}: step needs inline title/body without helpEntry`);
      }
    }
  }
});

test("every PAGE_TOURS anchor exists in the source tree (data-tour)", () => {
  const { PAGE_TOURS } = loadModule("src/lib/page-tours.ts");
  const anchorFiles = [
    "src/app/(main)/function/tasks/page.tsx",
    "src/app/(main)/function/tasks/detail/page.tsx",
    "src/app/(main)/function/findings/page.tsx",
    "src/app/(main)/function/findings/detail/page.tsx",
    "src/app/(main)/function/assets/page.tsx",
    "src/app/(main)/function/sync/page.tsx",
    "src/app/(main)/system/llm/page.tsx",
    "src/app/(main)/system/settings/page.tsx",
    "src/app/(main)/system/agents/page.tsx",
    "src/app/(main)/system/skills/page.tsx",
    "src/app/(main)/system/tools/page.tsx",
    "src/app/(main)/system/mcp/page.tsx",
    "src/app/(main)/system/intercept/page.tsx",
    "src/app/(main)/system/notify/page.tsx",
    "src/app/(main)/function/workspace/page.tsx",
    "src/app/(main)/function/traffic/page.tsx",
    "src/components/approval-records.tsx",
    "src/components/agent-editor.tsx",
    "src/app/(main)/function/llm-records/page.tsx",
    "src/app/(main)/system/logs/page.tsx",
    "src/app/(main)/function/commands/page.tsx",
    "src/app/(main)/function/browser/page.tsx",
    "src/app/(main)/chat/page.tsx",
    "src/app/(main)/system/intercept/assets/page.tsx",
    "src/app/(main)/system/chat-bridge/page.tsx",
  ];
  const corpus = anchorFiles.map((f) => readFileSync(`${web}${f}`, "utf8")).join("\n");
  for (const [route, steps] of Object.entries(PAGE_TOURS)) {
    for (const step of steps) {
      // anchors may be conditional expressions; check the literal anchor string
      assert.ok(corpus.includes(step.anchor), `${route}: anchor ${step.anchor} not found in source`);
    }
  }
});

test("route lookup resolves dotted keys from pathnames", () => {
  const { tourForRoute } = loadModule("src/lib/page-tours.ts");
  // direct dotted key
  assert.equal(tourForRoute("tasks.new").length, 2);
  // pathname form of the settings page
  assert.equal(tourForRoute("/system/settings").length, 1);
  assert.equal(tourForRoute("/system/settings/").length, 1);
  // unknown route → empty
  assert.equal(tourForRoute("/function/unknown").length, 0);
});
