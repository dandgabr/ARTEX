import ts from "typescript";

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const web = path.dirname(fileURLToPath(import.meta.url)).replace(/[\\/]src[\\/]lib$/, "");

function loadHelpDocs() {
  const src = readFileSync(`${web}/src/lib/help-docs.ts`, "utf8");
  const output = ts.transpileModule(src, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const exports = {};
  vm.runInNewContext(output, { exports });
  return exports;
}

test("seven topics with stable ids and i18n keys", () => {
  const { HELP_TOPICS } = loadHelpDocs();
  assert.equal(HELP_TOPICS.length, 7);
  assert.equal(
    JSON.stringify(HELP_TOPICS.map((t) => String(t.id))),
    JSON.stringify([
      "getting-started",
      "tasks",
      "findings",
      "reports",
      "system-configuration",
      "troubleshooting",
      "glossary",
    ]),
  );
  for (const topic of HELP_TOPICS) {
    assert.ok(topic.titleKey.trim().length > 0);
    assert.ok(topic.summaryKey.trim().length > 0);
  }
});

test("doc path follows requested locale", () => {
  const { docPath } = loadHelpDocs();
  assert.equal(docPath("tasks", "pt-BR"), "/docs/tasks.pt-BR.md");
  assert.equal(docPath("getting-started", "en"), "/docs/getting-started.en.md");
});

test("fallback path is english", () => {
  const { docFallbackPath } = loadHelpDocs();
  assert.equal(docFallbackPath("findings"), "/docs/findings.en.md");
});
