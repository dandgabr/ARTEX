package server

import (
	"context"
	"encoding/json"
	"fmt"
	"log"
	"path/filepath"
	"strings"
	"sync"

	"github.com/Autumn-27/norma/skill"
	actool "github.com/Autumn-27/norma/tool"

	"github.com/Autumn-27/artex/agent"
	"github.com/Autumn-27/artex/db"
)

// maxLedgerSkillName caps the skill name stored for a MISS — that string comes
// straight from the model and is otherwise unbounded.
const maxLedgerSkillName = 128

// nearMissThreshold is the normalized name-similarity above which a miss is
// classified near_miss instead of absent (0 = no overlap, 1 = identical).
const nearMissThreshold = 0.8

// Miss classifications stored on skill_usage rows (db.SkillUsage.MissKind).
const (
	missAbsent    = "absent"
	missNotLinked = "not_linked"
	missNear      = "near_miss"
)

// meteredSkill wraps the Skill meta-tool to append one skill_usage row per call.
// The metering lives here rather than in Registry.OnInvoke because OnInvoke only
// receives the resolved Skill: it never fires for an unknown skill name (norma
// returns a tool error before the hook) and it cannot see the caller's args. Both
// matter — a miss tells you which procedure the agents wished existed.
//
// On a miss the wrapper short-circuits with a classified hint instead of norma's
// generic "unknown skill" error: an existing-but-unlinked skill tells the model
// to stop retrying and report, and a near-miss names the likely real skill so
// the model can auto-correct. Both paths still write the ledger row.
// skillUsageLedger is the storage dependency of meteredSkill; *db.DB satisfies
// it, and tests substitute fakes.
type skillUsageLedger interface {
	InsertSkillUsage(u *db.SkillUsage) error
}

type meteredSkill struct {
	actool.CoreTool
	pg       skillUsageLedger
	reg      *skill.Registry // the invoking agent's visible registry; nil = everything
	agentKey string
	ri       agent.RunInfo
	skillDir string // library root, for classifying misses against the full set
	libOnce  sync.Once
	libReg   *skill.Registry
	libErr   error
}

// meterSkillTool returns t unchanged when there is no DB to meter into.
func meterSkillTool(t actool.CoreTool, pg skillUsageLedger, reg *skill.Registry, agentKey string, ri agent.RunInfo, skillDir string) actool.CoreTool {
	if pg == nil {
		return t
	}
	return &meteredSkill{CoreTool: t, pg: pg, reg: reg, agentKey: agentKey, ri: ri, skillDir: skillDir}
}

// Prompt extends the registry listing with the invocability guard: the model
// may only call what is listed, and must report — not retry — anything else.
func (m *meteredSkill) Prompt() string {
	return m.CoreTool.Prompt() +
		"\n\nOnly the skills listed above are invocable by you. If the task seems to need a skill that is " +
		"not listed, do NOT invoke it: state that it is not available to you and report that the operator " +
		"needs to link it to your agent."
}

func (m *meteredSkill) Call(ctx context.Context, input json.RawMessage, tc *actool.ToolContext) (actool.Result, error) {
	var in struct {
		Name string `json:"name"`
		Args string `json:"args"`
	}
	_ = json.Unmarshal(input, &in)
	name := strings.TrimSpace(in.Name)
	if name == "" {
		// Malformed call: norma's own validation handles it — record nothing.
		return m.CoreTool.Call(ctx, input, tc)
	}
	found, kind, suggestion := m.classify(name)
	m.writeRow(name, in.Args, found, kind, suggestion)
	if found {
		return m.CoreTool.Call(ctx, input, tc)
	}
	return m.missResult(name, kind, suggestion), nil
}

// missResult short-circuits a miss with a classified, actionable tool error.
func (m *meteredSkill) missResult(name, kind, suggestion string) actool.Result {
	switch kind {
	case missNotLinked:
		return actool.Errorf(fmt.Sprintf(
			"Error: skill %q exists in the library but is not linked to your agent. Do not retry it. "+
				"Tell the operator it needs to be linked to your agent, and continue with the tools you have.",
			name))
	case missNear:
		return actool.Errorf(fmt.Sprintf(
			"Error: unknown skill %q. Did you mean %q? If that is the intended skill, retry once with that exact "+
				"name; otherwise report to the operator that this skill does not exist.",
			name, suggestion))
	default:
		return actool.Errorf(fmt.Sprintf(
			"Error: unknown skill %q. Available: %s. Do not invent skill names; report the gap to the operator.",
			name, strings.Join(m.visibleNames(), ", ")))
	}
}

func (m *meteredSkill) visibleNames() []string {
	if m.reg == nil {
		return m.libraryNames()
	}
	out := make([]string, 0, len(m.reg.List()))
	for _, s := range m.reg.List() {
		out = append(out, s.Name)
	}
	return out
}

