# Workspace and reports

Use **Functions → Workspace** to inspect, upload, edit, and download files produced by agents, and use the task **Report** tab to review and copy penetration test deliverables.

![Workspace directory browser and file preview sheet](/docs/images/{{locale}}/workspace.webp)

## Browse task artifacts in Workspace

Open [Workspace](/function/workspace "cta") to navigate the shared working directory (`?path=` tracks the active folder in browser history).

| Action | Behavior |
| --- | --- |
| **Open folder** | Click a directory row or use the breadcrumb bar to move up the tree. |
| **Preview / Edit** | Text files open in the side sheet with syntax preview and an inline editor; images render directly; oversized text files show a tail preview; binary files prompt for download. |
| **Upload** | Push custom wordlists, PoC scripts, or target documentation into the current directory. |
| **New folder** | Create subdirectories to organize engagement artifacts. |
| **Download / Delete** | Export individual files locally or remove temporary artifacts. |

> [!WARNING]
> Unsaved edits in the inline Workspace editor trigger a browser leave-page warning. Click **Save** before navigating away or closing the sheet.

## Inspect and copy task reports

When an engagement finishes (or after findings are confirmed), open the task in [Tasks](/function/tasks "cta") and switch to the **Report** tab:

1. Review the rendered **Penetration test report (Markdown)** generated from the task's verified findings, scope, and evidence.
2. Click **Copy** in the card header to copy the full Markdown source to your clipboard for pasting into your delivery template or ticket tracker.

> [!NOTE]
> If the **Report** tab displays *No report yet*, the engagement has not generated a final report yet or has no confirmed findings. Check the task status and [Findings](/help?topic=findings) first.

## Export findings in bulk

When you need a standalone deliverable across one or more tasks:

1. Open [Findings](/function/findings "cta") and filter by task, severity, or verification state.
2. Click **Export findings**, choose the scope (selected items, current filter, or all findings) and format (for example, **Markdown summary report (a single .md file)**).
3. The browser downloads the generated file automatically.

## Archive completed workspaces

To free local disk space without losing reports, traffic, or workspace files, archive finished tasks from [Tasks](/function/tasks) into the storage backend configured under [Logs, telemetry and system settings](/help?topic=logs-settings).

```bash
# Example: verify downloaded report Markdown locally
head -n 40 ./artex-report.md
```
