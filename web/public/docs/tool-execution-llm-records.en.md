# Tool execution and LLM recording

Use **Functions → Tool Execution** to audit every tool and shell command run by agents, and **Functions → LLM Recording** to capture and inspect raw model prompt/response transcripts when debugging agent behavior.

## Audit tool executions

Open [Tool Execution](/function/commands "cta") to review a chronological log of every tool call executed across tasks.

![Tool Execution table with task filter, search bar, and call statistics](/docs/images/{{locale}}/commands.webp)

### Filter and inspect runs

- Filter by **Task** or type a keyword in the search box to match tool names, shell commands, or JSON arguments.
- For Bash calls, ARTEX unwraps `{"command":"..."}` to display the bare command directly in the table; other tools display pretty-printed JSON arguments.
- Click any row (`?command=` tracks the open sheet in browser history) to inspect the full input, stdout/stderr output, exit status, duration, and timestamps.

### Review call statistics

Click **Call stats** to open the **Call ranking** dialog for the currently filtered dataset. Use it to spot noisy tools, repeated failures, or error spikes before tuning your [Tools and Ghidra](/help?topic=tools-ghidra) bindings or [Interception rules](/help?topic=interception-rules).

## Record and inspect LLM exchanges

Open [LLM Recording](/function/llm-records "cta") to inspect full model request and response payloads, token counts, and latency per turn.

![LLM Recording toggle, filter bar, and prompt/response inspector](/docs/images/{{locale}}/llm-records.webp)

> [!IMPORTANT]
> **LLM Recording is off by default** (`settings.llm_record`). While off, the backend records zero prompt/response payloads. Flip the recording switch on the page before starting the run you want to trace.

### Filter, inspect, and clean up transcripts

1. Toggle **LLM Recording** on to begin capturing turns across planner, worker, and chat agents.
2. Narrow records by **Task**, **Session**, or **Model** to isolate a specific reasoning loop.
3. Click a record (`?record=` tracks the selection) to inspect the formatted JSON request, model response, tool calls, latency, and token usage; use the copy buttons on each pane to export snippets.
4. When finished debugging, toggle recording off and use the task-level delete action to purge stored LLM transcripts for a specific task.

> [!WARNING]
> Recorded LLM exchanges can contain sensitive target data, session tokens, and tool outputs. Disable recording when you do not actively need prompt-level forensics, and purge task transcripts before sharing backups.

## Correlate evidence across views

For a complete audit trail of an engagement, pair these two views with:

- [Traffic, HAR, identity diff and proxies](/help?topic=traffic-proxy) for the raw HTTP packets produced by a command.
- [Logs, telemetry and system settings](/help?topic=logs-settings) for process-level runtime logs and context compaction telemetry (`ARTEX_CONTEXT_TELEMETRY`).

```text
# Typical triage workflow
Tool Execution (failed command) -> Traffic (HTTP 403/500) -> LLM Recording (prompt & tool-call args)
```
