# Test Plan: ContactSPACE Data Management (Admin guide Ch.4)

> **Scope note:** This file remains the **detailed Ch.4 Data** plan (`D.*` scenarios). The full-guide Admin catalog (all TOC sections G1–G14, including compact Data forwards) is [`../administering-outbound-scenarios.md`](../administering-outbound-scenarios.md). Prefer that catalog for cross-menu prioritization; keep implementing Data leaves from these `D.*` IDs.
>
> **Guide catalog cross-links (do not duplicate D.* prose elsewhere):**
> | Guide catalog | This plan |
> | --- | --- |
> | **G5.1–G5.7** Pulling / collating raw data | **D.1.1–D.1.15** (search, Activate/Hide, export, templates, Mass Uploader) |
> | **G6.1–G6.3**, **G6.6** Filters + Scheduling | **D.3.*** / **D.4.*** (List Manager / Campaign Manager activate paths: G6.4 → `campaigns/campaign-manager-extras.md` 1.4; G6.5 → `data/list-manager-advanced.md` 1.5) |
> | **G7.1–G7.7** Internal DNC | **D.5.1–D.5.7** |
> | **G8.1–G8.2** Data Load History | **D.6.1–D.6.2** (Audit Trail G8.3 → `setup/audit-trail-and-display.md`) |
> | **G9.2–G9.4** Callback Manager / missing / reassign | **D.2.1–D.2.6** (Outstanding Callbacks Campaigns path G9.1 → `campaigns/campaign-controls.md` 1.4) |
> | **G10.3** Import & Export Activate/Pause | **D.1.3–D.1.4** |
> | **G11.2** Hide dataset Import & Export | **D.1.5** |
> | **G13.1–G13.4** Schedule Email / templates | **D.1.10–D.1.12**, **D.1.16–D.1.18** (index also in `reporting/schedule-and-run.md`) |
>
> List Manager advanced (Existing Dataset, Bulk Hide, columns): [`list-manager-advanced.md`](./list-manager-advanced.md).

**Target surface:** Admin (ContactSPACE iframe)  
**URLs:** from env (`AXP_ADMIN_URL`)  
**Seed:** tests/seed.spec.ts  
**Date:** 2026-12-20  
**Source:** Administering Avaya Infinity Outbound — Chapter 4 Data Management (PDF extract: `specs/admin/_administering-outbound-extract.md`)  
**PDF scope:** Data menu only (Import & Export, Callback Manager, Filters, Scheduling, Internal DNC, Data Load History). This extract is **not** the full Outbound admin guide — do **not** invent Campaigns / Setup / Reporting / Compliance scenarios here.  
**Related:** `specs/admin/administering-outbound-scenarios.md` (G5–G9 / G10.3 / G13 Data rows), `specs/admin/contactspace-admin-backlog.md` (B.4, B.6, B.10, B.11, B.14), `specs/admin/contactspace-outreach-admin.md` (Data leaf chrome 4.1), `specs/admin/preview/*` (List Manager upload/Activate on campaign — distinct from Import & Export Controls)  
**Shell paths (live inventory):** Data leaves under `cs-data-*.html` → nested `admin_nomenu/` PHP frames (see backlog menu table)

## Overview

Derive Admin automation scenarios from Chapter 4 procedures for ContactSPACE **Data** navigation. Cover read-only chrome/search first, then low-risk mutating flows scoped to automation-named campaigns/datasets (`AXP_PREVIEW_*` / prefix) with suite `afterAll` cleanup only when all tests in the file passed. List Manager upload/Activate on Campaigns (Preview 2.4 / canonical) stays owned by preview plans; this plan owns the **Data › Import & Export** Activate/Deactivate/Hide path and the other Data leaves.

## Preconditions

- Local `.env` configured (see `.env.example`); never commit secrets
- Seed Admin test passes (`loginToAxp(page, 'admin')`)
- Outbound Campaigns embed reachable (Infinity → Outbound Campaigns → ContactSPACE iframe)
- **Subtenant 1** login only (`AXP_USERNAME` party matches Preview queues/campaigns)
- For mutating Import & Export / Filters / Scheduling / DNC: prefer an automation campaign from `previewAssumptions().canonicalCampaignName` / `AXP_PREVIEW_CAMPAIGN_PREFIX` (default `PW Auto`), and dataset display name from `previewAssumptions().datasetUploadName` (empty `AXP_PREVIEW_CAMPAIGN_NAME` / `AXP_PREVIEW_DATASET_UPLOAD_NAME` → stamped `PW Auto Canon…` / `PW Auto Data…`; or Mass Uploader / List Manager upload beforehand). Do not treat shared lab labels as defaults
- Suggested **new** env keys (names only — do not invent values in plans/tests):
  - `AXP_DNC_TEST_NUMBER` — disposable number for Internal DNC add/search/delete
  - `AXP_DATA_EXPORT_EMAIL` — recipient for Schedule Email (lab mailbox only)
  - `AXP_DATA_FILTER_PREFIX` — optional filter/schedule name prefix (default pattern `PW-DataFilter`)
  - `AXP_MASS_UPLOAD_PATH` — optional worksheet for Mass Uploader (else reuse `AXP_PREVIEW_DATASET_PATH` only if product confirms same schema)
- Do **not** Start (Play) any campaign
- Suite cleanup pattern: `afterEach` sets `suiteFailed` on fail/interrupt; `afterAll` mutates only if all passed; scope deletes/renames/hides to automation-named rows only

## Mapping: guide procedure → scenario

