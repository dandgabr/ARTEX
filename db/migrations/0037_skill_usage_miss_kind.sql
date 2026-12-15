-- Classify skill-invocation misses at record time instead of re-deriving them
-- in the UI: absent (no such skill anywhere), not_linked (exists in the library
-- but is not bound to the invoking agent) and near_miss (name close to an
-- existing skill). Rows before this migration are absent by default and are
-- re-classified lazily by the gaps query's library join where it matters.
ALTER TABLE skill_usage ADD COLUMN IF NOT EXISTS miss_kind TEXT NOT NULL DEFAULT 'absent';
