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

test("26 topics across 8 categories with unique ids and valid metadata", () => {
  const { HELP_CATEGORIES, HELP_TOPICS } = loadHelpDocs();
  assert.equal(HELP_CATEGORIES.length, 8);
  assert.equal(HELP_TOPICS.length, 26);

  const categoryIds = new Set(HELP_CATEGORIES.map((c) => c.id));
  const topicIds = new Set();
  const validKinds = new Set(["tutorial", "how-to", "reference", "explanation"]);

  for (const topic of HELP_TOPICS) {
    assert.ok(!topicIds.has(topic.id), `duplicate topic id: ${topic.id}`);
    topicIds.add(topic.id);
    assert.ok(categoryIds.has(topic.categoryId), `unknown categoryId ${topic.categoryId} on ${topic.id}`);
    assert.ok(validKinds.has(topic.kind), `invalid kind ${topic.kind} on ${topic.id}`);
    assert.ok(topic.titleKey.trim().length > 0);
    assert.ok(topic.summaryKey.trim().length > 0);
    assert.ok(Array.isArray(topic.keywords) && topic.keywords.length > 0);
  }

  for (const topic of HELP_TOPICS) {
    for (const rel of topic.relatedIds ?? []) {
      assert.ok(topicIds.has(rel), `unknown relatedId ${rel} on ${topic.id}`);
    }
  }
});

test("legacy topic aliases resolve to canonical topics", () => {
  const { resolveTopic } = loadHelpDocs();
  assert.equal(resolveTopic("reports")?.id, "workspace-reports");
  assert.equal(resolveTopic("system-configuration")?.id, "llm-profiles");
  assert.equal(resolveTopic("tasks")?.id, "tasks");
  assert.equal(resolveTopic(""), undefined);
  assert.equal(resolveTopic("does-not-exist"), undefined);
});

test("doc and image paths follow requested locale and fallback to en", () => {
  const { docPath, docFallbackPath, docImagePath, docImageFallbackPath } = loadHelpDocs();
  assert.equal(docPath("tasks", "pt-BR"), "/docs/tasks.pt-BR.md");
  assert.equal(docPath("getting-started", "fr"), "/docs/getting-started.fr.md");
  assert.equal(docFallbackPath("findings"), "/docs/findings.en.md");
  assert.equal(docImagePath("tasks", "pt-BR"), "/docs/images/pt-BR/tasks.webp");
  assert.equal(docImageFallbackPath("tasks"), "/docs/images/en/tasks.webp");
});

test("isHtmlResponse rejects SPA index.html fallbacks", () => {
  const { isHtmlResponse } = loadHelpDocs();
  assert.equal(isHtmlResponse("text/html; charset=utf-8", "# Tasks"), true);
  assert.equal(isHtmlResponse("text/plain", "<!DOCTYPE html><html><body>SPA</body></html>"), true);
  assert.equal(isHtmlResponse("text/markdown; charset=utf-8", "# Tasks\n\nBody"), false);
});

test("searchHelpTopics normalizes diacritics and matches bilingual terms", () => {
  const { searchHelpTopics } = loadHelpDocs();
  const pt = (k) =>
    ({
      "Interception rules": "Regras de interceptação",
      "Traffic, HAR, identity diff and proxies": "Tráfego, HAR, diff de identidade e proxies",
    })[k] ?? k;

  const byAccentFree = searchHelpTopics("interceptacao", pt);
  assert.ok(byAccentFree.some((t) => t.id === "interception-rules"));

  const byEnglishKeyword = searchHelpTopics("diff_identity", pt);
  assert.ok(byEnglishKeyword.some((t) => t.id === "traffic-proxy"));
});

test("extractHeadings parses h2/h3 and skips fenced code blocks", () => {
  const { extractHeadings } = loadHelpDocs();
  const md = [
    "# Title",
    "## Primeiro acesso",
    "```bash",
    "## Not a heading",
    "```",
    "### Sub-seção",
    "## Primeiro acesso",
  ].join("\n");
  const headings = extractHeadings(md);
  assert.equal(headings.length, 3);
  assert.equal(
    JSON.stringify(headings[0]),
    JSON.stringify({ id: "primeiro-acesso", text: "Primeiro acesso", level: 2 }),
  );
  assert.equal(JSON.stringify(headings[1]), JSON.stringify({ id: "sub-secao", text: "Sub-seção", level: 3 }));
  assert.equal(
    JSON.stringify(headings[2]),
    JSON.stringify({ id: "primeiro-acesso-2", text: "Primeiro acesso", level: 2 }),
  );
});

test("getAdjacentTopics returns prev and next in catalog order", () => {
  const { HELP_TOPICS, getAdjacentTopics } = loadHelpDocs();
  const first = getAdjacentTopics(HELP_TOPICS[0].id);
  assert.equal(first.prev, undefined);
  assert.equal(first.next?.id, HELP_TOPICS[1].id);

  const last = getAdjacentTopics(HELP_TOPICS[HELP_TOPICS.length - 1].id);
  assert.equal(last.prev?.id, HELP_TOPICS[HELP_TOPICS.length - 2].id);
  assert.equal(last.next, undefined);
});
