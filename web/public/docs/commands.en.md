# Tool execution console

Run approved tools by hand with the same sandbox guardrails the agents use — useful to verify a hypothesis without spending an agent turn.

## Running a tool

1. Pick the tool and fill its arguments (the form follows the tool's declared schema).
2. Execute; the run goes through the same permission and audit path as an agent call.
3. Read the result inline — errors surface with the same message the agent would see.

## History

The table below records every execution: time, task, worker, tool, input and result. Use it to reproduce what an agent did, or to confirm a manual probe behaved the same way.

Custom tools appear here too once declared in System → Tools. See the LLM recording page for the full prompt/response side.
