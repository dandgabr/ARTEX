// Display-time content translation client.
//
// OFF by default: translated rendering only happens after the user asks for it
// (per-block button or the global toggle). Translations are presentation-layer
// only — they never feed the agent path and never rewrite stored data. The
// original English text is always the fallback and always one click away.

import type { Locale } from "@/i18n";
import { apiFetch } from "@/lib/api-fetch";

// v2 cache contract: v1 cached flat-format translations (the server used to
// send whitespace-collapsed text to the model). v2 sends the raw text and
// preserves structure; entries are not compatible across versions.
const CACHE_KEY = "artex.translations.v2";
const CACHE_LIMIT = 200;

export interface TranslationResult {
  state: "ready" | "unavailable";
  translated: string | null;
  cached: boolean;
}

interface CacheEntry {
  text: string;
}

type CacheMap = Record<string, CacheEntry>;

function readCache(): CacheMap {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as CacheMap;
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

function writeCache(cache: CacheMap) {
  try {
    // LRU trim by insertion order: drop the oldest entries beyond the cap.
    const keys = Object.keys(cache);
    if (keys.length > CACHE_LIMIT) {
      for (const key of keys.slice(0, keys.length - CACHE_LIMIT)) delete cache[key];
    }
    localStorage.setItem(CACHE_KEY, JSON.stringify(cache));
  } catch {
    // Storage blocked (private mode / quota): translation simply does not
    // persist; the endpoint still dedupes server-side.
  }
}

// sha256Hex hashes the source text; the same value the server keys its cache
// with, so an in-flight endpoint call after a browser restart is still a hit.
export async function sha256Hex(text: string): Promise<string> {
  const data = new TextEncoder().encode(text);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function cacheGet(hash: string, locale: string): string | null {
  const cache = readCache();
  return cache[`${locale}:${hash}`]?.text ?? null;
}

function cachePut(hash: string, locale: string, text: string) {
  const cache = readCache();
  cache[`${locale}:${hash}`] = { text };
  writeCache(cache);
}

// translateContent translates one bounded prose block into locale. Failures
// resolve to { state: "unavailable" } — the caller renders the original text.
export async function translateContent(text: string, locale: Locale): Promise<TranslationResult> {
  if (!text.trim()) return { state: "ready", translated: null, cached: true };
  if (locale === "en") return { state: "ready", translated: null, cached: true };
  try {
    const hash = await sha256Hex(text.trim());
    const hit = cacheGet(hash, locale);
    if (hit !== null) return { state: "ready", translated: hit, cached: true };
    const res = await apiFetch("/translate", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ target: locale, text: text.trim() }),
    });
    if (!res.ok) return { state: "unavailable", translated: null, cached: false };
    const payload = (await res.json()) as { text?: string };
    if (typeof payload.text !== "string" || !payload.text.trim()) {
      return { state: "unavailable", translated: null, cached: false };
    }
    cachePut(hash, locale, payload.text);
    return { state: "ready", translated: payload.text, cached: false };
  } catch {
    return { state: "unavailable", translated: null, cached: false };
  }
}

// Global preference: translated rendering of generated content. OFF by default.
const PREF_KEY = "artex.content_translation";

export function contentTranslationEnabled(): boolean {
  try {
    return localStorage.getItem(PREF_KEY) === "1";
  } catch {
    return false;
  }
}

export function setContentTranslationEnabled(on: boolean) {
  try {
    if (on) localStorage.setItem(PREF_KEY, "1");
    else localStorage.removeItem(PREF_KEY);
  } catch {
    /* storage blocked */
  }
}

// translateMarkdownSectioned translates a markdown report heading-by-heading,
// so long reports respect the endpoint's 16 KiB bound and cache per section.
// Sections smaller than the segment threshold travel as one chunk. Unavailable
// sections keep their original text — the localized report is best-effort,
// never partial-failure.
export interface SectionedTranslationResult {
  state: "ready" | "unavailable";
  text: string | null;
}

const SECTION_SPLIT = /\n(?=## )/;
const FRONTMATTER = /^---\n[\s\S]*?\n---\n/;

// translateMarkdownSectioned translates a markdown document while preserving
// everything that must not be translated:
//   - YAML frontmatter (SKILL.md) is kept verbatim;
//   - fenced code blocks are extracted, NOT sent to the model, and re-inserted
//     by index on reassembly (fewer tokens, code stays intouched, and a "## "
//     inside a fence can never break the split).
// Sections and chunks translate best-effort: unavailable sections keep their
// original text.
export async function translateMarkdownSectioned(
  markdown: string,
  locale: Locale,
  onProgress?: (done: number, total: number) => void,
): Promise<SectionedTranslationResult> {
  if (locale === "en" || !markdown.trim()) {
    return { state: "ready", text: null };
  }
  let body = markdown;
  let frontmatter = "";
  const fm = FRONTMATTER.exec(body);
  if (fm) {
    frontmatter = fm[0];
    body = body.slice(fm[0].length);
  }
  // Extract fenced blocks; placeholders keep positional reassembly stable.
  const fences: string[] = [];
  body = body.replace(/^([ \t]*```[\s\S]*?```[ \t]*)$/gm, (block) => {
    fences.push(block);
    return `\u2b20F${fences.length - 1}\u2b21`;
  });

  const segments = body.split(SECTION_SPLIT);
  const chunkLists = segments.map((segment) => splitWithinLimit(segment, 15_500));
  const chunks = chunkLists.flat();
  let done = 0;
  let unavailable = 0;
  const translated: string[] = [];
  for (const chunk of chunks) {
    const res = await translateContent(chunk, locale);
    if (res.state === "ready" && res.translated) translated.push(res.translated);
    else {
      translated.push(chunk);
      unavailable++;
    }
    done++;
    onProgress?.(done, chunks.length);
  }
  if (unavailable === chunks.length) {
    return { state: "unavailable", text: null };
  }
  const out: string[] = [];
  let i = 0;
  for (const list of chunkLists) {
    out.push(translated.slice(i, i + list.length).join("\n\n"));
    i += list.length;
  }
  // Re-insert fences by index.
  let assembled = out.join("");
  for (let n = fences.length - 1; n >= 0; n--) {
    assembled = assembled.replace(`\u2b20F${n}\u2b21`, () => fences[n]);
  }
  // Safety net: a model that mangled a placeholder would silently drop that
  // code block (or leak the marker). If any placeholder survives, restore the
  // original section text for the affected chunk.
  const leftover = /\u2b20F\d+\u2b21/.exec(assembled);
  if (leftover) {
    return { state: "ready", text: frontmatter + body };
  }
  return { state: "ready", text: frontmatter + assembled };
}

// splitWithinLimit breaks text into chunks under limit at paragraph breaks
// (fallback: single hard split). Returns at least one chunk.
function splitWithinLimit(text: string, limit: number): string[] {
  if (text.length <= limit) return [text];
  const paras = text.split(/\n\n+/);
  const chunks: string[] = [];
  let current = "";
  for (const para of paras) {
    if (current && (current + "\n\n" + para).length > limit) {
      chunks.push(current);
      current = para;
    } else if (current) {
      current += "\n\n" + para;
    } else {
      current = para;
    }
  }
  if (current) chunks.push(current);
  return chunks.length ? chunks : [text];
}