| Guide topic (Ch.4 extract) | Scenario ID(s) |
| --- | --- |
| Import & Export — search Available Datasets | D.1.1, D.1.2 |
| Activate / Deactivate / Hide dataset | D.1.3, D.1.4, D.1.5 |
| Rename dataset | D.1.6 |
| Trash Dataset (prefer Hide) | Deferred — see Explicitly defer |
| Check Agent Callbacks | D.1.7 |
| Data Export — Standard Report | D.1.8 |
| Data Export — All Attempts Report | D.1.9 |
| Export Data Template add / edit / delete | D.1.10, D.1.11, D.1.12 |
| Download all data | D.1.13 |
| Get Upload Template | D.1.14 |
| Mass Uploader | D.1.15 |
| Schedule Email (Standard / All Attempts) + delete schedule | D.1.16, D.1.17, D.1.18 |
| Recycle Assigned Records (report-header note; Controls if present) | D.1.19 |
| Callback Manager — reassign / change date | D.2.4, D.2.5 (P2 / deferred bulk) |
| Missing Callback search / export / bulk set | D.2.2, D.2.3, D.2.6 |
| Filters — add / clone / activate / rules / delete | D.3.2–D.3.8 |
| Scheduling — add / edit / delete | D.4.2–D.4.4 |
| Internal DNC — template / upload / add / search / export / display all / delete | D.5.1–D.5.7 |
| Data Load History — view / filter | D.6.1, D.6.2 |

---

## Scenarios grouped by menu

### Menu: Data › Import & Export

Shell: `cs-data-import-export.html` → nested `dataimportexportmanager.php`

### Scenario D.1.1 — Import & Export search Available Datasets

- **Priority:** P0
- **Tags:** @smoke @regression
- **Surface:** Admin
- **Preconditions:** Admin embed; Data › Import & Export opens
- **Steps:**
  1. Login Admin (`AXP_ADMIN_URL`) → Outbound Campaigns → ContactSPACE embed — expected: Outreach Admin shell authenticated
  2. Navigation pane → **Data › Import & Export** — expected: Search Criteria + Available Datasets chrome visible
  3. Search Criteria: select **All Campaigns** or campaign from `previewAssumptions().canonicalCampaignName` / prefix; optional Dataset Name from `previewAssumptions().datasetUploadName`; Status **All Status**; click **GO >** — expected: Available Datasets section updates (up to 200 recent records per guide)
- **Assertions:**
  - Search Criteria fields present (All Campaigns, Dataset Name, All Status, From/To Date, GO)
  - Available Datasets table/columns include Dataset Name, Campaign, Active, Date Loaded, Controls (or equivalent live labels)
  - No Keycloak re-challenge
- **Edge cases considered:**
  - Empty results when lab has no matching dataset — chrome still valid
  - Do not Activate/Hide unrelated rows
- **Mutating?** no
- **Cleanup:** none

### Scenario D.1.2 — Filter datasets by Active / Inactive / Hidden status

- **Priority:** P0
- **Tags:** @regression
- **Surface:** Admin
- **Preconditions:** D.1.1 chrome available; prefer automation campaign filter when known
- **Steps:**
  1. Open Data › Import & Export
  2. Set All Status = **Active** → GO — expected: listed rows show Active (or empty)
  3. Repeat for **Inactive** and **Hidden** — expected: status column matches filter; no error dialog
- **Assertions:**
  - Status filter options include All Status, Active, Inactive, Hidden
  - GO completes without error for each option
- **Edge cases considered:**
  - Lab with zero Hidden datasets — empty list OK
- **Mutating?** no
- **Cleanup:** none

### Scenario D.1.3 — Activate automation-named dataset via Import & Export Controls

- **Priority:** P0
- **Tags:** @regression @critical
- **Surface:** Admin
- **Preconditions:** Automation dataset exists for `previewAssumptions().canonicalCampaignName` (or prefix campaign) with Dataset Name = `previewAssumptions().datasetUploadName` (upload via Preview List Manager if needed). Coordinate ownership with preview suite — do not Activate non-automation datasets.
- **Steps:**
  1. Data › Import & Export → search campaign + Dataset Name from env → GO
  2. Locate matching Available Datasets row. If absent: ensure automation campaign (`createCampaign` on `canonicalCampaignName` when missing) + List Manager upload of `datasetUploadName`, then re-open Import & Export and search again — expected: automation-owned row present
  3. If not Active: Controls → **Activate** (posts `updatedatasetstatus.php`; UI updates `#status{id}`) — expected: Activate click actually fires; Active cell / `#status*` becomes **Active** (not left **Inactive**)
  4. If still Inactive after Activate: retry Activate once and/or re-search the same Dataset Name + re-read `#status*` / Active cell before failing — expected: status refresh shows Active
  5. If already Active: assert Active and skip click
- **Assertions:**
  - Target row Dataset Name matches env display name
  - Active column / `#status{id}` shows **Active** after Activate (or was already Active) — do not pass while cell remains Inactive
  - No mutation of other campaigns’ datasets
- **Edge cases considered:**
  - Dataset already Active — idempotent assert
  - Preview suite may Activate via List Manager; this scenario proves **Import & Export** Controls path (guide § Activate)
  - **Ensure-campaign seed:** when creating the missing canonical campaign, `createCampaign` must not wait with `locator.or(toast, row)` — Create flash and Name cell both contain the campaign name → Playwright **strict mode**. Use independent toast **or** row poll (same recovery as Preview Canonical 1.1 / `CampaignsPage.createCampaign`)
  - **Activate status lag:** Controls Activate can leave `#status*` as **Inactive** if the click did not post, the wrong row was targeted, or the grid did not refresh. Confirm Activate targeted the automation row, wait for status update / re-query after search, retry Activate once if still Inactive, then assert Active
  - Naming: use `previewAssumptions()` (`PW Auto Canon…` / `PW Auto Data…` when env empty) — not shared lab leftover names
