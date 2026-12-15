# Welcome and first access

ARTEX is an autonomous, LLM-driven penetration-testing console that runs isolated worker sandboxes under strict scope and egress controls. This tutorial takes you through your first login and shows how the console is organized.

![ARTEX Dashboard overview](/docs/images/{{locale}}/dashboard.webp)

## 1. Retrieve the one-time setup token

On a fresh installation, ARTEX generates a one-time **Setup token** on startup.

1. Open the ARTEX URL in your browser (for a local install, `http://localhost:8787`).
2. Read the setup token from the server logs:

```bash
docker compose logs artex | grep "Setup token"
```

3. Enter your **username**, **password**, and the **Setup token** on the setup screen, then sign in.

> [!NOTE]
> The setup token is only required once to create the initial operator account. Subsequent logins use your username and password.

## 2. Learn the six console areas

The left sidebar groups ARTEX into six operational areas:

- **Overview** — [Dashboard](/dashboard) for live system posture and [Chat](/chat) for interactive agent steering.
- **Engagements** — [Tasks](/function/tasks), [Findings](/function/findings), [Assets](/function/assets), [Asset Sync](/function/sync), and [Workspace](/function/workspace).
- **Evidence** — [Traffic](/function/traffic), [Browser](/function/browser), [Tool Execution](/function/commands), and [LLM Recording](/function/llm-records).
- **AI & Tools** — [LLM](/system/llm), [Agent](/system/agents), [Skill](/system/skills), [Tools](/system/tools), and [MCP](/system/mcp).
- **Guardrails** — [Interception Rules](/system/intercept), [Asset Interception](/system/intercept/assets), and [Approval Records](/system/intercept/approvals).
- **Administration** — [Notifications](/system/notify), [Chat bot](/system/chat-bridge), [Logs](/system/logs), and [System Settings](/system/settings).

## 3. Understand the safety boundary

Every task executes inside an isolated worker container with no unrestricted internet access. Outbound requests pass through an audited egress proxy that only permits hosts in the task's approved scope. See [Sandbox and egress control](/help?topic=sandbox-egress) for how isolation and scope gates work.

> [!WARNING]
> Only run tasks against systems you are explicitly authorized to test. Keep every task scope limited to approved domains, hosts, and networks.

## Next steps

1. Connect a model provider in [Configure your first LLM](/help?topic=quick-setup-llm).
2. Launch and complete an engagement in [Run your first task](/help?topic=first-engagement).

[Open Dashboard](/dashboard "cta")
