package db

import (
	"context"
)

// Translation cache for display-time localization of LLM-generated prose.
// Translations are keyed by the SHA-256 of the normalized source text plus the
// target locale: the underlying source data (finding narratives, report
// sections, skill files) is never rewritten, and nothing reads this table back
// into the agent path — it exists only so repeated reads of the same content do
// not re-bill an LLM call. kind records what was translated (prose |
// report_section | doc) for cache inspection and is not part of the key.

// GetTranslation returns the cached translation for (hash, locale) when present.
func (d *DB) GetTranslation(hash, locale string) (text string, ok bool, err error) {
	err = d.QueryRow(`SELECT text FROM translations WHERE content_hash=$1 AND locale=$2`, hash, locale).Scan(&text)
	if err == nil {
		return text, true, nil
	}
	return "", false, nil
}

// PutTranslation stores a translation, replacing an existing entry for the same
// (hash, locale). sourceChars records the size of the source text for cache
// inspection.
func (d *DB) PutTranslation(hash, locale, text string, sourceChars int) error {
	_, err := d.Exec(`
INSERT INTO translations (content_hash, locale, kind, text, source_chars, created_at)
VALUES ($1, $2, 'prose', $3, $4, now())
ON CONFLICT (content_hash, locale) DO UPDATE
  SET text = EXCLUDED.text, source_chars = EXCLUDED.source_chars, created_at = now()`,
		hash, locale, text, sourceChars)
	return err
}

// PutTranslationKind is PutTranslation with an explicit kind for callers that
// distinguish report sections from skill/docs content in cache inspection.
func (d *DB) PutTranslationKind(ctx context.Context, hash, locale, kind, text string, sourceChars int) error {
	_, err := d.ExecContext(ctx, `
INSERT INTO translations (content_hash, locale, kind, text, source_chars, created_at)
VALUES ($1, $2, $3, $4, $5, now())
ON CONFLICT (content_hash, locale) DO UPDATE
  SET kind = EXCLUDED.kind, text = EXCLUDED.text, source_chars = EXCLUDED.source_chars, created_at = now()`,
		hash, locale, kind, text, sourceChars)
	return err
}