- **Mutating?** yes (Activate only automation row)
- **Cleanup:** Prefer leave Active for shared Preview use, **or** Deactivate only if this suite owns the dataset and preview suites are not concurrent. Document suite ownership in Generator comments. Do **not** Trash Dataset here.

### Scenario D.1.4 — Deactivate automation-named dataset

- **Priority:** P1
- **Tags:** @regression
- **Surface:** Admin
- **Preconditions:** Automation dataset row present; suite owns temporary deactivate (or run after D.1.3 with restore)
- **Steps:**
  1. Search + find automation dataset
  2. Controls → **Deactivate** — expected: confirmation; Active = Inactive
  3. Re-**Activate** same row before end (restore) — expected: Active again
- **Assertions:**
  - Inactive then restored Active on the same env-named row only
- **Edge cases considered:**
  - Guide: inactive stops distributing records including Agent Callbacks — restore before suite exit
- **Mutating?** yes
- **Cleanup:** Ensure dataset left **Active** (or prior state) when suite passes; `afterAll` re-Activate if needed

### Scenario D.1.5 — Hide automation-named dataset (prefer over Trash)

- **Priority:** P1
- **Tags:** @regression
- **Surface:** Admin
- **Preconditions:** Disposable automation dataset preferred (e.g. prefix-named upload). Guide tip: hide instead of delete. **Do not** Hide `previewAssumptions().datasetUploadName` if Preview canonical suite shares it unless restore path is proven.
- **Steps:**
  1. Search + find disposable automation dataset only
  2. Controls → **Hide** — expected: confirmation; Active = Hidden
  3. Filter All Status = Hidden → GO — expected: row visible
  4. If UI allows unhide/Activate from Hidden: restore to Active; else leave Hidden only on disposable name owned by this suite
- **Assertions:**
  - Hidden status on target row only
- **Edge cases considered:**
  - No unhide control — disposable dataset only; document restore via Activate if available
- **Mutating?** yes
- **Cleanup:** Restore to Active when possible; never Hide shared lab datasets not owned by automation prefix

### Scenario D.1.6 — Rename automation dataset then restore name

- **Priority:** P1
- **Tags:** @regression
- **Surface:** Admin
- **Preconditions:** Disposable dataset name (prefer prefix pattern), not the canonical `previewAssumptions().datasetUploadName` unless rename-back is guaranteed in same test
- **Steps:**
  1. Search + find target dataset
  2. Controls → **Rename Dataset** — type new automation-prefixed name → Save — expected: dialog closes; list shows new name
  3. Rename back to original env/display name → Save — expected: original name restored
- **Assertions:**
  - Name changes persist in Available Datasets; restore succeeds
- **Edge cases considered:**
  - Fail mid-rename → `afterAll` rename-back if suite owned name tracked
- **Mutating?** yes
- **Cleanup:** Restore original Dataset Name; suite `afterAll` if all passed

### Scenario D.1.7 — Check Agent Callbacks tally

- **Priority:** P1
- **Tags:** @regression
- **Surface:** Admin
- **Preconditions:** Automation dataset row visible (callbacks may be zero)
- **Steps:**
  1. Search + find dataset
  2. Controls → **Check Agent Callbacks** — expected: UI shows tally of remaining callbacks (zero OK)
- **Assertions:**
  - Tally UI/dialog/message appears without error
- **Edge cases considered:**
  - Zero callbacks — still a valid outcome
- **Mutating?** no
- **Cleanup:** none

### Scenario D.1.8 — Data Export Standard Report download

- **Priority:** P0
- **Tags:** @regression
- **Surface:** Admin
- **Preconditions:** Automation dataset row available (outcomes optional; empty CSV OK)
- **Steps:**
  1. Search + find dataset → Controls → **Data Export**
  2. Export Data page → Report Type **Standard Report**
  3. Optional: Between Dates From/To (lab-safe window); Export Type **Selected Dataset**
  4. Click **Export** — expected: download of `Data Export <From Date - To Date>.csv` (guide example pattern)
- **Assertions:**
  - Download event / suggested filename matches `/Data Export .+\.csv/i` (v1: trigger + name pattern; do not require full CSV parse)
  - Page remains authenticated
- **Edge cases considered:**
  - Empty/no-outcome dataset may still download header-only file
  - Avoid **All Campaign Datasets** in v1 (can be extensive)
- **Mutating?** no
- **Cleanup:** none (discard downloaded file in test temp)

### Scenario D.1.9 — Data Export All Attempts Report download

- **Priority:** P1
- **Tags:** @regression
- **Surface:** Admin
- **Preconditions:** Same as D.1.8
- **Steps:**
  1. Data Export → Report Type **All Attempts Report**
  2. Set Between Dates From/To
  3. **Export** — expected: `All Attempts Report <From Date - To Date>.csv`
- **Assertions:**
  - Download filename matches `/All Attempts Report .+\.csv/i`
- **Edge cases considered:**
  - Empty date range handling — use today/yesterday window from test clock
- **Mutating?** no
- **Cleanup:** none

### Scenario D.1.10 — Create Export Data Template (automation-prefixed name)

- **Priority:** P1
- **Tags:** @regression
- **Surface:** Admin
- **Preconditions:** Automation dataset for Controls entry; template name from `AXP_DATA_FILTER_PREFIX` or `PW-ExportTpl-*` unique suffix
- **Steps:**
  1. Controls → **Export Data Template** → **Add+**
  2. Template Name = automation-prefixed unique name
  3. Move one or more Available Columns → Enabled Columns → **Save** — expected: template listed on Export Data Template page
- **Assertions:**
  - New template row visible by name
- **Edge cases considered:**
  - Duplicate name — use unique suffix
