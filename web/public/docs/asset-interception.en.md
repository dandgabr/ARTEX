# Asset interception

Asset interception maintains a **global blocklist** of domains, IP addresses, URLs, and CIDR networks that ARTEX must never touch, regardless of any task's scope configuration.

![Asset interception console](/docs/images/{{locale}}/intercept-assets.webp)

[Open Asset Interception](/system/intercept/assets "cta") [Open Interception Rules](/system/intercept "cta")

## How asset interception differs from task scope

- **Task scope** defines what an engagement is authorized to test for a single task.
- **Asset interception** is a global deny layer enforced across **all tasks** and cannot be bypassed by an agent or a permissive task scope.
- **Interception rules** govern *how* tools and commands execute (allow, block, or ask), whereas asset interception governs *where* operations are forbidden.

> [!IMPORTANT]
> ARTEX ships with **Built-in** fuzzy rules blocking government (`.gov`, `.gov.cn`) and educational (`.edu`, `.edu.cn`) domains. Keep them enabled unless you hold explicit written authorization for those environments.

## Supported match types

| Group | Match type | Example pattern | Behavior |
| --- | --- | --- | --- |
| Exact match | **Domain (exact)** | `prod.example.com` | Blocks only the exact hostname. |
| Exact match | **IP (exact)** | `203.0.113.10` | Blocks a single IPv4 or IPv6 address. |
| Exact match | **URL (exact)** | `https://example.com/billing` | Blocks that exact URL. |
| Exact match | **Domain (suffix)** | `payments.example.com` | Blocks the domain and all of its subdomains. |
| Fuzzy match | **Domain (fuzzy)** | `.gov.cn` | Blocks any domain containing the substring. |
| Fuzzy match | **IP (fuzzy)** | `203.0.113.` | Blocks any IP matching the substring. |
| Fuzzy match | **URL (fuzzy)** | `/admin` | Blocks any URL containing the path or substring. |
| CIDR | **CIDR network** | `10.0.0.0/8` | Blocks every IP inside the CIDR range. |

## Create an asset interception rule

1. Open **System → Asset Interception** and click **Create rule**.
2. Select the **Match type** (exact, suffix, fuzzy, or CIDR).
3. Enter the **Match content** (for CIDR rules, use standard prefix notation such as `192.168.0.0/16`).
4. Add a **Note** explaining why the asset is protected (for example, `Production payment gateway — out of bounds`).
5. Ensure the rule is **Enabled** and save.

Example entries for protecting internal management ranges and production endpoints:

```text
CIDR network:    10.20.0.0/16
Domain (suffix): prod.corp.example
URL (fuzzy):     /internal/billing
```

## Manage existing rules

- **Toggle**: use the row switch to temporarily disable or re-enable a rule without deleting it.
- **Edit**: click the pencil icon to adjust the pattern, match type, or note.
- **Delete**: click the trash icon to permanently remove a rule.

> [!TIP]
> Prefer **Domain (suffix)** and **CIDR network** over broad fuzzy rules when protecting production environments so you do not accidentally block unrelated staging targets.

## Next steps

- Combine asset blocks with command policies in [Interception rules](/help?topic=interception-rules).
- Review discovered hosts and inventory in [Assets and sync](/help?topic=assets).
- Configure per-engagement boundaries in [Tasks](/help?topic=tasks).
