# Asset sync

Import assets from an external inventory into the engagement over MCP, so the agents start from what is already known.

## Data source

- **MCP URL** — the external inventory endpoint ARTEX pulls from.
- **API key** — sent as `X-API-Key`. The field is write-only: leave it empty to keep the stored value.

Test the connection with the refresh button; the status card shows whether the source is reachable.

## What to sync

Pick which asset kinds and fields the sync imports (root domains, subdomains, IPs, services, endpoints). Only selected dimensions are imported; everything else stays untouched.

## Running a sync

1. Select the data to import.
2. Click **Sync selected**.
3. Check the imported count — synced assets join the engagement inventory and are treated like discovered assets afterwards: they can be re-tested, linked to findings and included in coverage.

Sync is manual and explicit on purpose: run it when the external inventory actually changed, so the agent exploration graph never mixes stale external state with live discovery.

> **Scope matters.** Synced assets inherit the engagement's scope rules: they are only reachable for agents within the approved scope, same as discovered ones.

<!-- en-sha: 2d100545 -->