- **Mutating?** yes
- **Cleanup:** Delete same template (D.1.12) in-scenario or `afterAll` if all passed

### Scenario D.1.11 — Edit Export Data Template

- **Priority:** P1
- **Tags:** @regression
- **Surface:** Admin
- **Preconditions:** Template from D.1.10 exists
- **Steps:**
  1. Export Data Template → Controls edit next to automation template
  2. Change Enabled Columns (add/remove one) → Save — expected: changes persist on reopen
- **Assertions:**
  - Edited columns reflected in Add/Edit Template dialog
- **Edge cases considered:**
  - Edit only automation-prefixed templates
- **Mutating?** yes
- **Cleanup:** Delete in D.1.12 / afterAll

### Scenario D.1.12 — Delete Export Data Template

- **Priority:** P1
- **Tags:** @regression
- **Surface:** Admin
- **Preconditions:** Automation-prefixed template exists
- **Steps:**
  1. Controls delete on automation template — expected: “Are you sure you want to remove this template?”
  2. Confirm **YES** — expected: template removed from list
- **Assertions:**
  - Template name absent after delete
- **Edge cases considered:**
  - Never delete non-prefixed / shared templates
- **Mutating?** yes
- **Cleanup:** none beyond the delete itself (or afterAll no-op if already gone)

### Scenario D.1.13 — Download all data (Dataset Only)

- **Priority:** P1
- **Tags:** @regression
- **Surface:** Admin
- **Preconditions:** Automation dataset row
- **Steps:**
  1. Controls → **Download all data**
  2. Dialog → **Dataset Only** (prefer over All Campaign Data) — expected: download `Data Download - Initiative.csv` (guide)
- **Assertions:**
  - Download trigger; filename matches `/Data Download.*\.csv/i`
- **Edge cases considered:**
  - Avoid All Campaign Data on shared labs (large)
- **Mutating?** no
- **Cleanup:** none

### Scenario D.1.14 — Get Upload Template download

- **Priority:** P0
- **Tags:** @smoke @regression
- **Surface:** Admin
- **Preconditions:** Any searchable automation or lab dataset row for Controls entry
- **Steps:**
  1. Controls → **Get Upload Template** — expected: download `Import_Template_Initiative.csv`
- **Assertions:**
  - Download filename matches `/Import_Template.*\.csv/i`
- **Edge cases considered:**
  - Template is empty worksheet for fill — do not upload PII in this scenario
- **Mutating?** no
- **Cleanup:** none

### Scenario D.1.15 — Mass Uploader with automation fixture

- **Priority:** P1
- **Tags:** @regression
- **Surface:** Admin
- **Preconditions:** Worksheet from `AXP_MASS_UPLOAD_PATH` or confirmed-safe reuse of `AXP_PREVIEW_DATASET_PATH`; target automation campaign/dataset only. **No production-like PII.**
- **Steps:**
  1. Controls → **Mass Uploader**
  2. Upload Data dialog → Choose File → select fixture → **Upload** — expected: success message (guide: “Mass uploading was successful.”)
- **Assertions:**
  - Success message visible
  - Optional: Data Load History later shows manual load (D.6.2)
- **Edge cases considered:**
  - Wrong schema → assert error message without retry loops that spam uploads
  - Coordinate dataset naming with Preview cleanup ownership
- **Mutating?** yes
- **Cleanup:** Prefer Hide or Trash Dataset **only** for datasets created/owned by this upload naming; suite `afterAll` if all passed. Do not Start campaign.

### Scenario D.1.16 — Schedule Email for Standard Report

- **Priority:** P2
- **Tags:** @regression
- **Surface:** Admin
- **Preconditions:** `AXP_DATA_EXPORT_EMAIL` set (lab mailbox); automation dataset
- **Steps:**
  1. Controls → **Schedule Email**
  2. Report Type **Standard Report**; Duration **Yesterday** (or Last Week); Export Type **Selected Dataset**; Email = env → **Submit** — expected: entry in Schedule List
- **Assertions:**
  - Schedule List shows new entry for automation scope
- **Edge cases considered:**
  - Missing env email → skip test
  - Guide timezone comes from Setup › Campaign Time Zone — do not mutate Setup here
- **Mutating?** yes (schedule entry)
- **Cleanup:** Delete schedule entry (D.1.18) in-scenario or afterAll

### Scenario D.1.17 — Schedule Email for All Attempts Report

- **Priority:** P2
- **Tags:** @regression
- **Surface:** Admin
- **Preconditions:** Same as D.1.16
- **Steps:**
  1. Schedule Email → **All Attempts Report** → Duration → Email from env → Submit — expected: Schedule List entry
- **Assertions:**
  - Entry present
- **Edge cases considered:**
  - Multiple schedules — delete only automation-created rows
- **Mutating?** yes
- **Cleanup:** Delete via D.1.18

### Scenario D.1.18 — Delete scheduled data export report

- **Priority:** P2
- **Tags:** @regression
- **Surface:** Admin
- **Preconditions:** Schedule List entry created by D.1.16/D.1.17
- **Steps:**
  1. Schedule Email → Schedule List → delete control on automation entry → confirm OK — expected: entry removed
- **Assertions:**
  - Entry absent after confirm
- **Edge cases considered:**
  - Do not delete unrelated schedules
- **Mutating?** yes
- **Cleanup:** none beyond delete

### Scenario D.1.19 — Recycle Assigned Records (Controls / guide note)

