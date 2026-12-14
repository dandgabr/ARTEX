package db

import (
	"os"
	"path/filepath"
	"testing"
)

// Every shipped skill directory must have a builtin visibility binding, and
// every builtinSkillVisibility key must name a shipped skill. The first half
// keeps the "every shipped skill is bound to at least one agent" guarantee
// self-enforcing in a clean install (skills ship invisible otherwise and the
// user has to discover them); the second half catches stale map entries after
// a skill rename or removal.
func TestBuiltinSkillVisibilityCoversShippedSkills(t *testing.T) {
	dir := filepath.Join("..", "skills")
	entries, err := os.ReadDir(dir)
	if err != nil {
		t.Skipf("no shipped skills dir: %v", err)
	}
	shipped := map[string]bool{}
	for _, e := range entries {
		if e.IsDir() {
			shipped[e.Name()] = true
		}
	}
	for name, agents := range builtinSkillVisibility {
		if !shipped[name] {
			t.Errorf("builtinSkillVisibility key %q does not match a shipped skill dir", name)
		}
		if len(agents) == 0 {
			t.Errorf("skill %q has an empty agent list", name)
		}
	}
	for name := range shipped {
		if _, ok := builtinSkillVisibility[name]; !ok {
			t.Errorf("shipped skill %q has no builtin visibility binding (a clean install ships it invisible)", name)
		}
	}
}
