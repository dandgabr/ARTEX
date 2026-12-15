# Skills

Browse, install, author and bind reusable `SKILL.md` playbooks in **System → Skill** to standardize agent methodology across engagements.

![Skills library](/docs/images/{{locale}}/skills.webp)

[Open Skill](/system/skills "cta")

## How skills work

ARTEX follows the `agentskills.io` specification: each skill is a directory containing a `SKILL.md` file (YAML frontmatter + Markdown instructions) and optional supporting scripts or reference files.

- **Per-agent visibility** — A skill is only available to agents explicitly granted visibility to it (either from **System → Skill** or in [Agents and Dreamer](/help?topic=agents-dreamer)).
- **On-demand disclosure** — Agents see the skill name and description first and load the full `SKILL.md` body only when the task matches.
- **Deferred MCP tool unlocking** — If a skill is paired with an MCP server, that server's tools are disclosed and unlocked only when the skill loads, keeping the base tool catalog lean.

> [!TIP]
> Keep each skill focused on a single methodology (such as `ghidra`, `api-recon`, or `finding-evidence`). Short, concrete playbooks reduce context bloat and improve compliance on smaller models.

## Creating or uploading a skill

1. Open **System → Skill**.
2. Choose one of two creation paths:
   - **Create skill** — Author the skill name, description and `SKILL.md` Markdown directly in the editor.
   - **Upload archive** — Upload a `.zip` archive containing `SKILL.md` (and any supporting files in the same folder). If a skill with the same name exists, confirm whether to overwrite it.
3. Select the agents that should see the skill once created.

### Minimal `SKILL.md` structure

```markdown
---
name: api-auth-check
description: "Verify broken object-level and function-level authorization on REST APIs. Invoke when an engagement includes authenticated JSON endpoints."
---

# API authorization verification

1. Capture a baseline request for a low-privilege user and record the resource ID.
2. Replay the request with a second identity and compare status codes and response bodies.
3. Confirm the finding with bound HTTP traffic before calling `report_finding`.
```

> [!IMPORTANT]
> Write the `description` field as a clear trigger condition ("what this skill does and when to use it"). Agents rely on this text to decide whether to load the skill.

## Managing visibility and auditing usage

- **Grant or revoke visibility** — Select any skill in the library to toggle which agents can load it.
- **Skill library overview** — Track **Total skills** and **Unused skills** to prune playbooks that agents never invoke or whose descriptions are too vague to trigger.
- **Deletion** — Removing a skill deletes it from the library immediately; ongoing sessions retain any content already loaded into their context.
- **Approval guardrails** — Even in Turbo mode, persistent changes to skills still require explicit operator approval when initiated by an agent. See [Interception rules](/help?topic=interception-rules) for details.

## Fixing invocation gaps

When an agent invokes a skill it cannot resolve, the Skills page shows the gap with a classification made at invocation time:

- **Exist in the library, not linked to the agent** — one-click *Link to agent* opens the agent's Skill tab with the skill highlighted; link it and the next invocation succeeds.
- **Likely typos of an existing skill** — the report suggests the real name; the agent is told to retry once with it.
- **Do not exist in the library** — author it, or dismiss the row if it was a one-off.

A gap disappears from the open list once a later invocation of the same skill by the same agent succeeds. Set `?resolved=1` on the gaps feed (or open the audit view) to see fixed rows.

## Editing skills in the markdown editor

The skill file editor has **Edit / Split / Preview** modes: raw monospace editing, side-by-side preview (wide screens) and a rendered preview. The toolbar wraps the selection (bold, italic, heading, lists, quote, code, link) and `Ctrl+B / Ctrl+I / Ctrl+K` work in the textarea; `Ctrl+Shift+P` cycles the modes. Unsaved changes are marked in Preview. The optional translation panel under the editor is a reading copy only — the agents keep reading the on-disk file.

## Guided tours

Each major page has a discreet `?` in its header that runs a short guided tour explaining the main fields (task creation, LLM profiles, worker concurrency). Pages without anchors fall back to their Help Center topic.