- **Priority:** P2
- **Tags:** @regression
- **Surface:** Admin
- **Preconditions:** Guide mentions Recycle Assigned Records in report-header notes (Assigned=1 / out-of-hours) without a full Ch.4 Procedure. Live Controls on Import & Export or List Manager may expose Recycle — confirm label before generating.
- **Steps:**
  1. Open Import & Export → locate automation dataset Controls menu
  2. If **Recycle** / **Recycle Assigned Records** present: invoke **only** on automation-owned dataset; accept confirm if shown — expected: success/confirm without error
  3. If control absent: soft-assert documentation only (skip mutate)
- **Assertions:**
  - Control presence documented; if clicked, no error and scope limited to automation dataset
- **Edge cases considered:**
  - High risk of releasing agent-held records on shared campaigns — default skip unless disposable campaign
- **Mutating?** yes (when control present)
- **Cleanup:** none required beyond avoiding shared campaigns; prefer Explicitly defer on shared lab

---

### Menu: Data › Callback Manager

Shell: `cs-data-callback-manager.html` → `datacallbackmanager.php`

### Scenario D.2.1 — Callback Manager page chrome

- **Priority:** P0
- **Tags:** @smoke @regression
- **Surface:** Admin
- **Preconditions:** Data › Callback Manager opens
- **Steps:**
  1. Navigate Data › Callback Manager — expected: Callback Manager + Missing Callback Finder sections
  2. Assert Select User, Select Campaign, Assign to User, Change Callback Dates controls visible (do not submit)
- **Assertions:**
  - Primary controls from guide field descriptions visible
  - No Keycloak re-challenge
- **Edge cases considered:**
  - Empty user/campaign lists — still chrome-valid
- **Mutating?** no
- **Cleanup:** none

### Scenario D.2.2 — Search missing callback records

- **Priority:** P0
- **Tags:** @regression
- **Surface:** Admin
- **Preconditions:** Optional `AXP_PREVIEW_USER1` / `previewAssumptions().canonicalCampaignName` for filters; empty results OK
- **Steps:**
  1. Select User from env Preview user when required
  2. Select Campaign = All or env campaign
  3. Select Outcome (any available / All if present)
  4. **Search Callback** — expected: Missing Callbacks section updates (rows or empty)
- **Assertions:**
  - Search completes without error
  - Missing Callback table chrome (Id, OutcomeUpdateDateTime, AgentName, OutcomeName, OutcomeId) when columns present
- **Edge cases considered:**
  - Quiet lab — empty Missing Callbacks OK
- **Mutating?** no
- **Cleanup:** none

### Scenario D.2.3 — Export missing callback records to Excel

- **Priority:** P1
- **Tags:** @regression
- **Surface:** Admin
- **Preconditions:** Run Search Callback first (D.2.2)
- **Steps:**
  1. Missing Callbacks → **Export to Excel** — expected: worksheet download triggered
- **Assertions:**
  - Download event fired (v1: trigger only; no full sheet parse)
- **Edge cases considered:**
  - Empty results may still download empty sheet or disable button — assert no crash
- **Mutating?** no
- **Cleanup:** none

### Scenario D.2.4 — Reassign callbacks to another agent (disposable only)

- **Priority:** P2
- **Tags:** @regression
- **Surface:** Admin
- **Preconditions:** Disposable callback data owned by automation; Select User / Assign to User from `AXP_PREVIEW_USER1` / `AXP_PREVIEW_USER2`. **Do not** run on shared production-like callback queues.
- **Steps:**
  1. Select User / Campaign / Assign to User from env
  2. **Assign to User** → confirm “Are you sure you would like to re-assign these callbacks?” → OK
- **Assertions:**
  - Confirmation path completes; no error
- **Edge cases considered:**
  - Zero callbacks — confirm may still appear or no-op — document live behavior
- **Mutating?** yes
- **Cleanup:** Prefer reassign back to original user when possible; else leave documented and defer on shared labs

### Scenario D.2.5 — Change callback dates

- **Priority:** P2
- **Tags:** @regression
- **Surface:** Admin
- **Preconditions:** Same disposable constraints as D.2.4. Guide: setting date to current day immediately directs records to agent — avoid current-day on shared lab.
- **Steps:**
  1. Select User / Campaign
  2. Change Callback Dates → pick a **future** lab-safe date → **Change Callback Dates** → confirm OK
- **Assertions:**
  - Confirmation completes without error
- **Edge cases considered:**
  - Current-day date deferred (immediate agent routing)
- **Mutating?** yes
- **Cleanup:** Optional reset date if UI allows; else disposable-only

### Scenario D.2.6 — Bulk Set Callbacks on missing records

- **Priority:** P2
- **Tags:** @regression
- **Surface:** Admin
- **Preconditions:** Missing Callbacks rows exist for disposable campaign; Explicitly defer on shared lab without disposable data
- **Steps:**
  1. Search missing callbacks
  2. Select a record ID → **Bulk Set Callbacks**
  3. Set Date/Time + Assign to User (env) → **Confirm**
- **Assertions:**
  - Bulk Set dialog completes; selected row handled
- **Edge cases considered:**
  - High blast radius — default **defer** unless disposable data proven
- **Mutating?** yes
- **Cleanup:** Document; prefer defer

---

### Menu: Data › Filters

Shell: `cs-data-filters.html` → `datatargetfilters.php`

### Scenario D.3.1 — Filters page chrome

- **Priority:** P0
- **Tags:** @smoke @regression
- **Surface:** Admin
- **Preconditions:** Data › Filters opens (list may be empty)
- **Steps:**
  1. Open Data › Filters — expected: Data Filters page + **Add+**
  2. Assert column chrome: Filter ID, Campaign Name, Filter Name, Active, Controls (when rows exist)
- **Assertions:**
  - Add+ visible; page loads without error
- **Edge cases considered:**
  - Empty lab list (noted in backlog) — chrome still valid
- **Mutating?** no
- **Cleanup:** none

