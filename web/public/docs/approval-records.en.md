# Approval records

Approval records provide a central queue for pending human-in-the-loop decisions and a complete audit log of every tool call evaluated by interception rules, the model fallback judge, or the target gate.

![Approval records console](/docs/images/{{locale}}/approvals.webp)

[Open Approval Records](/system/intercept/approvals "cta") [Open Interception Rules](/system/intercept "cta")

## Review and decide pending approvals

When an agent invokes a gated tool or requests access to a target requiring confirmation, the action pauses with status **Pending approval** and a deterministic **Risk** badge (**Low**, **Medium**, or **High**, scored 0–100).

1. Open **System → Approval Records** (or the pending approvals banner inside a task).
2. Filter by **Status** (`Pending approval`) to focus on blocked workers.
3. Click a row to open its detail view and inspect:
   - The originating **Task** or **Chat conversation** link.
   - The **Call under review** (`tool_name` and `arguments`).
   - The matched rule name or **Model decision** reason.
4. Click **Allow** to let the worker proceed or **Deny** to block the call and return the refusal to the agent.

> [!TIP]
> If you configured the Telegram [Notifications and chat bot](/help?topic=notifications-chat-bridge), pending approvals for the selected task are also delivered to allowed chats with one-time **Allow** and **Block** buttons.

## Understand audit fields

Every record preserves how a decision was reached and what happened afterward:

| Field | Values | Meaning |
| --- | --- | --- |
| **Status** | `Pending approval`, `Allowed`, `Denied`, `Timed out` | Final or current state of the authorization gate. |
| **Decided by** | `Human`, `Rule`, `Model`, `System`, `Turbo` | Actor that resolved the request (`Turbo` marks automatic approvals granted by task Turbo mode; remote chat approvals record `telegram:<user id>`). |
| **Execution status** | `Not started`, `Not executed`, `Allowed, awaiting execution result`, `Execution succeeded`, `Execution failed` | Whether the approved call actually ran and succeeded. |

## Inspect model review context

For requests judged by the LLM fallback, open the record detail panel and expand **Model review context** to audit:

- **Call under review** — the exact JSON payload (`tool_name` and `arguments`) sent to the judge model:

```json
{
  "tool_name": "Bash",
  "arguments": {
    "command": "nmap -sV -p 80,443 target.example.com"
  }
}
```

- **Background** — the user message snapshot attached to the review (if any), marked when truncated.
- **Origin link** — click the task or conversation link in the row to jump directly to the exact execution turn in [Tasks](/help?topic=tasks) or [Chat](/help?topic=chat).

> [!NOTE]
> If an approval times out before an operator responds, ARTEX applies the rule's configured timeout action (`Auto-deny` or `Auto-allow`) and records **Timed out** in the audit log.

## Next steps

- Tune which commands ask for approval in [Interception rules](/help?topic=interception-rules).
- Receive approval prompts remotely via [Notifications and chat bot](/help?topic=notifications-chat-bridge).
- Review how sandbox and egress gates interact with approvals in [Sandbox and egress control](/help?topic=sandbox-egress).
