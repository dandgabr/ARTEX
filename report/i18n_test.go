package report

import (
	"testing"
	"time"
)

func testTime() time.Time { return time.Date(2026, 1, 2, 3, 4, 5, 0, time.UTC) }

func TestResolveLocaleFallsBackToEnglish(t *testing.T) {
	if got := ResolveLocale("pt-BR"); got != "pt-BR" {
		t.Fatalf("ResolveLocale(pt-BR) = %q", got)
	}
	if got := ResolveLocale("xx-XX"); got != "en" {
		t.Fatalf("ResolveLocale(xx-XX) = %q, want en", got)
	}
	if got := ResolveLocale("  en "); got != "en" {
		t.Fatalf("ResolveLocale padded = %q", got)
	}
}

func TestMarkdownLocalizedHeadings(t *testing.T) {
	in := Input{Title: "T1", Goal: "g", Locale: "pt-BR", GeneratedAt: testTime()}
	md := Markdown(in)
	for _, want := range []string{"# Relatório de Teste de Penetração — T1", "## Resumo", "## Achados", "Meta da tarefa"} {
		if !contains(md, want) {
			t.Fatalf("pt-BR report missing %q\n%s", want, md)
		}
	}
	en := Markdown(Input{Title: "T1", Goal: "g", Locale: "en", GeneratedAt: testTime()})
	for _, want := range []string{"# Penetration Test Report — T1", "## Summary", "## Findings"} {
		if !contains(en, want) {
			t.Fatalf("en report missing %q\n%s", want, en)
		}
	}
	// Unknown locale falls back to English headings.
	fallback := Markdown(Input{Title: "T1", Goal: "g", Locale: "xx-XX", GeneratedAt: testTime()})
	if !contains(fallback, "## Summary") {
		t.Fatal("unknown locale must render English headings")
	}
}

func contains(s, sub string) bool { return len(s) >= len(sub) && (s == sub || indexOf(s, sub) >= 0) }
func indexOf(s, sub string) int {
	for i := 0; i+len(sub) <= len(s); i++ {
		if s[i:i+len(sub)] == sub {
			return i
		}
	}
	return -1
}
