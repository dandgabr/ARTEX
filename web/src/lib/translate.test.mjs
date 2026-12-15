import ts from "typescript";

import assert from "node:assert/strict";
import { webcrypto } from "node:crypto";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { TextDecoder, TextEncoder } from "node:util";
import vm from "node:vm";

const web = new URL("../../", import.meta.url).pathname;

function loadTranslate(globals = {}) {
  const src = readFileSync(`${web}src/lib/translate.ts`, "utf8");
  const output = ts.transpileModule(src, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const sandbox = {
    exports: {},
    require: (name) => {
      if (name.endsWith("api-fetch")) return { apiFetch: async () => ({ ok: false, json: async () => ({}) }) };
      if (name.endsWith("i18n")) return {};
      throw new Error(`unexpected runtime import: ${name}`);
    },
    ...globals,
  };
  vm.runInNewContext(output, sandbox);
  return sandbox.exports;
}

function fakeStorage() {
  const store = new Map();
  return {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: (k) => store.delete(k),
  };
}

test("contentTranslationEnabled defaults to off", () => {
  const { contentTranslationEnabled } = loadTranslate({ localStorage: fakeStorage() });
  assert.equal(contentTranslationEnabled(), false);
});

test("translateContent guards empty text and en without network", async () => {
  const { translateContent } = loadTranslate({ localStorage: fakeStorage() });
  const empty = await translateContent("   ", "pt-BR");
  assert.deepEqual(JSON.parse(JSON.stringify(empty)), { state: "ready", translated: null, cached: true });
  const en = await translateContent("already english", "en");
  assert.deepEqual(JSON.parse(JSON.stringify(en)), { state: "ready", translated: null, cached: true });
});

test("translateMarkdownSectioned keeps frontmatter and fences verbatim", async () => {
  const calls = [];
  const sandbox = {
    exports: {},
    require: (name) => {
      if (name.endsWith("api-fetch")) {
        return {
          apiFetch: async (_url, init) => {
            const body = JSON.parse(init.body);
            calls.push(body.text);
            return {
              ok: true,
              json: async () => ({ text: "TRADUZIDO:\n" + body.text }),
            };
          },
        };
      }
      if (name.endsWith("i18n")) return {};
      throw new Error(`unexpected import ${name}`);
    },
  };
  const { exports } = { ...sandbox, exports: undefined };
  // re-load with the sandbox and a localStorage stub
  sandbox.localStorage = fakeStorage();
  sandbox.crypto = webcrypto;
  sandbox.TextEncoder = TextEncoder;
  sandbox.TextDecoder = TextDecoder;
  const mod = loadTranslate(sandbox);
  const md = [
    "---",
    "name: api-recon",
    "description: Recon workflow",
    "---",
    "",
    "## Uso",
    "",
    "Rode o comando:",
    "",
    "```bash",
    "## not a heading inside fence",
    "nuclei -l targets.txt",
    "```",
    "",
    "## Saída",
    "",
    "Resultados em CSV.",
  ].join("\n");
  const res = await mod.translateMarkdownSectioned(md, "pt-BR");
  assert.equal(res.state, "ready");
  const text = res.text;
  assert.ok(text.startsWith("---\nname: api-recon"), "frontmatter verbatim");
  assert.ok(text.includes("## not a heading inside fence"), "fence preserved");
  assert.ok(!text.includes("TRADUZIDO: ## not a heading"), "fence not sent to the model");
  assert.ok(text.includes("TRADUZIDO"), "prose translated");
  assert.ok(text.includes("## Uso") === false || text.includes("TRADUZIDO:"), "sections processed");
  // the fence content never left the browser
  assert.ok(!calls.some((c) => c.includes("nuclei -l targets.txt")), "code block never sent to the translator");
});
