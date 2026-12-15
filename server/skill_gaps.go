package server

import (
	"log"
	"net/http"
	"strconv"
	"strings"

	"github.com/Autumn-27/norma/skill"
)

// skillGaps reports skills the agent asked for but the platform did not
// provide, aggregated by skill, agent, and task category. The source is the
// existing skill_usage miss rows, so the backlog is evidence-backed rather than
// inferred. Read-only: it creates no skill and changes no prompt.
//
// Legacy rows pre-date the miss classification (they all say absent); this
// handler re-classifies them against the live library before serving:
// a name that now exists becomes not_linked, and a close name becomes
// near_miss with the candidate attached. Rows are not rewritten — the report
// recomputes per request so fixing the linking clears the view.
func (s *Server) skillGaps(w http.ResponseWriter, r *http.Request) {
	limit := 50
	if raw := r.URL.Query().Get("limit"); raw != "" {
		n, err := strconv.Atoi(raw)
		if err != nil || n < 1 || n > 500 {
			writeErr(w, 400, "limit must be an integer between 1 and 500")
			return
		}
		limit = n
	}
	includeResolved := r.URL.Query().Get("resolved") == "1"
	pg := s.m.PG()
	gaps, err := pg.SkillGaps(r.Context(), limit, includeResolved)
	if err != nil {
		log.Printf("[skills] gap query failed: %v", err)
		writeErr(w, 500, "skill gap query failed")
		return
	}
	var lib *skill.Registry
	if s.skillDir != "" {
		lib, _ = loadSkillsConfined(s.skillDir)
	}
	for i := range gaps {
		g := &gaps[i]
		if g.Kind != "absent" || lib == nil {
			continue
		}
		if skillExists(lib, g.Skill) {
			g.Kind = "not_linked"
			continue
		}
		if best, score := closestSkill(lib, g.Skill); score >= nearMissThreshold {
			g.Kind = "near_miss"
			g.Suggestion = best
		}
	}
	writeJSON(w, 200, map[string]any{"gaps": gaps, "count": len(gaps)})
}

func skillExists(lib *skill.Registry, name string) bool {
	for _, s := range lib.List() {
		if strings.EqualFold(s.Name, name) {
			return true
		}
	}
	return false
}

func closestSkill(lib *skill.Registry, name string) (string, float64) {
	best, bestScore := "", 0.0
	for _, s := range lib.List() {
		if score := nameSimilarity(name, s.Name); score > bestScore {
			best, bestScore = s.Name, score
		}
	}
	return best, bestScore
}