### Scenario D.3.2 — Add disposable data filter

- **Priority:** P0
- **Tags:** @regression @critical
- **Surface:** Admin
- **Preconditions:** Automation campaign from `previewAssumptions().canonicalCampaignName` or `AXP_PREVIEW_CAMPAIGN_PREFIX`; filter name = `AXP_DATA_FILTER_PREFIX` + unique suffix (or default `PW-DataFilter-*`)
- **Steps:**
  1. **Add+** → New Filter Name (automation prefix) → Campaign = env campaign → **Add +** — expected: filter row on Data Filters page
- **Assertions:**
  - Row visible with Filter Name + Campaign Name from env
- **Edge cases considered:**
  - Duplicate names — unique suffix
- **Mutating?** yes
- **Cleanup:** Delete filter (D.3.8) in-scenario or afterAll if all passed

### Scenario D.3.3 — Add filter rule and Test Filter

- **Priority:** P1
- **Tags:** @regression
- **Surface:** Admin
- **Preconditions:** Disposable filter from D.3.2
- **Steps:**
  1. Controls → Edit Filter Rules
  2. Select segment field (prefer **ATTEMPTS** or **DATASET** for low coupling), operator **Equal To**, value safe (e.g. attempts `0` or ALL INITIATIVE)
  3. **Add +** — expected: rule appears in lower pane
  4. **Test Filter** — expected: Test Target Filters window with results
- **Assertions:**
  - Rule listed; Test Filter window opens (empty match count OK)
- **Edge cases considered:**
  - Field Manager–dependent fields (Name/PhoneNumber/…) may vary by lab — prefer OUTCOME/ATTEMPTS/DATASET
- **Mutating?** yes
- **Cleanup:** Delete rule (D.3.7) and/or filter (D.3.8)

### Scenario D.3.4 — Edit filter rule

- **Priority:** P1
- **Tags:** @regression
- **Surface:** Admin
- **Preconditions:** Rule exists on disposable filter
- **Steps:**
  1. Edit Filter Rules → Controls edit on rule → change value/operator → **Save**
  2. Optional **Test Filter**
- **Assertions:**
  - Saved parameters persist on reopen
- **Edge cases considered:**
  - AND/OR fourth-list operators when adding second rule — optional follow-on
- **Mutating?** yes
- **Cleanup:** with filter delete

### Scenario D.3.5 — Clone (copy) filter

- **Priority:** P1
- **Tags:** @regression
- **Surface:** Admin
- **Preconditions:** Disposable source filter exists
- **Steps:**
  1. Controls → Clone → New Filter Name (automation prefix) → Campaign from env → **Copy** — expected: new filter row
- **Assertions:**
  - Cloned filter listed with new name
- **Edge cases considered:**
  - Cleanup must delete clone **and** source
- **Mutating?** yes
- **Cleanup:** Delete both clone and source afterAll if all passed

### Scenario D.3.6 — Activate or deactivate filter

- **Priority:** P1
- **Tags:** @regression
- **Surface:** Admin
- **Preconditions:** Disposable filter row
- **Steps:**
  1. Active column → select checkbox to activate — expected: Active checked
  2. Clear checkbox to deactivate — expected: inactive
- **Assertions:**
  - Checkbox state toggles on disposable filter only
- **Edge cases considered:**
  - Guide: apply one filter to a campaign at a time when scheduling — leave inactive if scheduling tests follow
- **Mutating?** yes
- **Cleanup:** Leave inactive or delete filter

### Scenario D.3.7 — Delete filter rule

- **Priority:** P1
- **Tags:** @regression
- **Surface:** Admin
- **Preconditions:** Rule on disposable filter
- **Steps:**
  1. Edit Filter Rules → delete control on rule → confirm OK — expected: rule removed
- **Assertions:**
  - Rule absent from lower pane
- **Edge cases considered:**
  - Confirm wording may match filter trash message — assert dialog then OK
- **Mutating?** yes
- **Cleanup:** none beyond rule delete

### Scenario D.3.8 — Delete disposable filter

- **Priority:** P1
- **Tags:** @regression
- **Surface:** Admin
- **Preconditions:** Automation-prefixed filter exists
- **Steps:**
  1. Controls → delete → confirm “Are you sure you would like to send this Campaign Filter to the trash?” → OK — expected: filter row gone
- **Assertions:**
  - Filter Name absent from Data Filters list
- **Edge cases considered:**
  - Never trash non-prefixed filters
- **Mutating?** yes
- **Cleanup:** afterAll deletes any leftover prefix filters if all passed

---

### Menu: Data › Scheduling

Shell: `cs-data-scheduling.html` → `datatargetfilterstime.php`

### Scenario D.4.1 — Scheduling page chrome

- **Priority:** P0
- **Tags:** @smoke @regression
- **Surface:** Admin
- **Preconditions:** Data › Scheduling opens
- **Steps:**
  1. Open Scheduling — expected: page + **Add+**; columns for filter schedule fields when rows exist
- **Assertions:**
  - Add+ visible; no error
- **Edge cases considered:**
  - Empty list (backlog noted empty lab) OK
- **Mutating?** no
- **Cleanup:** none

### Scenario D.4.2 — Add filter schedule for disposable filter

- **Priority:** P0
- **Tags:** @regression @critical
- **Surface:** Admin
- **Preconditions:** Disposable filter from D.3.2 tied to automation campaign; Time Filter Name from automation prefix; non-overlapping window (guide: do not overlap schedules)
- **Steps:**
  1. **Add+** → Time Filter Name (prefix) → Campaign → Filters = disposable filter → Start/End Time (safe lab window, e.g. far-future or off-hours) → **Save** — expected: row on Scheduling page
