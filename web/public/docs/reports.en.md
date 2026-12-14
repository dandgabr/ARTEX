# Reports

The report is the deliverable of a task: a markdown document generated from the confirmed findings.

## Generation

- The report is generated when the task reaches its terminal state (and can be regenerated later).
- It is built from the **confirmed findings** of the task, grouped by severity, plus a summary and the coverage gaps observed during execution.
- Fixed sections: title, Summary, Findings (numbered, each with severity, class, name, narrative and evidence), and Coverage gaps.

## Quality and staleness

Reports are tied to the evidence they cite:

- Each report records the **evidence version** it was built from.
- If evidence changes afterwards (for example a retest produced new evidence), the report is flagged **stale** in the UI until it is regenerated.
- A stale report is never silently updated — regenerate it to pull in the new evidence.

## Language

The report is written in the language configured for the platform: with the interface in Portuguese, the exported report is written in Portuguese (headings and narratives). Technical tokens — commands, payloads, HTTP exchanges, CVE identifiers — stay in their original form inside evidence blocks.

## Export

- The report tab renders the markdown; the copy button copies the document as-is.
- Exported reports are plain markdown: drop them into your report pipeline (DOCX/PDF converters, GitLab issues, static site generators) without adaptation.
- Anything classified in the report is already confirmed in the findings tab — the report adds no findings of its own.

## Reading tips

1. Start with **Summary** for the engagement overview and the severity distribution.
2. For each finding, open the linked evidence in the traffic viewer before accepting the claim — the narrative is the agent's interpretation; the evidence is the proof.
3. Check **Coverage gaps** to understand what was not tested, and why (blocked intents, approvals not granted, scope restrictions).
