package db

import "context"

// SkillGap is one skill the agent asked for but the platform did not provide,
// aggregated by skill, agent, and task category. A miss row is written when the
// model names a skill that does not resolve in its registry, so this report is
// the evidence-backed capability backlog rather than a guess.
type SkillGap struct {
	Skill      string `json:"skill"`
	AgentKey   string `json:"agent_key"`
	CategoryID int64  `json:"category_id"`
	Misses     int    `json:"misses"`
	Hits       int    `json:"hits"`
	LastSeen   int64  `json:"last_seen"`
	// Kind classifies the miss at record time: absent (no such skill in the
	// library), not_linked (exists but is not bound to the invoking agent) or
	// near_miss (name close to an existing skill). Legacy rows pre-date the
	// classification and default to absent; the server re-classifies rows whose
	// skill now exists in the library before serving the report.
	Kind string `json:"kind"`
	// Suggestion carries the near-miss candidate skill name (near_miss rows).
	Suggestion string `json:"suggestion,omitempty"`
	// Resolved reports that a later successful invocation of the same skill by
	// the same agent exists: the linking/creation fixed the gap. Open report
	// consumers exclude these by default; the audit view shows them.
	Resolved bool `json:"resolved"`
}

// SkillGaps returns the aggregated miss report, highest miss count first.
// Hits are the successful calls for the same key, so callers can compute a
// miss rate without a second query. When includeResolved is false, gaps whose
// last successful invocation is newer than their last miss are excluded (the
// linking fixed them).
func (d *DB) SkillGaps(ctx context.Context, limit int, includeResolved bool) ([]SkillGap, error) {
	if limit <= 0 {
		limit = 50
	}
	rows, err := d.QueryContext(ctx, `
		SELECT su.skill,
		       COALESCE(su.agent_key,''),
		       COALESCE(t.category_id,0),
		       COUNT(*) FILTER (WHERE NOT su.found) AS misses,
		       COUNT(*) FILTER (WHERE su.found)     AS hits,
		       EXTRACT(EPOCH FROM MAX(su.ts))::bigint,
		       COALESCE(MAX(su.miss_kind) FILTER (WHERE NOT su.found), 'absent'),
		       COALESCE((MAX(su.ts) FILTER (WHERE su.found) > MAX(su.ts) FILTER (WHERE NOT su.found)), false) AS resolved
		FROM skill_usage su
		LEFT JOIN tasks t ON t.id=su.task_id
		GROUP BY 1,2,3
		HAVING COUNT(*) FILTER (WHERE NOT su.found) > 0
		ORDER BY misses DESC, 6 DESC, 1
		LIMIT $1`, limit)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	var out []SkillGap
	for rows.Next() {
		var g SkillGap
		if err := rows.Scan(&g.Skill, &g.AgentKey, &g.CategoryID, &g.Misses, &g.Hits, &g.LastSeen, &g.Kind, &g.Resolved); err != nil {
			return nil, err
		}
		// Legacy rows (pre-classification) say absent even when the skill now
		// exists; the caller with library access re-classifies those (see
		// Server.SkillGapsReport).
		if g.Resolved && !includeResolved {
			continue
		}
		out = append(out, g)
	}
	return out, nil
}
