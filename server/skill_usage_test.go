package server

import (
	"context"
	"encoding/json"
	"strings"
	"testing"

	"github.com/Autumn-27/norma/skill"

	"github.com/Autumn-27/artex/agent"
	"github.com/Autumn-27/artex/db"
)

func testLibrary(t *testing.T) *skill.Registry {
	t.Helper()
	reg, err := loadSkillsConfined("../skills")
	if err != nil || reg == nil {
		t.Fatalf("library fixture: %v", err)
	}
	return reg
}

func classifyTest(t *testing.T, visible *skill.Registry, name string) (bool, string, string) {
	t.Helper()
	lib := testLibrary(t)
	m := &meteredSkill{reg: visible, skillDir: "../skills"}
	found, kind, suggestion := m.classify(name)
	_ = lib
	return found, kind, suggestion
}

func TestClassifyNotLinked(t *testing.T) {
	// vuln-web-injection exists in the library; an agent whose visible registry
	// lacks it must classify the call as not_linked, not absent.
	empty := skill.NewRegistry()
	found, kind, _ := classifyTest(t, empty, "vuln-web-injection")
	if found || kind != missNotLinked {
		t.Fatalf("found=%v kind=%q want not_linked", found, kind)
	}
	// Case-only difference is still a linking problem.
	found, kind, _ = classifyTest(t, empty, "Vuln-Web-Injection")
	if found || kind != missNotLinked {
		t.Fatalf("case-only: found=%v kind=%q want not_linked", found, kind)
	}
}

func TestClassifyNearMiss(t *testing.T) {
	empty := skill.NewRegistry()
	found, kind, suggestion := classifyTest(t, empty, "vulnwebinjection")
	if found || kind != missNear {
		t.Fatalf("found=%v kind=%q want near_miss", found, kind)
	}
	if !strings.EqualFold(suggestion, "vuln-web-injection") {
		t.Fatalf("suggestion = %q, want vuln-web-injection", suggestion)
	}
}

func TestClassifyAbsent(t *testing.T) {
	empty := skill.NewRegistry()
	found, kind, _ := classifyTest(t, empty, "totally-made-up-skill-xyz")
	if found || kind != missAbsent {
		t.Fatalf("found=%v kind=%q want absent", found, kind)
	}
}

func TestClassifyHitWhenLinked(t *testing.T) {
	lib := testLibrary(t)
	var hit *skill.Skill
	for _, s := range lib.List() {
		if s.Name == "vuln-web-injection" {
			sk := s
			hit = &sk
		}
	}
	if hit == nil {
		t.Skip("vuln-web-injection not in the repo library fixture")
	}
	reg := skill.NewRegistry(*hit)
	found, kind, _ := classifyTest(t, reg, "vuln-web-injection")
	if !found {
		t.Fatalf("linked skill must classify as found")
	}
	_ = kind
}

func TestMissResultHints(t *testing.T) {
	lib := testLibrary(t)
	m := &meteredSkill{reg: skill.NewRegistry(), skillDir: "../skills"}
	_ = lib

	res := m.missResult("vuln-web-injection", missNotLinked, "")
	if !strings.Contains(res.Content[0].Text, "not linked to your agent") ||
		!strings.Contains(res.Content[0].Text, "Do not retry") {
		t.Fatalf("not_linked hint = %q", res.Content[0].Text)
	}
	res = m.missResult("vulnwebinjection", missNear, "vuln-web-injection")
	if !strings.Contains(res.Content[0].Text, "Did you mean") {
		t.Fatalf("near hint = %q", res.Content[0].Text)
	}
	res = m.missResult("made-up-xyz", missAbsent, "")
	if !strings.Contains(res.Content[0].Text, "Do not invent skill names") {
		t.Fatalf("absent hint = %q", res.Content[0].Text)
	}
}

func TestMeteredPromptGuard(t *testing.T) {
	lib := testLibrary(t)
	base := lib.Tool()
	m := meterSkillTool(base, &fakeGapDB{}, lib, "worker", agent.RunInfo{}, "../skills")
	if !strings.Contains(m.Prompt(), "Only the skills listed above are invocable") {
		t.Fatalf("guard missing from prompt:\n%s", m.Prompt())
	}
	if !strings.Contains(m.Prompt(), "Available skills:") {
		t.Fatal("original listing lost")
	}
}

func TestMeteredCallShortCircuitsMiss(t *testing.T) {
	dbh := &fakeGapDB{}
	lib := testLibrary(t)
	m := meterSkillTool(lib.Tool(), dbh, skill.NewRegistry(), "worker", agent.RunInfo{}, "../skills")
	input, _ := json.Marshal(map[string]string{"name": "vuln-web-injection"})
	res, err := m.Call(context.Background(), input, nil)
	if err != nil {
		t.Fatal(err)
	}
	if !strings.Contains(res.Content[0].Text, "not linked to your agent") {
		t.Fatalf("expected short-circuit hint, got %q", res.Content[0].Text)
	}
	if dbh.rows != 1 || dbh.lastKind != missNotLinked {
		t.Fatalf("ledger: rows=%d kind=%q", dbh.rows, dbh.lastKind)
	}
}

// fakeGapDB satisfies the meteredSkill db dependency.
type fakeGapDB struct {
	rows     int
	lastKind string
}

func (f *fakeGapDB) InsertSkillUsage(u *db.SkillUsage) error {
	f.rows++
	f.lastKind = u.MissKind
	return nil
}
