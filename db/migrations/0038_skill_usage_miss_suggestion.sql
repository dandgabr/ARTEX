-- Near-miss suggestions are evidence too: the row records which existing skill
-- the model's invented name most likely pointed at, so the gaps report can show
-- it without re-deriving. Legacy rows have none; the serve-time re-classifier
-- covers them.
ALTER TABLE skill_usage ADD COLUMN IF NOT EXISTS miss_suggestion TEXT NOT NULL DEFAULT '';
