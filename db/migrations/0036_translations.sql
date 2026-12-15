-- Translation cache for display-time localization of LLM-generated prose.
-- Keyed by content hash + target locale: the stored source data is never
-- rewritten; translations live only here (and in the server's in-memory LRU).
-- kind records what was translated (prose | report_section | doc) for cache
-- inspection; it is not part of the key (same text, same translation).
CREATE TABLE IF NOT EXISTS translations (
  content_hash  TEXT        NOT NULL,
  locale        TEXT        NOT NULL,
  kind          TEXT        NOT NULL DEFAULT 'prose',
  text          TEXT        NOT NULL,
  source_chars  INTEGER     NOT NULL DEFAULT 0,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (content_hash, locale)
);
