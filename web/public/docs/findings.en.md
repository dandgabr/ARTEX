# Findings

A finding is a confirmed, evidence-backed security issue recorded during a task. Use **Engagements → Findings** to review evidence, bind captured HTTP traffic, trigger retests, and verify cited advisories before exporting reports.

![Findings list and detail view](/docs/images/{{locale}}/findings.webp)

[Open Findings](/function/findings "cta")

## Inspect finding anatomy and severity

Each finding records:

- **Severity** — **Critical**, **High**, **Medium**, **Low**, or **Info** (editable by the operator before report generation).
- **Vulnerability class and narrative** — technical category, affected target, impact, and reproduction steps.
- **Related traffic and PoC** — verbatim command output and immutable snapshots of captured HTTP exchanges.

Only findings you keep appear in the final report. Reject false positives or run a **Retest** so the agent re-executes the proof and attaches fresh evidence while preserving history.

## Bind multi-traffic evidence

The **Related traffic** section on a finding detail page supports cross-page multi-select, role assignment, notes, ordering, and unbinding. You can also multi-select records on the **Traffic** page and link them to an existing finding in one action.

Each bound exchange carries a role:

| Role | Purpose |
| --- | --- |
| `baseline` | Normal control request/response for comparison. |
| `proof` | Request/response that directly demonstrates the vulnerability. |
| `verification` | Additional confirmation or impact check. |
| `supporting` | Auxiliary context (default). |

Bound snapshots are stored immutably by SHA-256 hash outside the cleanable traffic store, so routine traffic cleanup never deletes finding evidence. Inherited evidence from a parent task is read-only; edit it in the source task.

### Enable Agent Auto Traffic Binding

**Agent Auto Traffic Binding** (`agent_traffic_binding` in `/api/settings`) is **off by default** in **Administration → System Settings**.

- When **off**, the report agent does not search raw traffic or auto-bind records; manual binding, reading saved snapshots, and exports work normally.
- When **on**, recording a finding triggers the report agent to verify real records via `traffic_search` / `traffic_get`, bind them with `bind_finding_traffic`, and write the report against the latest `evidence_version`.

```json
{
  "traffic_refs": [
    {"traffic_id": "tx_01a2b3", "role": "baseline", "note": "Normal user request"},
    {"traffic_id": "tx_01a2b4", "role": "proof", "note": "Cross-tenant access response"}
  ]
}
```

> [!NOTE]
> Enabling `agent_traffic_binding` increases LLM token consumption because the report agent inspects requests and responses before binding. Changes take effect on the next agent run. If bindings, roles, notes, or order change after a report is written, the report is flagged as needing an update.

## Verify exported `md-zip` evidence offline

When you export findings as `md-zip`, ARTEX bundles `evidence/<finding_id>/<binding_id>/` with `manifest.json`, `.http`, and `.bin` files. A recipient can verify archive integrity offline without a running ARTEX instance:

```bash
go build -o artex-evidence-verify ./cmd/artex-evidence-verify
./artex-evidence-verify -sha256 <sender-digest> findings-20260102-150405.zip
```

## Triage CVE and GHSA advisories

When a finding cites a CVE or GHSA identifier, verify applicability manually before finalizing the report:

1. Look up the exact identifier in the **NVD vulnerability search** (`nvd.nist.gov/vuln/search`) or the **GitHub Advisory Database** (`github.com/advisories`).
2. Compare the advisory's affected product, version range, and fixed versions against the version observed on the target.
3. Record the identifier, advisory URL, last-updated date, and installed version in your review notes. If the advisory and observed version disagree, document the discrepancy and defer the applicability decision until confirmed.

> [!WARNING]
> A CVE or GHSA identifier alone never proves an installed version is vulnerable. Search public databases using only public identifiers — keep private hostnames, logs, and credentials inside ARTEX.

## Related guides

- [Traffic, HAR, identity diff and proxies](/help?topic=traffic-proxy) — inspect and link captured HTTP exchanges.
- [Workspace and reports](/help?topic=workspace-reports) — generate and export deliverables from confirmed findings.
- [Glossary](/help?topic=glossary) — canonical definitions of ARTEX evidence and provenance terms.
