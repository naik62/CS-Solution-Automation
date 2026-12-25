# Test data

Lab-specific values live in **env** (preferred) or gitignored `local.json`.

| File | Commit? | Purpose |
| --- | --- | --- |
| `example.json` | Yes | Schema / placeholders |
| `local.json` | No | Optional local overrides |
| `fixtures/*` | Yes | Non-secret templates (CSV, etc.) |

Preview Campaign Admin resolves agents/queues from:

- `AXP_PREVIEW_USER1` / `AXP_PREVIEW_USER2`
- `AXP_PREVIEW_QUEUE1` / `AXP_PREVIEW_QUEUE2`

Never put real lab emails, queue names, or hosts in `specs/*.md` or committed helpers as literals.

**Shared Preview upload fixture:** `fixtures/DS_WithoutTZ.csv` (headers `Name,PhoneNumber,Email`) — usable across labs; override path with `AXP_PREVIEW_DATASET_PATH` if needed.
