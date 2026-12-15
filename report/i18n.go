package report

import "strings"

// Locale-aware fixed strings for the deliverable report. The narrative text
// (finding summaries, evidence, coverage gaps) is agent/operator data and is
// rendered as stored; only the template headings and labels follow the locale
// the platform is configured for. English is the source of truth and the
// fallback; a locale without an entry renders English.
//
// The report is a summarization deliverable produced after a task completes —
// it is not part of the offensive execution path, so localizing the template
// here does not affect agent behavior.

type reportStrings struct {
	Title          string // "Penetration Test Report"
	UnnamedTask    string
	TaskGoal       string
	GeneratedAt    string
	Unspecified    string
	Summary        string
	Confirmed      string
	LeftOut        string
	Assets         string
	Findings       string
	NoFindings     string
	PoCEvidence    string
	DetailedReport string
	CoverageGaps   string
	Completeness   string
	LedgerEntries  string
	OpenGaps        string
	MoreGaps       string
}

var reportEN = reportStrings{
	Title:          "Penetration Test Report",
	UnnamedTask:    "Unnamed task",
	TaskGoal:       "Task goal",
	GeneratedAt:    "Generated at",
	Unspecified:    "(unspecified)",
	Summary:        "Summary",
	Confirmed:      "Confirmed findings",
	LeftOut:        "Left out after triage (false positive, duplicate or ignored)",
	Assets:         "Assets",
	Findings:       "Findings",
	NoFindings:     "No vulnerabilities confirmed this time.",
	PoCEvidence:    "PoC / Evidence",
	DetailedReport: "Detailed report",
	CoverageGaps:   "Coverage gaps",
	Completeness:   "Completeness",
	LedgerEntries:  "Ledger entries",
	OpenGaps:        "open gaps",
	MoreGaps:       "and %d more (see the coverage API)",
}

var reportPTBR = reportStrings{
	Title:          "Relatório de Teste de Penetração",
	UnnamedTask:    "Tarefa sem nome",
	TaskGoal:       "Meta da tarefa",
	GeneratedAt:    "Gerado em",
	Unspecified:    "(não especificada)",
	Summary:        "Resumo",
	Confirmed:      "Achados confirmados",
	LeftOut:        "Excluídos na triagem (falso positivo, duplicado ou ignorado)",
	Assets:         "Ativos",
	Findings:       "Achados",
	NoFindings:     "Nenhuma vulnerabilidade confirmada nesta execução.",
	PoCEvidence:    "PoC / Evidência",
	DetailedReport: "Relatório detalhado",
	CoverageGaps:   "Lacunas de cobertura",
	Completeness:   "Completude",
	LedgerEntries:  "Entradas do registro",
	OpenGaps:        "lacunas abertas",
	MoreGaps:       "e mais %d (veja a API de cobertura)",
}

// reportLocales holds the shipped dictionaries. Add a language only together
// with the UI locale it mirrors (en stays the key-as-fallback entry).
var reportLocales = map[string]reportStrings{
	"en":    reportEN,
	"pt-BR": reportPTBR,
}

// ResolveLocale trims/validates a report locale against the shipped set.
func ResolveLocale(loc string) string {
	loc = strings.TrimSpace(loc)
	if _, ok := reportLocales[loc]; ok {
		return loc
	}
	return "en"
}

// stringsFor returns the dictionary for a locale (en fallback).
func stringsFor(loc string) reportStrings {
	if s, ok := reportLocales[loc]; ok {
		return s
	}
	return reportEN
}