// classify resolves the miss taxonomy against the agent registry and the full
// library. found=true rows keep their norma resolution path untouched.
func (m *meteredSkill) classify(name string) (found bool, kind, suggestion string) {
	if m.reg != nil {
		if _, ok := m.reg.Get(name); ok {
			return true, "", ""
		}
	}
	lib := m.library()
	// Case-only differences are linking problems, not hallucinations.
	for _, s := range lib {
		if strings.EqualFold(s.Name, name) {
			return false, missNotLinked, s.Name
		}
	}
	best, bestScore := "", 0.0
	for _, s := range lib {
		if score := nameSimilarity(name, s.Name); score > bestScore {
			best, bestScore = s.Name, score
		}
	}
	if bestScore >= nearMissThreshold {
		return false, missNear, best
	}
	return false, missAbsent, ""
}

// library lazily loads the full skill library once per meteredSkill instance.
func (m *meteredSkill) library() []skill.Skill {
	m.libOnce.Do(func() {
		if m.skillDir == "" {
			m.libErr = fmt.Errorf("no skill dir")
		} else {
			m.libReg, m.libErr = loadSkillsConfined(m.skillDir)
		}
		if m.libErr != nil {
			log.Printf("[skillusage] library load failed; misses classify as absent: %v", m.libErr)
		}
	})
	if m.libErr != nil || m.libReg == nil {
		return nil
	}
	return m.libReg.List()
}

func (m *meteredSkill) libraryNames() []string {
	out := []string{}
	for _, s := range m.library() {
		out = append(out, s.Name)
	}
	return out
}

// writeRow appends the ledger row. Best-effort by design: a metering failure
// must never turn into a failed skill invocation, so every error path logs.
func (m *meteredSkill) writeRow(name, args string, found bool, kind, suggestion string) {
	// Resolve to the directory name so the ledger keys match agent_skill_visibility
	// and the skills page (a skill's display Name can differ from its directory).
	if found && m.reg != nil {
		if s, ok := m.reg.Get(name); ok && s.Dir != "" {
			name = filepath.Base(s.Dir)
		}
	}
	if len(name) > maxLedgerSkillName {
		name = name[:maxLedgerSkillName]
	}
	if suggestion != "" && len(suggestion) > maxLedgerSkillName {
		suggestion = suggestion[:maxLedgerSkillName]
	}
	row := &db.SkillUsage{
		Skill:         name,
		AgentKey:      m.agentKey,
		TaskID:        m.ri.TaskID,
		ExplorationID: m.ri.ExplorationID,
		IntentID:      m.ri.IntentID,
		SessionID:     m.ri.SessionID,
		ArgsLen:       len(args),
		Found:         found,
	}
	if !found {
		row.MissKind = kind
		if kind == missNear {
			// Record-time evidence: which existing skill the invented name most
			// likely pointed at. The serve-time re-classifier covers legacy rows.
			row.MissSuggestion = suggestion
		}
	}
	if err := m.pg.InsertSkillUsage(row); err != nil {
		log.Printf("[skillusage] insert: %v", err)
	}
}

// nameSimilarity returns a 0..1 similarity between two skill names, case- and
// separator-insensitive, by normalized Levenshtein distance.
func nameSimilarity(a, b string) float64 {
	a = normalizeSkillName(a)
	b = normalizeSkillName(b)
	if a == b {
		return 1
	}
	d := levenshtein(a, b)
	if d == 0 {
		return 1
	}
	longest := len(a)
	if len(b) > longest {
		longest = len(b)
	}
	return 1 - float64(d)/float64(longest)
}

func normalizeSkillName(s string) string {
	s = strings.ToLower(strings.TrimSpace(s))
	s = strings.ReplaceAll(s, "-", "")
	s = strings.ReplaceAll(s, "_", "")
	return s
}

func levenshtein(a, b string) int {
	if a == "" {
		return len(b)
	}
	if b == "" {
		return len(a)
	}
	prev := make([]int, len(b)+1)
	cur := make([]int, len(b)+1)
	for j := 0; j <= len(b); j++ {
		prev[j] = j
	}
	for i := 1; i <= len(a); i++ {
		cur[0] = i
		for j := 1; j <= len(b); j++ {
			cost := 1
			if a[i-1] == b[j-1] {
				cost = 0
			}
			cur[j] = min3(prev[j]+1, cur[j-1]+1, prev[j-1]+cost)
		}
		prev, cur = cur, prev
	}
	return prev[len(b)]
}

func min3(a, b, c int) int {
	m := a
	if b < m {
		m = b
	}
	if c < m {
		m = c
	}
	return m
}
