# Chat

Use **Chat** (**Overview → Chat**) to converse directly with ARTEX agents, steer investigations interactively, attach files, and ask side questions without interrupting a live turn.

![ARTEX Chat interface](/docs/images/{{locale}}/chat.webp)

[Open Chat](/chat "cta")

## Start and organize conversations

1. Open **Overview → Chat** and select an agent (or pick a conversation grouped by agent in the left rail).
2. Type your instruction and send it to start a streaming turn; a live badge indicates when the agent is actively working.
3. **Pin** important threads to keep them at the top of the rail, or collapse agent groups you are not using.
4. Attach reference files (such as OpenAPI specs, scope notes, or sanitized logs) with the paperclip button before sending.

> [!NOTE]
> Chat remembers your last open conversation when you navigate away and return to `/chat`.

## Steer agents with mentions and approvals

- Type `@` in the composer to reference specific entities or context items supported by the mention menu.
- When an interactive tool call triggers an interception policy, an inline approval prompt appears in the conversation so you can **Approve** or reject without leaving the thread.
- Use the stop button to halt a streaming turn if the agent heads in the wrong direction, then send a corrective instruction.

## Ask a side question with `/btw`

When an agent is mid-turn and you want to clarify something without derailing or canceling the main run, use a **Side question**:

```text
/btw Which endpoints have you tested so far, and did any return 403?
```

1. Prefix your message with `/btw ` (or click the **Side question** button).
2. Review the answer in the **Side question** panel while the main agent continues its turn uninterrupted.

> [!TIP]
> Use `/btw` to check progress, verify assumptions, or draft your next follow-up prompt while a long scan or multi-step tool sequence is running.

## When to use Chat vs. Tasks

- Use **Chat** for ad-hoc analysis, single-step verification, prompt iteration, or steering a specialist agent interactively.
- Use **Engagements → Tasks** ([Open Tasks](/function/tasks "cta")) for full scoped engagements that require planner decomposition, parallel workers, persistent coverage graphs, and formal report generation.

## Related guides

- [Agents and Dreamer](/help?topic=agents-dreamer) — customize agent personas and model bindings.
- [Tasks](/help?topic=tasks) — run structured, scoped engagements.
- [Notifications and chat bot](/help?topic=notifications-chat-bridge) — bridge approvals and updates to Slack, Telegram, or Discord.