- **Assertions:**
  - Row shows Time Filter Name, Campaign, Filter Name, Start/End times
- **Edge cases considered:**
  - Overlap with existing schedules — choose unique times; prefer disposable-only campaigns
- **Mutating?** yes
- **Cleanup:** Delete schedule (D.4.4) then filter; afterAll if all passed

### Scenario D.4.3 — Edit filter schedule

- **Priority:** P1
- **Tags:** @regression
- **Surface:** Admin
- **Preconditions:** Disposable schedule from D.4.2
- **Steps:**
  1. Controls → edit → change End Time (or name if editable) → **Save** — expected: values persist
- **Assertions:**
  - Edited parameters visible on Scheduling list/reopen
- **Edge cases considered:**
  - Keep non-overlapping with other lab schedules
- **Mutating?** yes
- **Cleanup:** Delete in D.4.4

### Scenario D.4.4 — Delete filter schedule

- **Priority:** P1
- **Tags:** @regression
- **Surface:** Admin
- **Preconditions:** Automation-prefixed schedule exists
- **Steps:**
  1. Controls → delete → confirm “Are you sure you would like to send this Campaign Time Filter to the trash?” → OK — expected: row removed
- **Assertions:**
  - Time Filter Name absent
- **Edge cases considered:**
  - Delete schedule before deleting underlying filter when both exist
- **Mutating?** yes
- **Cleanup:** afterAll removes leftover prefix schedules if all passed

---

### Menu: Data › Internal DNC

Shell: `cs-data-dnc.html` → `internaldncregister.php`

### Scenario D.5.1 — Download DNC template

- **Priority:** P0
- **Tags:** @smoke @regression @critical
- **Surface:** Admin
- **Preconditions:** Data › Internal DNC opens; `AXP_DNC_TEST_NUMBER` not required
- **Steps:**
  1. Open Internal DNC
  2. **Download DNC Template** — expected: `.csv` download
- **Assertions:**
  - Download trigger; filename is `.csv` (exact name may vary — assert extension / DNC-related pattern when stable)
- **Edge cases considered:**
  - Do not upload filled template with real customer numbers
- **Mutating?** no
- **Cleanup:** none

### Scenario D.5.2 — Add phone number to DNC Register (env test number)

- **Priority:** P0
- **Tags:** @regression @critical
- **Surface:** Admin
- **Preconditions:** `AXP_DNC_TEST_NUMBER` set; Campaign = automation campaign from env when required
- **Steps:**
  1. Add to DNC Register → **Add +**
  2. Campaign Name from env → Phone Number = `AXP_DNC_TEST_NUMBER` → **Save** — expected: row in lower pane
- **Assertions:**
  - Row shows env number + campaign name
- **Edge cases considered:**
  - Missing env → skip; never hardcode digits in spec
- **Mutating?** yes
- **Cleanup:** Delete same row (D.5.7) in-scenario or afterAll if all passed

### Scenario D.5.3 — Search DNC register for env test number

- **Priority:** P0
- **Tags:** @regression
- **Surface:** Admin
- **Preconditions:** Number from D.5.2 present (or pre-seeded disposable)
- **Steps:**
  1. Search field → type `AXP_DNC_TEST_NUMBER` — expected: matching entry in lower pane
- **Assertions:**
  - Env number row visible after search
- **Edge cases considered:**
  - Search with no match — empty pane without crash (optional negative)
- **Mutating?** no
- **Cleanup:** none

### Scenario D.5.4 — Display all DNC records

- **Priority:** P1
- **Tags:** @regression
- **Surface:** Admin
- **Preconditions:** Internal DNC page open
- **Steps:**
  1. **Display All DNC Records** — expected: register resets/displays updated records
- **Assertions:**
  - Lower pane refreshes without error; env test number still findable if added
- **Edge cases considered:**
  - Large registers — assert chrome, not full row count
- **Mutating?** no (view/reset display)
- **Cleanup:** none

### Scenario D.5.5 — Export all DNC numbers

- **Priority:** P1
- **Tags:** @regression
- **Surface:** Admin
- **Preconditions:** Internal DNC page
- **Steps:**
  1. **Export all** — expected: CSV download of DNC numbers
- **Assertions:**
  - Download trigger / `.csv` (v1: no full content parse required)
- **Edge cases considered:**
  - Export may include shared-lab numbers — do not log file contents in CI artifacts
- **Mutating?** no
- **Cleanup:** none

### Scenario D.5.6 — Upload DNC data worksheet

- **Priority:** P1
- **Tags:** @regression
- **Surface:** Admin
- **Preconditions:** Small fixture built from downloaded template with **only** `AXP_DNC_TEST_NUMBER` + automation campaign id/name; path via env e.g. reuse fixture under `testdata/fixtures/` once added (do not invent phone values in plan)
- **Steps:**
  1. Upload Data Now → Choose File → fixture → **Upload** — expected: “Success! Your file has been uploaded.”; rows in lower pane
- **Assertions:**
  - Success message; env number visible after Display All / Search
- **Edge cases considered:**
  - Mass upload of production-like PII — **deferred**
- **Mutating?** yes
- **Cleanup:** Delete uploaded env number rows only (D.5.7)

### Scenario D.5.7 — Delete disposable DNC entry

- **Priority:** P0
- **Tags:** @regression
- **Surface:** Admin
- **Preconditions:** Row for `AXP_DNC_TEST_NUMBER` exists
- **Steps:**
  1. Locate row → Controls delete → confirm — expected: row removed
  2. Search again — expected: no match for env number
- **Assertions:**
  - Env number absent after delete
- **Edge cases considered:**
  - Never delete unrelated DNC rows
- **Mutating?** yes
- **Cleanup:** afterAll deletes leftover `AXP_DNC_TEST_NUMBER` rows if all passed

