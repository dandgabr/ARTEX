import ts from "typescript";

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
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
