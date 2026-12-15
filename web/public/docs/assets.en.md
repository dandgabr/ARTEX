# Assets and sync

Use **Functions → Assets** to browse, filter, and organize the attack surface discovered during engagements, and **Functions → Asset Sync** to import external inventories such as ScopeSentry.

![Assets inventory table with company and asset-type tabs](/docs/images/{{locale}}/assets.webp)

## Navigate the asset inventory

Open [Assets](/function/assets "cta") and use the sidebar company switcher to narrow every tab to a single project or company.

The view is organized into seven tabs (tracked in the `?tab=` URL parameter):

| Tab | What it stores |
| --- | --- |
| **Companies** | Top-level organizations and their reusable asset scope definitions. |
| **Root domains** | Apex domains linked to a company or task. |
| **IP** | Individual hosts and CIDR ranges. |
| **Subdomains** | Discovered FQDNs and DNS records. |
| **Apps** | Mobile or web application identifiers (bundle IDs, categories, filings). |
| **Services** | Exposed host/port/protocol combinations and detected banners. |
| **Endpoints** | Concrete HTTP methods, paths, and status codes observed during testing. |

## Search with the asset DSL

Use the search bar above the table to filter assets by structured fields instead of scrolling through pages:

```text
host:api.example.com status:200
```

Combine filters with pagination controls (`25`–`200` rows per page) and click **Refresh** to pick up new assets discovered by running workers.

> [!TIP]
> Define a company's **Asset scope** once under the **Companies** tab so you can attach or append that scope when creating new engagements in [Tasks](/help?topic=tasks).

## Protect sensitive hosts

Inventory entries are informational; they do not automatically authorize egress. To guarantee that production hosts or CIDR ranges are never probed even if discovered by a worker, add deny rules in [Asset Interception](/help?topic=asset-interception).

## Synchronize external inventories

Open [Asset Sync](/function/sync "cta") to pull assets from external reconnaissance platforms into ARTEX.

![Asset Sync workbench configured for ScopeSentry](/docs/images/{{locale}}/sync.webp)

### Configure ScopeSentry

1. Under the **ScopeSentry** tab, click to create the data source if it does not exist yet.
2. Enter the ScopeSentry base **URL** and **API Key** (`X-API-Key`), then save and enable the source.
3. Wait for the status card to report the source as reachable.

### Run a selective sync

1. Pick the sync dimension (**By project** or **By task**) and select the entries you want to import.
2. Choose which asset types to pull: **Subdomain**, **Service**, or **App**.
3. Trigger the sync; imported records appear immediately under **Functions → Assets** and can be referenced by new tasks.

> [!NOTE]
> Imported assets are stored in the inventory without granting worker egress automatically. You still approve the exact target scope on each task in [Tasks](/help?topic=tasks).
