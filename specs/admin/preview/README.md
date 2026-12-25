# Preview scenarios (ContactSPACE Admin)

Plans and tests for **Preview** dial-mode Campaign Administration inside the ContactSPACE / Outreach Admin embed.

| Plan | Focus | Tests |
| --- | --- | --- |
| [campaign-administration.md](./campaign-administration.md) | Create / configure Preview campaign (CS Admin): dial mode, Infinity queue, timezone, Setup phone, CLI map, List Manager upload. **No in-scenario trash.** File `afterAll` (all scenarios passed): (1) Trash Dataset for automation-named lists (e.g. `` `${campaignName} LIST` ``) while prefix campaigns still exist, (2) unmap `#callerid` → Save → prefix-trash disposable `PW*` rows (legacy + current prefixes) — **do not** delete Setup phone here | `tests/admin/preview/` (after Generator) |
| [vj1preview-canonical-configuration.md](./vj1preview-canonical-configuration.md) | **Canonical automation-owned validation (subtenant 1):** leftover-trash (setup, unmap first) + recreate of `previewAssumptions().canonicalCampaignName` (`AXP_PREVIEW_CAMPAIGN_NAME`, or empty → `PW Auto Canon <run stamp>` via `automationRunStamp()` / optional `AXP_RUN_STAMP`), Preview + 24h opening hours, `AXP_PREVIEW_QUEUE1`, phone, dataset upload + Active for `previewAssumptions().datasetUploadName` (empty → `PW Auto Data <same stamp>`). **Suite `afterAll` only if 1.1 and 1.2 both passed:** (1) Trash Dataset = resolved dataset name while campaign exists, (2) unmap → Save → trash canonical (+ multi-prefix safety sweep), (3) delete env Setup phone last with ghost-`inuse` recreate→unmap→trash→retry. Skip cleanup if any test failed. Filename kept for path stability; title/defaults are not a shared lab label | `tests/admin/preview/` (after Generator) |
| [dialer-recall-rules.md](./dialer-recall-rules.md) | Thin delta: **Preview - Using Dialer Recall Rules** (catalog **G1.6** / backlog B.16) | after Generator |

**Sibling dial-mode plans (not under this folder):**
- [../timed-preview/campaign-administration.md](../timed-preview/campaign-administration.md) — Timed Preview + Timed Preview Recall Rules (**G1.7**, **G1.8**)
- [../predictive/campaign-administration.md](../predictive/campaign-administration.md) — Predictive + AMD (**G1.9**, **G1.10**)

**Agent call proof (Start/Play + offer/handle) — not under Admin:**
- [`specs/agent/preview/`](../../agent/preview/) — Agent desktop Preview E2E; **that suite owns Start/Play and Pause** on disposable `PW*` campaigns. See [offer-and-handle.md](../../agent/preview/offer-and-handle.md) (**E2E-PV-01**) and [agent-desktop-ready.md](../../agent/preview/agent-desktop-ready.md).

**Guide:** [ContactSpace and Infinity Services Configuration Guide](https://avaya.atlassian.net/wiki/spaces/cpto/pages/736461180/ContactSpace+and+Infinity+Services+Configuration+Guide) — ContactSPACE steps **3.1 Campaign Creation** and **3.2 Avaya Infinity Integration** (and later data/launch as scoped).

**Assumptions (from env / helpers, not hardcoded):** `AXP_PREVIEW_USER1/2`, `AXP_PREVIEW_QUEUE1/2` (lab queue labels — unchanged), disposable prefix `AXP_PREVIEW_CAMPAIGN_PREFIX` (default `PW Auto`), optional `AXP_RUN_STAMP`, canonical `AXP_PREVIEW_CAMPAIGN_NAME` / `AXP_PREVIEW_DATASET_UPLOAD_NAME` (empty → stamped `PW Auto Canon…` / `PW Auto Data…` via `previewAssumptions()`) — see `.env.example` and `tests/helpers/axp-testdata.ts`.

**Subtenant:** Preview Admin E2E runs on **subtenant 1 first**. `AXP_USERNAME` must be that party so `#InfinityQueueId` lists `AXP_PREVIEW_QUEUE1`. Subtenant 2 is a later suite.

**Preconditions outside this folder:** Infinity queue + agent Preview flags (guide Steps 1–2) are assumed already configured for the lab.

**Cleanup contract (both plans — Generator must implement):** Deletions run only in file-level `afterAll` after **all** tests in that plan passed (`afterEach` `suiteFailed` flag; skip entire cleanup on fail/interrupt). Never Start/Play.

1. **Before every automation campaign trash:** unmap General `#callerid` to `- None -` → **Save**, then trash. Skipping unmap leaves a ContactSPACE `trashcli` **ghost `inuse`** on the campaign name after the list row is gone.
2. **Order when cleanup runs:** (1) **Trash Dataset** for automation-named rows **while the campaign still exists**, (2) unmap → Save → trash campaign(s), (3) **Setup phone delete** (current `AXP_PREVIEW_PHONE_NUMBER` only) is last and **owned by the canonical plan**.
3. **Prefix sweep:** cover **legacy + current** automation prefixes (`PW PREVIEW` / sanitized `PW-Preview`, `PW Auto`, Predictive, Timed Preview) — not only today’s env prefix — **or** call a shared helper that does (same set as on-demand lab cleanup). Never trash non-`PW*` / shared lab campaigns.
4. **Ghost `inuse` on phone delete / trashcli:** only act on `PW*` names; if the named campaign is missing from the list → **recreate exact name** → unmap → Save → trash → retry phone delete. Canonical owns this recovery when deleting the env phone.
5. Canonical 1.1 may leftover-trash the exact resolved canonical name at **start** (setup) — still unmap first. CLI Rotation is out of scope.

**On-demand engineer cleanup:** `tests/admin/lab-cleanup-automation-leftovers.spec.ts` (optional Setup phone delete only when `AXP_LAB_CLEANUP_DELETE_PHONE=1`).