---

### Menu: Data › Data Load History

Shell: `cs-data-data-load-history.html` → `dataloadhistory.php`

### Scenario D.6.1 — Data Load History chrome and search criteria

- **Priority:** P0
- **Tags:** @smoke @regression
- **Surface:** Admin
- **Preconditions:** Data › Data Load History opens
- **Steps:**
  1. Open Data Load History — expected: Search Criteria (Campaign, From/To Date, Dataset Date, API Date) + Data Load Activities region
  2. Campaign = All Campaigns or env campaign → set date window → search/GO if present — expected: activities table chrome
- **Assertions:**
  - Columns visible when data exists: Campaign ID/Name, Data Set ID/Name, Manually Loaded, API Loaded, Total Loaded (guide field descriptions)
  - Empty results OK
- **Edge cases considered:**
  - Read-only — no upload from this page
- **Mutating?** no
- **Cleanup:** none

### Scenario D.6.2 — Assert load row after automation upload

- **Priority:** P1
- **Tags:** @regression
- **Surface:** Admin
- **Preconditions:** Prior List Manager upload (Preview 2.4 / canonical) or D.1.15 Mass Uploader for automation campaign + `previewAssumptions().datasetUploadName`
- **Steps:**
  1. Filter Campaign = env campaign; From/To covers upload day; use Dataset Date search for manual loads
  2. Locate activity for dataset name from env — expected: Manually Loaded / Total Loaded > 0 when upload exists
- **Assertions:**
  - Matching history row when prior upload present; else soft-assert chrome only (do not fail solely on quiet lab without prior upload dependency marked)
- **Edge cases considered:**
  - API Loaded path deferred unless API upload fixture exists
- **Mutating?** no
- **Cleanup:** none

---

## Already automated elsewhere (do not duplicate)

- **List Manager upload / Activate on campaign** — Preview `campaign-administration.md` Scenario 2.4 and canonical `vj1preview-canonical-configuration.md` (automation-owned campaign/dataset via `previewAssumptions()`; dataset Active via List Manager `changestatus`) — **not** the Ch.4 Import & Export Controls Activate/Deactivate/Hide path (this plan: D.1.3+)
- **Data leaf chrome-only opens** — `contactspace-outreach-admin.md` Scenario 4.1 — deepen here with purpose assertions
- **Backlog placeholders** B.4 / B.6 / B.10 / B.11 / B.14 — superseded in detail by this plan; keep backlog as index with cross-refs

## Explicitly defer / high risk

- **Bulk callback reassign / Bulk Set / Change Dates** on shared lab without disposable callback data (D.2.4–D.2.6 gated P2)
- **Mass Uploader / DNC upload** of production-like PII
- **Hide / Activate / Deactivate / Rename / Trash** datasets not owned by automation prefix / env display name
- **Trash Dataset** from Import & Export (guide: reporting lost — prefer Hide; trash only disposable with explicit ownership)
- **Start (Play) campaign**
- **Schedule Email** without `AXP_DATA_EXPORT_EMAIL` lab mailbox
- **Recycle Assigned Records** on non-disposable campaigns (D.1.19)
- **All Campaign Datasets / All Campaign Data** exports on shared large labs (prefer Selected Dataset / Dataset Only)
- **Subtenant 2** Data coverage
- Campaigns / Setup / Reporting / Compliance menus (out of PDF scope)

## Suggested generation order

Prefer read-only / low-risk mutating with cleanup first:

1. **D.1.1** — Import & Export search (read-only)
2. **D.5.1** — DNC template download (read-only)
3. **D.6.1** — Data Load History chrome (read-only)
4. **D.2.2** — Callback Manager missing-callback search (read-only)
5. **D.1.3** — Activate automation dataset via Import & Export (mutating; coordinate Preview ownership)

Next batch after POMs exist: **D.5.2 → D.5.3 → D.5.7**, **D.3.2 → D.4.2 → D.4.4 → D.3.8**, **D.1.8 / D.1.14**.

## Counts

| Menu leaf | Scenarios | IDs |
| --- | --- | --- |
| Import & Export | **19** | D.1.1–D.1.19 |
| Callback Manager | **6** | D.2.1–D.2.6 |
| Filters | **8** | D.3.1–D.3.8 |
| Scheduling | **4** | D.4.1–D.4.4 |
| Internal DNC | **7** | D.5.1–D.5.7 |
| Data Load History | **2** | D.6.1–D.6.2 |
| **Total** | **46** | |

## Suggested env keys (add to `.env.example` when Generator implements)

| Key | Purpose |
| --- | --- |
| `AXP_DNC_TEST_NUMBER` | Disposable DNC add/search/delete |
| `AXP_DATA_EXPORT_EMAIL` | Schedule Email recipient |
| `AXP_DATA_FILTER_PREFIX` | Filters/Scheduling/export-template name prefix (default `PW-DataFilter`) |
| `AXP_MASS_UPLOAD_PATH` | Optional Mass Uploader worksheet (else document reuse of `AXP_PREVIEW_DATASET_PATH`) |

Reuse existing: `AXP_ADMIN_URL`, `AXP_USERNAME` / `AXP_PASSWORD`, `AXP_PREVIEW_CAMPAIGN_NAME` / `AXP_PREVIEW_DATASET_UPLOAD_NAME` (empty → stamped defaults via `previewAssumptions()` / `automationRunStamp()` / optional `AXP_RUN_STAMP`), `AXP_PREVIEW_CAMPAIGN_PREFIX` (default `PW Auto`), `AXP_PREVIEW_DATASET_PATH`, `AXP_PREVIEW_USER1`, `AXP_PREVIEW_USER2`.
