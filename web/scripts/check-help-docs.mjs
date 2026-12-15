import ts from "typescript";

import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const webRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const docsDir = path.join(webRoot, "public", "docs");
const imagesDir = path.join(docsDir, "images");

const VALID_CONSOLE_ROUTES = new Set([
  "/dashboard",
  "/chat",
  "/help",
  "/function/tasks",
  "/function/findings",
  "/function/assets",
  "/function/sync",
  "/function/workspace",
  "/function/traffic",
  "/function/browser",
  "/function/commands",
  "/function/llm-records",
  "/system/llm",
  "/system/agents",
  "/system/skills",
  "/system/tools",
  "/system/mcp",
  "/system/intercept",
  "/system/intercept/assets",
  "/system/intercept/approvals",
  "/system/notify",
  "/system/chat-bridge",
  "/system/logs",
  "/system/settings",
]);

function loadHelpDocs() {
  const src = readFileSync(path.join(webRoot, "src/lib/help-docs.ts"), "utf8");
  const output = ts.transpileModule(src, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const exports = {};
  vm.runInNewContext(output, { exports });
  return exports;
}

function shortSha(content) {
  return createHash("sha256").update(content, "utf8").digest("hex").slice(0, 8);
}

function stripFencedCode(md) {
  return md.replace(/```[\s\S]*?```/g, "");
}

function countFencedCodeBlocks(md) {
  const matches = md.match(/^```/gm);
  return matches ? Math.floor(matches.length / 2) : 0;
}

const { HELP_TOPICS, HELP_LOCALES, TOPIC_ALIASES, extractHeadings } = loadHelpDocs();
const topicIds = new Set(HELP_TOPICS.map((t) => t.id));
const validTopicTargets = new Set([...topicIds, ...Object.keys(TOPIC_ALIASES)]);

const errors = [];
const expectedMdFiles = new Set();
const referencedImageSlugs = new Set();
const headingIdsByTopicLocale = new Map();
const enShaByTopic = new Map();
const enCodeBlocksByTopic = new Map();

// Pass 1: verify presence, collect EN hashes/structure, and index headings.
for (const topic of HELP_TOPICS) {
  const enFile = `${topic.id}.en.md`;
  const enPath = path.join(docsDir, enFile);
  if (!existsSync(enPath)) {
    errors.push(`Missing canonical English doc: ${enFile}`);
    continue;
  }
  const enContent = readFileSync(enPath, "utf8");
  enShaByTopic.set(topic.id, shortSha(enContent));
  enCodeBlocksByTopic.set(topic.id, countFencedCodeBlocks(enContent));

  for (const loc of HELP_LOCALES) {
    const file = `${topic.id}.${loc}.md`;
    expectedMdFiles.add(file);
    const full = path.join(docsDir, file);
    if (!existsSync(full)) {
      errors.push(`Missing localized doc: ${file}`);
      continue;
    }
    const content = readFileSync(full, "utf8");
    const headings = extractHeadings(content);
    headingIdsByTopicLocale.set(`${topic.id}:${loc}`, new Set(headings.map((h) => h.id)));
  }
}

// Check for orphan .md files.
if (existsSync(docsDir)) {
  for (const entry of readdirSync(docsDir)) {
    if (entry.endsWith(".md") && !expectedMdFiles.has(entry)) {
      errors.push(`Orphan markdown doc not in HELP_TOPICS: ${entry}`);
    }
  }
}

// Pass 2: validate content rules, links, anchors, callouts, images and en-sha drift.
for (const topic of HELP_TOPICS) {
  const expectedSha = enShaByTopic.get(topic.id);
  const expectedCodeBlocks = enCodeBlocksByTopic.get(topic.id);

  for (const loc of HELP_LOCALES) {
    const file = `${topic.id}.${loc}.md`;
    const full = path.join(docsDir, file);
    if (!existsSync(full)) continue;
    const raw = readFileSync(full, "utf8");
    const bodyNoFence = stripFencedCode(raw);

    // Must have an H1 title.
    if (!/^#\s+\S+/m.test(bodyNoFence)) {
      errors.push(`${file}: missing top-level '# ' heading`);
    }

    // Drift marker on translations.
    if (loc !== "en" && expectedSha) {
      const m = /<!--\s*en-sha:\s*([0-9a-f]{8})\s*-->/.exec(raw);
      if (!m) {
        errors.push(`${file}: missing <!-- en-sha: ${expectedSha} --> marker`);
      } else if (m[1] !== expectedSha) {
        errors.push(`${file}: en-sha ${m[1]} does not match current ${topic.id}.en.md (${expectedSha})`);
      }
    }

    // Code block parity vs EN.
    const codeBlocks = countFencedCodeBlocks(raw);
    if (expectedCodeBlocks !== undefined && codeBlocks !== expectedCodeBlocks) {
      errors.push(`${file}: fenced code block count ${codeBlocks} differs from en (${expectedCodeBlocks})`);
    }

    // Callout tags must be NOTE|TIP|IMPORTANT|WARNING.
    for (const m of bodyNoFence.matchAll(/^>\s*\[!([^\]]+)\]/gm)) {
      const tag = m[1].trim().toUpperCase();
      if (!["NOTE", "TIP", "IMPORTANT", "WARNING"].includes(tag)) {
        errors.push(`${file}: unsupported callout tag [!${m[1]}]`);
      }
    }

    // Detect corrupted/translated {{locale}} placeholders.
    for (const m of bodyNoFence.matchAll(/\/docs\/images\/\{\{([^}]+)\}\}\//g)) {
      if (m[1] !== "locale") {
        errors.push(`${file}: corrupted image placeholder {{${m[1]}}} (must stay {{locale}})`);
      }
    }

    // Validate image references.
    for (const m of bodyNoFence.matchAll(/!\[[^\]]*\]\(([^)\s]+)\)/g)) {
      const src = m[1];
      const imgMatch = /^\/docs\/images\/\{\{locale\}\}\/([a-zA-Z0-9._-]+)\.webp$/.exec(src);
      if (!imgMatch) {
        errors.push(`${file}: invalid image path "${src}" (expected /docs/images/{{locale}}/<slug>.webp)`);
        continue;
      }
      const slug = imgMatch[1];
      referencedImageSlugs.add(slug);
      const imgFile = path.join(imagesDir, loc, `${slug}.webp`);
      if (!existsSync(imgFile)) {
        errors.push(`${file}: missing localized screenshot public/docs/images/${loc}/${slug}.webp`);
      }
    }

    // Validate internal links (/help?topic=... and console routes).
    for (const m of bodyNoFence.matchAll(/(?<!!)\[[^\]]+\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g)) {
      const href = m[1];
      if (href.startsWith("/help")) {
        const parsed = new URL(href, "http://artex.local");
        const targetId = parsed.searchParams.get("topic") ?? "";
        if (targetId && !validTopicTargets.has(targetId)) {
          errors.push(`${file}: broken help topic link "${href}"`);
          continue;
        }
        if (targetId && parsed.hash) {
          const canonical = TOPIC_ALIASES[targetId] ?? targetId;
          const anchor = parsed.hash.slice(1);
          const targetHeadings = headingIdsByTopicLocale.get(`${canonical}:${loc}`);
          if (targetHeadings && !targetHeadings.has(anchor)) {
            errors.push(`${file}: broken anchor "#${anchor}" in "${href}"`);
          }
        }
      } else if (href.startsWith("/") && !href.startsWith("//")) {
        const cleanRoute = href.split(/[?#]/)[0];
        if (!VALID_CONSOLE_ROUTES.has(cleanRoute)) {
          errors.push(`${file}: unknown console route "${href}"`);
        }
      }
    }
  }
}

// Check for orphan screenshots.
if (existsSync(imagesDir)) {
  for (const loc of HELP_LOCALES) {
    const locDir = path.join(imagesDir, loc);
    if (!existsSync(locDir)) continue;
    for (const img of readdirSync(locDir)) {
      if (!img.endsWith(".webp")) {
        errors.push(`Unexpected non-webp file in public/docs/images/${loc}/${img}`);
        continue;
      }
      const slug = img.slice(0, -".webp".length);
      if (!referencedImageSlugs.has(slug)) {
        errors.push(`Orphan screenshot not referenced by any doc: public/docs/images/${loc}/${img}`);
      }
    }
  }
}

if (errors.length > 0) {
  console.error(`Help docs check failed with ${errors.length} error(s):\n${errors.map((e) => `  - ${e}`).join("\n")}`);
  process.exit(1);
}

console.log(
  `help-docs: ${HELP_TOPICS.length} topics x ${HELP_LOCALES.length} locales (${expectedMdFiles.size} docs) and ${referencedImageSlugs.size} localized screenshot slugs verified.`,
);
