// Display-time content translation client.
//
// OFF by default: translated rendering only happens after the user asks for it
// (per-block button or the global toggle). Translations are presentation-layer
// only — they never feed the agent path and never rewrite stored data. The
// original English text is always the fallback and always one click away.

import type { Locale } from "@/i18n";
import { apiFetch } from "@/lib/api-fetch";

const CACHE_KEY = "artex.translations";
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
