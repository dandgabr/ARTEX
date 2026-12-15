# Tours and field help

Three layers of in-app help, all localized to the interface language:

- **Guided page tours** — the discreet `?` in a page header runs a short driver.js walkthrough of that screen's main areas (task creation, LLM profiles, worker concurrency, findings, assets and more). Offered once at first login; replayable anytime from the Help Center or the page header.
- **Field help (`?` next to a label)** — a popover explaining what a field does, what is expected and what happens next. Fields without an entry render nothing (fail-open).
- **Documentation** — this Help Center, one topic per screen family, with screenshots.

## Keyboard shortcuts in the markdown editor

`Ctrl+B` bold, `Ctrl+I` italic, `Ctrl+K` link; `Ctrl+Shift+P` cycles Edit / Split / Preview.

## Why translations may lag

The English source is the truth; translations carry a hidden `en-sha` marker that flags drift when the English changes. Machine-aided translations are marked pending native review in the repository.
