# Interception rules

Interception rules evaluate tool calls before execution so you can automatically **allow**, **block**, or **ask** for human approval on high-impact commands. Unmatched calls inside the interception scope can optionally fall back to an LLM judge.

![Interception rules console](/docs/images/{{locale}}/intercept.webp)

[Open Interception Rules](/system/intercept "cta") [Open Approval Records](/system/intercept/approvals "cta")

## Configure the interception scope

Rules and the model fallback apply **only** to tools enabled in the **Interception scope** bar at the top of **System → Interception Rules**. Any tool outside this list runs without interception.

1. Click **Adjust scope** in the top banner.
2. Select the tools to inspect across the four groups:
   - **Execution**: `Bash`, `WebFetch`, `web_search`, `shell_open`, `shell_send`, `shell_read`, `shell_close`, `shell_list`
   - **Write/Edit**: `Write`, `Edit`, `MultiEdit`
   - **System tools** and **Custom tools** registered in ARTEX
3. Save the scope. Changes take effect immediately.

> [!WARNING]
> When **Interception scope** has no tools enabled, neither interception rules nor the model fallback run. Enable at least `Bash` for shell command governance.

## Create an interception rule

Rules are evaluated from **highest priority number to lowest**; the first matching rule wins and remaining rules are skipped.

1. Open the **Interception rules** tab and click **Create rule**.
2. Enter a descriptive **Name** and numeric **Priority** (for example, `100` for hard blocks, `50` for approval gates, `10` for explicit allows).
3. Choose the **Match target**:
   - **Tool name (`tool_name`)** — matches the tool identifier (such as `Bash` or `Write`).
   - **Input content (`tool_input` JSON)** — matches the serialized tool arguments.
4. Choose the **Match type** and enter the **Pattern**:
   - **String contains** — case-sensitive substring match (for example, `rm -rf`).
   - **Regular expression** — Go RE2 regex syntax (inline flags such as `(?i)` are validated by the server).
   - **Argv prefix (Bash only)** — JSON array of 1 to 8 command tokens matching the program and subcommands without constraining flags.
5. Set the **Interception policy**:
   - **Allow** — execute immediately and skip lower-priority rules.
   - **Block** — stop execution and return your **Denial message** to the agent.
   - **Ask** — pause execution and create a pending entry in [Approval records](/help?topic=approval-records).
6. For **Ask** rules, optionally enable **Enable approval timeout**, set **Timeout (seconds)**, and choose **Auto-deny** (recommended) or **Auto-allow**.
7. Leave **Enable this rule** turned on and save.

### Example patterns

Block destructive database commands with a Go RE2 regular expression (`Match target: Input content`, `Match type: Regular expression`, `Policy: Block`):

```regex
(?i)\b(drop\s+table|truncate\s+table|mysqldump)\b
```

Require human approval before pushing to Git or modifying system packages (`Match type: Argv prefix (Bash only)`, `Policy: Ask`):

```json
["git", "push"]
```

> [!TIP]
> An argv prefix rule such as `["git", "push"]` matches `git push`, `git push --force`, and `git push origin main` because flags and trailing arguments are not restricted.

## Configure model fallback approval

When a tool call is inside the interception scope and matches no static rule, the **Model config** tab lets a judge model decide whether to allow, escalate to human approval, or block it.

1. Switch to the **Model config** tab and turn on **Model fallback approval**.
2. Select a dedicated LLM profile (or follow the active default profile) and choose the **Judge mode**:
   - **Closed questions** — structured policy evaluation where server code makes the final decision and errors escalate to a human.
   - **Free-form prompt** — the judge model decides directly from your custom policy prompt.
3. Set **Model judge timeout (seconds)** and **When the model fails** (recommended: **Escalate to human approval** or **Block**).
4. Configure **Approval wait timeout (seconds)** and **Default action after timeout** for escalated decisions, then click **Save config**.

## Next steps

- Protect sensitive domains and networks globally with [Asset interception](/help?topic=asset-interception).
- Review escalated calls and model verdicts in [Approval records](/help?topic=approval-records).
- Understand how interception layers with container isolation in [Sandbox and egress control](/help?topic=sandbox-egress).
