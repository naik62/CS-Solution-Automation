# Test Plan: Preview Campaign Administration (ContactSPACE)

**Target surface:** Admin (ContactSPACE / Outreach Admin **iframe** under Infinity Outbound Campaigns)  
**URLs:** from env (`AXP_ADMIN_URL`) — credentials `AXP_USERNAME` / `AXP_PASSWORD`  
**Seed:** tests/seed.spec.ts  
**Date:** 2026-12-23  

**Page objects (orientation):** `AdminShellPage.openOutboundCampaigns()` → `OutreachAdminFrame` (nested `admin_nomenu` / `initiatives.php`). Extend POM for Campaign Manager iframe (`CreateInitiative.php`), Setup Settings (`settings.php`), and List Manager (`datamanagementinitiative.php` / `#datamanagerModal`) as Generator implements.  

**Guide (authoritative CS steps):** [ContactSpace and Infinity Services Configuration Guide](https://avaya.atlassian.net/wiki/spaces/cpto/pages/736461180/ContactSpace+and+Infinity+Services+Configuration+Guide) — **§3.1 Campaign Creation**, **§3.2 Avaya Infinity Integration**, **§4.1–4.2 List Manager / Dataset Upload**  
**Related:** `specs/admin/preview/README.md`, embed inventory `specs/admin/contactspace-outreach-admin.md`  
**Test data helpers:** `tests/helpers/axp-testdata.ts` — `previewAssumptions()`, `uniquePreviewCampaignName()`, `newAutomationNameStamp()`, `sanitizeCampaignName()` (ContactSPACE allows `[A-Za-z0-9 ]+` only)

---

## Overview

Automate ContactSPACE Admin Preview campaign setup inside the Infinity Outbound embed: open Campaigns, create a disposable campaign named from `AXP_PREVIEW_CAMPAIGN_PREFIX` (default `PW Auto`, sanitized) plus `newAutomationNameStamp()` via the live **Add** control, set **Dialer Type** to Preview, associate Infinity queue **`AXP_PREVIEW_QUEUE1`** (primary Preview queue — not `AXP_PREVIEW_QUEUE2`) on Campaign Manager → **Avaya Infinity** → `#InfinityQueueId`, set campaign **Timezone** from `AXP_PREVIEW_TIMEZONE`, ensure Setup phone `AXP_PREVIEW_PHONE_NUMBER` exists and is mapped on the campaign (**General** Caller ID `#callerid` only — CLI Rotation out of scope), upload the shared list fixture from `AXP_PREVIEW_DATASET_PATH` (default `testdata/fixtures/DS_WithoutTZ.csv`, headers `Name,PhoneNumber,Email`) via List Manager, Save, and verify list/reopen. Mutating create/save/phone-add/upload is in scope; campaign Start (Play) is not. Prefer asserting upload success; Activate dataset only when safe and observable on the automation-named list. **Do not** Trash Dataset or Trash Campaign mid-scenario. **Suite cleanup (`afterAll`)** runs only after **all** scenarios in this plan passed: (1) Trash Dataset for automation-named list rows on still-existing prefix campaigns, (2) unmap `#callerid` → trash those campaigns — **never** delete Setup phone in this file. Queue env labels stay lab-specific; only campaign/dataset **display names** use the `PW Auto` automation contract.

## Preconditions

- Local `.env` configured from `.env.example` (never commit `.env`)
- Seed Admin login passes (`tests/seed.spec.ts`)
- User can open **Outbound Campaigns** embed without a second Keycloak challenge
- Guide **Step 1** (Infinity queue Outreach custom tab) and **Step 2** (Preview Outbound flag + queue mapping for agents) already done for this lab
- Env Preview assumptions set: `AXP_PREVIEW_QUEUE1` / `AXP_PREVIEW_QUEUE2`, `AXP_PREVIEW_USER1` / `AXP_PREVIEW_USER2`, optional `AXP_PREVIEW_CAMPAIGN_PREFIX`
- For scenarios **1.3 / 1.4**: `AXP_PREVIEW_QUEUE1` must equal the visible **Associated Infinity Queue** label in `#InfinityQueueId` exactly (lab primary Preview queue). `AXP_PREVIEW_QUEUE2` remains an env assumption for other flows but is **not** the mapping target here
- Group 2 also requires: `AXP_PREVIEW_TIMEZONE` (optional; helper default if unset), `AXP_PREVIEW_PHONE_NUMBER` (required for 2.2–2.3), `AXP_PREVIEW_DATASET_PATH` (optional; helper default `testdata/fixtures/DS_WithoutTZ.csv`)
- Checked-in List Manager fixture available at the path resolved by `previewAssumptions().datasetPath` (default `testdata/fixtures/DS_WithoutTZ.csv`; headers `Name,PhoneNumber,Email` — no TimeZone column). Source copy also under repo `DataSet/DS_WithoutTZ.csv`; canonical automation path is under `testdata/fixtures/`
- Non-production lab only; do not trash unrelated campaigns; only dispose names matching the Preview campaign prefix pattern

## UI map (observed — Generator orientation)

| Area | Observed control / locator hint |
| --- | --- |
| Entry | Admin → Outbound Campaigns → Outreach iframe → Campaigns (`cs-campaigns.html` → nested `initiatives.php`) |
| Create (guide “ADD+”) | Button **Add** `#addInitiativeButton` (`createinitiative(…)`). Opens modal **Create Campaign** `#copyinitiativeModal` |
| Campaign name | **New Campaign Name** `#newinitiativename` (`name=newinitiativename`) |
| Security group | **Security Groups** `#assignedsecgroups` (`name=assignedsecgroups`) — select any available option in the lab (do not hardcode group labels). Control may be wrapped by Chosen/Select2 (native `<select>` not visible); drive the widget or hidden `selectedsecgroups` as Generator discovers |
| Create submit | **Create** `#copyinitiativesubmit` (also a non-id Create sibling may exist — prefer `#copyinitiativesubmit`) |
| List columns | **Name**, **Campaign Type**, **Created Date**, **Status**, **Controls** |
| Edit / Campaign Manager | Orange pencil **Edit** → `editinitiative(id, …)` → modal `#editinitiativeModal` → iframe `#editinitiativeFrame` → `CreateInitiative.php?initiativeid=…` |
| Campaign Manager tabs | **General** `#general`, **Opening Hours** `#openinghours`, **Dialer** `#dialersettings`, **Productivity** `#productivity`, **CLI Rotation** `#climanager`, **Avaya Infinity** `#infinityconfig` |
| Dial mode (Preview) | Dialer tab → **Dialer Type** `#dialertype` — options include `Preview`, `Preview - Using Dialer Recall Rules`, Timed Preview variants, Predictive. Primary Preview path: select **`Preview`** (unless lab standard is Recall Rules — document choice in test comments; list **Campaign Type** should reflect Preview) |
| General name (edit) | `input[name=InitiativeName]` (and short name `InitiativeShortName`) inside edit iframe |
| Campaign timezone | **Opening Hours** tab (`a[href="#openinghours"]` / pane `#openinghours`) → label **Timezone** → select `#initiativetimezone` (`name=initiativetimezone`). Choose option whose value/label equals `AXP_PREVIEW_TIMEZONE`. Persist via Campaign Manager **Save** (`saveinitiative()`) |
| Account timezone (do not use for 2.1) | Setup → Campaign Settings → nav **Time Zone** `a[href="#timezonesettings"]` → `#seltimezone` (`name=timezone`) + **Save** `savetimezone()` — account-level, not campaign |
| Setup → Campaign Settings | Shell `cs-setup-settings.html` → nested `settings.php` (sidebar group `#sidebarSetup`) |
| Setup phones | Settings nav **Phone Numbers** `#phonenumberspage` (`href="#phonenumbers"`) → heading **Phone Numbers** → **Add phone number** `#add_manual_phone_number` (`addphonenumber()`) → modal **Add Phone number** with `input[name="phone_numbers[]"]` → **Save** `savephonenumber()`. Table `#phonenumbertable` columns **Phone Number** / **Controls** |
| Campaign phone map (primary) | Campaign Manager → **General** → select `#callerid` (`name=callerid`) — options are Setup phone numbers (often labeled with “Avaya Infinity Number”); choose the option matching `AXP_PREVIEW_PHONE_NUMBER`; Save |
| Campaign phone map (CLI Rotation) | **Out of scope** — do not configure **CLI Rotation** / `#climanager` |
| Infinity queue (guide §3.2) | Avaya Infinity tab → **Associated Infinity Queue** / “Select Associated Infinity Queue” → `#InfinityQueueId` (`name=InfinityQueueId`) — **single** native select; choose option whose visible label equals **`AXP_PREVIEW_QUEUE1`** (lab primary Preview queue). Do **not** map `AXP_PREVIEW_QUEUE2` on this path. Live explore: control is present and option list is populated when queues are synced; if `AXP_PREVIEW_QUEUE1` is missing, treat as env label mismatch and/or Infinity→ContactSPACE sync lag (close/re-open Campaign Manager after Step 1) — never hardcode a queue string in the test |
| Persist | Campaign Manager footer **Save** (`saveinitiative()`), then **Close** |
| List Manager entry | Campaigns row **Controls** → **List Manager** (`datamanager(initiativeId, type)`) → parent modal `#datamanagerModal` (**Data Manager**) + nested iframe `#datasetFrame` / `datamanagementinitiative.php?initiativeid=…` |
| List Manager upload (parent modal) | **New Dataset** `changeuploaddstype(0)` (default path) → **Select File** `#uploaddatafile` (`name=uploaddatafile`) → **Data Set Name** `#datasetname` → submit **Upload & Load Data Now**. File path from `AXP_PREVIEW_DATASET_PATH` (default `testdata/fixtures/DS_WithoutTZ.csv`). Alternate: **Existing Dataset** `#existdatasetbtn` / `changeuploaddstype(1)` |
| List Manager iframe | **Get Upload Template** `getfiletemplate()`; datasets table columns include **Id**, **Dataset Name**, **Total**, **Avail**, **Active**, **Controls**; Active/Inactive via `changestatus(datasetId, 1\|0)`; Rename / **Trash Dataset** / Recycle under Controls |
| Trash Dataset (suite cleanup) | `#datasetFrame` row **Controls** → **Trash Dataset** (prefer getByRole / getByText `/Trash Dataset/i` on the matching automation-named row); accept browser `confirm()` if shown. Absent row = no-op. Open List Manager **before** campaign `trashinitiative`. Do **not** require emptying ContactSPACE recycle/bin beyond Trash Dataset unless a mandatory second step is observed live |
| Status controls (not in scope to click Start) | Green **Start** (play), blue **Pause**; kebab **Controls** includes List Manager, Trash Campaign, etc. |

**Note:** Guide text says **ADD+**; live chrome label is **Add**. Prefer role/name **Add** plus `#addInitiativeButton`.

## Cleanup strategy (NON-NEGOTIABLE) + Generator contract

- Name every created campaign with `uniquePreviewCampaignName()` so it is identifiable as automation data.
- **No in-scenario dataset trash, campaign trash, or Setup phone delete.** Scenarios 1.2–1.4 and 2.1–2.4 **end after their assertions**. Do not put **Trash Dataset**, **Trash Campaign**, or phone delete in 1.4, 2.3, 2.4, or any other scenario step.
- **File-level `afterAll` only if every scenario in this plan passed.** Generator: `afterEach` sets `suiteFailed` on fail/interrupt; `afterAll` **no-ops** when `suiteFailed` (leave leftover prefix campaigns / automation datasets for the next run / manual purge).
- **Before every automation campaign trash:** Edit → General `#callerid` → **`- None -`** → **Save**, then Trash Campaign. Skipping unmap leaves a ContactSPACE `trashcli` **ghost `inuse`** on the campaign name after the row is gone (prefix sweep finds 0 rows; later phone delete stays blocked).
- When this file’s `afterAll` **does** run, order is:
  1. **Trash automation datasets first (while campaigns still exist):** for each still-existing campaign whose **Name** matches the configured prefix (`AXP_PREVIEW_CAMPAIGN_PREFIX` / sanitized default `PW Auto`, including names tracked in `createdCampaignNames` and a final prefix sweep), open **Controls** → **List Manager** → **Trash Dataset** only for dataset rows tied to this suite’s automation naming — prefer names derived from the unique campaign / prefix pattern used in 2.4 (e.g. `` `${campaignName} LIST` ``, truncated if the UI caps length). Accept confirm dialogs. If a target dataset row is already absent, **skip (no-op)**. Never Trash Dataset on non-prefix / non-automation campaigns, and never trash unrelated dataset names on a prefix campaign. Close List Manager before campaign trash. Do **not** require emptying ContactSPACE recycle/bin beyond Trash Dataset on the List Manager grid unless a mandatory second step is observed live
  2. **Unmap General `#callerid` → Save → Trash Campaign** only for rows whose **Name** matches automation `PW*` prefixes created by this suite / leftover prefix sweep. Prefix sweep **must** cover **legacy + current** automation prefixes (not only today’s env prefix): at least `PW PREVIEW` / sanitized `PW-Preview`, `PW Auto` / `PW AUTO`, plus Predictive / Timed Preview prefixes when calling a **shared** helper — **or** document that this file’s sweep is scoped to Preview prefixes and that canonical `afterAll` / on-demand lab cleanup call the shared multi-prefix helper. Never trash non-`PW*` / shared lab / canonical exact-name campaigns from this file
  3. **Do not delete the Setup phone in this file.** Phone is shared with the canonical plan. Canonical `afterAll` deletes **only** current `AXP_PREVIEW_PHONE_NUMBER` **last**, after that plan’s tests pass (and after that plan’s own dataset + campaign cleanup + ghost-`inuse` recovery). If this file is run **alone**, still **do not** delete the phone here
  4. **Ghost `inuse` (if this suite ever hits `trashcli` / phone blockers):** only act on `PW*` names; if row missing → recreate exact name → unmap → Save → trash. Prefer leaving phone recovery to canonical / on-demand cleanup
- If prefix trash is flaky or blocked, leave leftover `PW Auto` + stamp campaigns **Paused** for manual purge; never delete non-prefix campaigns. Engineers may run `tests/admin/lab-cleanup-automation-leftovers.spec.ts` on demand (phone delete only when `AXP_LAB_CLEANUP_DELETE_PHONE=1`).
- Do **not** Start / Play campaigns. Do not click **Start** on shared-lab campaigns unless a later scenario explicitly covers it with pause/cleanup.
- Phones: reuse-if-present for the **current** `AXP_PREVIEW_PHONE_NUMBER`; never delete other CLIs from this plan.
- Datasets uploaded for automation: name with the campaign / `PW Auto` prefix when the UI allows (2.4: `` `${campaignName} LIST` ``). Suite cleanup **Trash Dataset** only for those automation-named rows. Do not Activate datasets belonging to non-prefix campaigns.
- **CLI Rotation is out of scope.** Campaign CLI = General `#callerid` only.

## Scenarios

### Scenario 1.1 — Open Campaigns in ContactSPACE Admin (embed)

- **Priority:** P0
- **Tags:** @smoke @critical
- **Surface:** Admin
- **Guide:** Entry for §3.1
- **Preconditions:** Admin env credentials; Outbound Campaigns access
- **Steps:**
  1. Login Admin via `loginToAxp(page, 'admin')` / `AdminShellPage.loginAsAdmin()` — expected: Core Config shell, no Keycloak realm URL
  2. Open **Outbound Campaigns** — expected: parent URL contains `app-outbound`; Outreach iframe present
  3. Assert authenticated Campaigns chrome (`OutreachAdminFrame.expectAuthenticatedCampaignsChrome()`) — expected: no login fields in embed
  4. Ensure Campaigns list (click Campaigns nav if needed) — expected: nested content shows list chrome with **Add**, table headers **Name** / **Campaign Type** / **Status** / **Controls**
- **Assertions:**
  - Embed src matches `/app/outreach-admin/`
  - **Add** (`#addInitiativeButton`) visible
  - Campaigns table/list visible (at least header row)
- **Edge cases considered:**
  - Condensed Admin rail uses accessible name **Outbound** vs **Outbound Campaigns**
  - Nested iframe must be used for list locators (not parent shell alone)

### Scenario 1.2 — Create Preview campaign (name, security group, Dialer Type)

- **Priority:** P0
- **Tags:** @smoke @regression @critical
- **Surface:** Admin
- **Guide:** §3.1 Campaign Creation (+ Dialer Type so the campaign is Preview)
- **Preconditions:** Scenario 1.1 entry path; `uniquePreviewCampaignName()` available; at least one Security Groups option present
- **Steps:**
  1. From Campaigns list, click **Add** — expected: **Create Campaign** modal (`#copyinitiativeModal`) with **New Campaign Name** and **Security Groups**
  2. Fill name with `uniquePreviewCampaignName()` (prefix from `AXP_PREVIEW_CAMPAIGN_PREFIX` or default `PW Auto`, plus stamp; sanitized `[A-Za-z0-9 ]+`) — expected: field accepts value
  3. Select an available **Security Groups** option (lab-provided; do not hardcode label) — expected: selection retained
  4. Click **Create** (`#copyinitiativesubmit`) — expected: modal closes; new row appears in list with the given **Name**
  5. On that row, click **Edit** (pencil) — expected: **Campaign Manager** modal with `#editinitiativeFrame` loaded
  6. Open **Dialer** tab (`#dialersettings`) — expected: **Dialer Type** `#dialertype` visible
  7. Select **Preview** — expected: `#dialertype` shows Preview selected
  8. Click **Save** on Campaign Manager — expected: save completes without error dialog; modal can be Closed
- **Assertions:**
  - List row for the unique name is visible
  - After save/close, **Campaign Type** for that row matches a Preview variant (e.g. contains `Preview`, not `Predictive` / not Timed unless Recall-Rules variant was intentionally chosen)
- **Edge cases considered:**
  - Create modal does **not** expose dial mode — Preview must be set under Campaign Manager → Dialer
  - **Add** may seed from a template initiative; always set `#dialertype` explicitly to **Preview**
  - If lab convention uses **Preview - Using Dialer Recall Rules**, assert that option instead and keep type consistent across scenarios — default plan preference is plain **Preview**
  - Close without Save must not be treated as success
  - `#assignedsecgroups` may be hidden behind Chosen/Select2 — do not fail solely because native select is not visible; interact with the enhanced widget

### Scenario 1.3 — Avaya Infinity integration — associate `AXP_PREVIEW_QUEUE1`

- **Priority:** P0
- **Tags:** @smoke @regression @critical
- **Surface:** Admin
- **Guide:** §3.2 Avaya Infinity Integration
- **Preconditions:** A Preview campaign exists for this run (create via same Add + Dialer Preview flow as 1.2, or reopen the campaign from 1.2 if tests share setup). Env `AXP_PREVIEW_QUEUE1` set to the lab **primary Preview** queue label (exact match to an `#InfinityQueueId` option). Prefer a dedicated unique name per test for independence.
- **Steps:**
  1. Locate the target campaign row by unique name — expected: row visible
  2. Open **Edit** → Campaign Manager iframe — expected: tabs include **Avaya Infinity**
  3. Open **Avaya Infinity** tab (`#infinityconfig`) — expected: queue association UI with **Associated Infinity Queue** / select `#InfinityQueueId`
  4. Select the option whose visible text equals `AXP_PREVIEW_QUEUE1` — expected: `#InfinityQueueId` reflects that selection (single queue control; do **not** select `AXP_PREVIEW_QUEUE2`)
  5. Click **Save** — expected: configuration persists; no error toast/modal
  6. Close and re-open **Edit** → **Avaya Infinity** — expected: `#InfinityQueueId` still shows `AXP_PREVIEW_QUEUE1`
- **Assertions:**
  - `#InfinityQueueId` selected option label matches `AXP_PREVIEW_QUEUE1` after reopen
  - Do not require or assert `AXP_PREVIEW_QUEUE2` on this path (UI is a single Associated Infinity Queue select)
- **Edge cases considered:**
  - Queue missing from dropdown → fail with clear message naming env key `AXP_PREVIEW_QUEUE1` (lab Step 1 Outreach custom tab, env label mismatch, or Infinity→CS sync lag). Re-open Campaign Manager after sync; do not invent or hardcode queue labels; do not fall back to `AXP_PREVIEW_QUEUE2`
  - `#skills` select lists campaigns/templates — **not** the Infinity queue control; use `#InfinityQueueId` only for §3.2
  - Selecting `-- None --` is a negative/edge path, not the happy path
  - Planner live explore: `#InfinityQueueId` is present with a populated option list when queues are synced; confirm local `.env` `AXP_PREVIEW_QUEUE1` matches a visible option label before generating/running

### Scenario 1.4 — Persist, list presence, and reopen Preview configuration

- **Priority:** P0
- **Tags:** @regression @critical
- **Surface:** Admin
- **Guide:** §3.1 + §3.2 end-state
- **Preconditions:** Independent run creates one unique Preview campaign, sets Dialer Type **Preview**, associates **`AXP_PREVIEW_QUEUE1`** (not QUEUE2) on `#InfinityQueueId`, Saves
- **Steps:**
  1. Complete create + Dialer Preview + Infinity queue association (`AXP_PREVIEW_QUEUE1`) + Save (as in 1.2–1.3) — expected: Campaign Manager closes cleanly
  2. On Campaigns list, find the unique name — expected: row present; **Campaign Type** reflects Preview; **Status** is not required to be Active
  3. Open **Edit** again — expected: Campaign Manager loads same initiative
  4. Check **Dialer** → `#dialertype` — expected: still **Preview** (or the Preview variant chosen in 1.2)
  5. Check **Avaya Infinity** → `#InfinityQueueId` — expected: still `AXP_PREVIEW_QUEUE1`
  6. **Do not** Trash Dataset, Trash Campaign, or delete Setup phone inside 1.4 — persist/reopen assertions only; dataset purge + prefix campaign trash are file `afterAll` when **all** tests in this plan passed
- **Assertions:**
  - Name, Preview dial mode, and **`AXP_PREVIEW_QUEUE1`** association all survive reopen
- **Edge cases considered:**
  - List pagination/search: use Search if row not on first page
  - Name link opens live dashboard (`dashboardinitiative.php`) in a sense that is **not** Campaign Manager — always use **Edit** pencil for config assertions
  - Same QUEUE1 missing / sync-lag guidance as 1.3 — do not substitute QUEUE2 to force a green run

### Scenario 2.1 — Set campaign Timezone from `AXP_PREVIEW_TIMEZONE`

- **Priority:** P0
- **Tags:** @smoke @regression @critical
- **Surface:** Admin
- **Guide:** Not in Confluence §3–4 (observed live under Campaign Manager → Opening Hours)
- **Preconditions:** Unique Preview campaign exists for this run (create + Dialer Preview as in 1.2). `AXP_PREVIEW_TIMEZONE` set or helper default applied via `previewAssumptions().timezone`.
- **Steps:**
  1. Open the target campaign **Edit** → Campaign Manager iframe — expected: tabs include **Opening Hours**
  2. Open **Opening Hours** (`a[href="#openinghours"]` / pane `#openinghours`) — expected: **Timezone** label and select `#initiativetimezone` visible
  3. Select the option whose value/label equals `AXP_PREVIEW_TIMEZONE` — expected: `#initiativetimezone` reflects that selection (do not hardcode a city string in the test beyond reading the env/helper)
  4. Click Campaign Manager **Save** (`saveinitiative()`) — expected: save succeeds; no error dialog
  5. Close and re-open **Edit** → **Opening Hours** — expected: `#initiativetimezone` still matches `AXP_PREVIEW_TIMEZONE`
  6. **Do not** trash this unique campaign mid-test — file `afterAll` dataset purge + prefix-trash only if the whole file passed
- **Assertions:**
  - Selected `#initiativetimezone` option matches `AXP_PREVIEW_TIMEZONE` after reopen
- **Edge cases considered:**
  - Do **not** use Setup → Campaign Settings → **Time Zone** (`#seltimezone`) for this scenario — that control is account-level
  - Timezone option missing from the 400+ IANA list → fail clearly (misconfigured env), do not invent aliases
  - Opening Hours is a separate tab from General; `#initiativetimezone` pane ownership is `#openinghours`

### Scenario 2.2 — Add phone number under Setup → Campaign Settings

- **Priority:** P0
- **Tags:** @smoke @regression @critical
- **Surface:** Admin
- **Guide:** Not in Confluence §3–4 (observed live under Setup → Campaign Settings → Phone Numbers)
- **Preconditions:** Admin embed access; `AXP_PREVIEW_PHONE_NUMBER` set to the **current** lab CLI (engineer may have replaced a previous number — always read env this run; reuse-if-present still applies). Never paste the digits into this plan or into committed fixtures beyond env.
- **Steps:**
  1. From Outreach shell, open Setup → **Campaign Settings** (`cs-setup-settings.html` / nested `settings.php` via `#sidebarSetup`) — expected: shell title matches Setup | Settings; nested src contains `settings.php`
  2. Open **Phone Numbers** (`#phonenumberspage` / `#phonenumbers`) — expected: **Phone Numbers** heading, table with **Phone Number** / **Controls**, **Add phone number** `#add_manual_phone_number`
  3. Search/scan the phone table for a row matching `AXP_PREVIEW_PHONE_NUMBER` (normalize digits if the UI formats differently) — expected: either a match is found or the number is absent
  4. **If present:** skip Add; treat as reuse — expected: row remains; no duplicate add
  5. **If absent:** click **Add phone number** — expected: modal **Add Phone number** with `input[name="phone_numbers[]"]`
  6. Fill the input from `AXP_PREVIEW_PHONE_NUMBER` and click **Save** (`savephonenumber()`) — expected: modal closes; new row appears in the phone table for that number
- **Assertions:**
  - After the scenario, the Phone Numbers table contains a row matching `AXP_PREVIEW_PHONE_NUMBER`
  - No delete of unrelated caller IDs
- **Edge cases considered:**
  - Reuse-if-present is mandatory to avoid duplicate / lab conflict
  - Placeholder on the input is illustrative only — always type from env
  - Do not interact with Buy More Licenses / Buy More Call Credit / invoice chrome on the same Settings page

### Scenario 2.3 — Map `AXP_PREVIEW_PHONE_NUMBER` on the campaign

- **Priority:** P0
- **Tags:** @smoke @regression @critical
- **Surface:** Admin
- **Guide:** Not in Confluence §3–4 (observed: General `#callerid`)
- **Preconditions:** Unique Preview campaign for this run; Scenario 2.2 completed so the **current** `AXP_PREVIEW_PHONE_NUMBER` exists under Setup Phone Numbers (otherwise it will not appear in `#callerid`). Map **General** `#callerid` only — **CLI Rotation is not required**.
- **Steps:**
  1. Open the target campaign **Edit** → Campaign Manager — expected: **General** tab present
  2. On **General**, locate Caller ID select `#callerid` — expected: options include Setup phones (may show an “Avaya Infinity Number” suffix)
  3. Select the option matching `AXP_PREVIEW_PHONE_NUMBER` — expected: `#callerid` reflects that selection (not `- None -`)
  4. **Save** Campaign Manager — expected: save succeeds
  5. Re-open **Edit** → verify **General** `#callerid` still shows `AXP_PREVIEW_PHONE_NUMBER` — expected: mapping persisted
- **Assertions:**
  - `#callerid` selected option matches `AXP_PREVIEW_PHONE_NUMBER` after reopen
- **Cleanup:** Do **not** Trash Dataset, delete the Setup phone, or trash the campaign in this scenario. Do **not** add phone delete to 2.3. Dataset purge + prefix campaign trash are this file’s `afterAll` (all scenarios in **this** plan passed). Env Setup phone delete is **owned by the canonical plan `afterAll`**, not this file.
- **Edge cases considered:**
  - Env phone missing from `#callerid` options → fail with guidance to run/fix 2.2 first (Setup add did not sync)
  - Do not open or assert **CLI Rotation**

### Scenario 2.4 — Upload dataset via List Manager (`AXP_PREVIEW_DATASET_PATH`)

- **Priority:** P0
- **Tags:** @smoke @regression @critical
- **Surface:** Admin
- **Guide:** §4.1 List Manager Setup, §4.2 Dataset Upload (Activate / §4.3 follow-on)
- **Preconditions:** Unique Preview campaign for this run; fixture path from `AXP_PREVIEW_DATASET_PATH` / `previewAssumptions().datasetPath` exists on disk (default **`testdata/fixtures/DS_WithoutTZ.csv`**). Prefer this checked-in shared fixture over downloading a new template every run. Observed headers: `Name,PhoneNumber,Email` (no TimeZone column — filename WithoutTZ).
- **Steps:**
  1. On Campaigns list, open the target row **Controls** → **List Manager** (`datamanager(…)`) — expected: `#datamanagerModal` (**Data Manager**) opens; nested iframe `datamanagementinitiative.php` / `#datasetFrame` loads
  2. In the List Manager iframe, note **Get Upload Template** (`getfiletemplate()`) as the format reference — expected: button visible. Prefer **not** requiring a fresh download when `DS_WithoutTZ.csv` already matches lab Field Manager columns; if upload validation fails, download once and compare headers (see edge cases)
  3. In `#datamanagerModal`, ensure **New Dataset** mode (`changeuploaddstype(0)`) — expected: **Select File** `#uploaddatafile` and **Data Set Name** `#datasetname` visible (planner live explore: these controls are present in New Dataset mode)
  4. Set file input `#uploaddatafile` to the path from `AXP_PREVIEW_DATASET_PATH` (resolve relative paths from repo root via `previewAssumptions().datasetPath`) — expected: file accepted by the input
  5. Enter a unique **Data Set Name** tied to the campaign / prefix (e.g. `` `${campaignName} LIST` `` as used by the Generator; truncate if the UI caps length) — expected: name field populated
  6. Click **Upload & Load Data Now** — expected: upload completes without error modal; new/updated row appears in the datasets table for that name with a non-zero **Total** when the file has rows. Poll until success is detectable — do not treat a stuck `pending` wait as pass
  7. **Activate (optional / follow-on):** If the new row’s **Active** column is Inactive and activating only that automation-named dataset is clearly safe, use Controls status `changestatus(datasetId, 1)` and assert **Active**. Otherwise assert upload success only and leave Activate as an explicit follow-on (guide §4.3) — do not Activate datasets that are not automation-named
  8. **Do not** Trash Dataset, trash this unique campaign, or delete Setup phone mid-test — file `afterAll` purges automation-named datasets **then** prefix-trashes campaigns only if the whole file passed
- **Assertions:**
  - Datasets table shows the unique dataset name after upload
  - Upload success signal (any reliable combination): no error dialog / no `UploadDataFile…` ERROR `returnmessage`; dataset row present in `#datasetFrame`; **Total** reflects loaded records when observable
  - Activate asserted only when performed on the automation-named dataset
- **Edge cases considered:**
  - Shared fixture headers are **`Name,PhoneNumber,Email`** (not the older smoke-fixture `FirstName,LastName,Phone1`). If upload rejects the file, download **Get Upload Template**, compare required columns / Field Manager mapping, and align `AXP_PREVIEW_DATASET_PATH` or the fixture in a follow-up (do not invent column mappings in the test)
  - Canonical path is `testdata/fixtures/DS_WithoutTZ.csv`; a source copy may also exist under `DataSet/` — Generator must use the env/helper-resolved path, not a hardcoded alternate
  - Fixture contains lab-usable sample rows; do not commit additional PII or paste phone/email values into specs
  - **Existing Dataset** path is out of happy-path scope (use New Dataset)
  - **Upload success detection flaky:** a wait predicate that only returns `row` vs `pending` can stay **`pending` until timeout** (list iframe lag, name truncate, slow `UploadDataFileExistingInitiative.php`). Prefer a longer poll; accept alternate success signals (upload response without ERROR `returnmessage`, toast/dialog without fail text, row visibility after re-query/`#datasetFrame` refresh, non-zero **Total**). Fail fast on explicit upload ERROR JSON / error dialog — do not keep polling `pending` forever
  - Mid-test: do not **Trash Dataset** / Recycle. Suite `afterAll`: Trash Dataset **only** for automation-named rows (e.g. `` `${campaignName} LIST` ``) on prefix campaigns; never on non-prefix / non-automation datasets
  - Absent automation dataset row at cleanup → no-op
  - Guide §4.3 also mentions Data → Import & Export for verification — optional cross-check, not required for this scenario
  - Guide §4.4 Publish Interface and §5.1 Start Campaign remain out of scope

## Not covered (and why)

- Guide **Step 1** Infinity queue custom tab — Admin shell / Queues; assumed preconfigured
- Guide **Step 2** agent Preview Outbound flag + queue mapping — assumed for `AXP_PREVIEW_USER1/2`
- Guide **§4.3** Activate via Data → Import & Export cross-check — optional; 2.4 covers List Manager upload and optional in-grid `changestatus` only
- Guide **§4.4** Publish Infinity Outreach Interface — separate UI chrome
- Guide **§5.1** Start campaign (Play) — **owned by Agent Preview** [`specs/agent/preview/offer-and-handle.md`](../../agent/preview/offer-and-handle.md) on disposable `PW*` only (mandatory Pause + cleanup); this Admin plan must **not** Start
- Account-level Setup **Time Zone** (`#seltimezone`) mutation — not campaign timezone; leave lab default unless a dedicated account-settings plan is added
- Agent desktop / PSTN call proof (offer → Call/Accept → wrap) — [`specs/agent/preview/`](../../agent/preview/) (**E2E-PV-01**)
- Timed Preview / Predictive / Agentless / AMD dial types — separate plans under later folders
- Email campaign **Add Email** path — out of Preview scope
- Copy/Trash of non-prefix campaigns; Field Manager / Health Checker / Contact Strategy chrome beyond smoke discovery
- **Setup phone delete** — not in this file (canonical plan `afterAll` after **its** tests pass; current `AXP_PREVIEW_PHONE_NUMBER` only)
- Trash Dataset for non-automation / non-prefix campaigns or unrelated lab list names — never
- Emptying ContactSPACE recycle/bin beyond List Manager **Trash Dataset** — not required unless a mandatory second step is observed live
- CLI Rotation / `#climanager`
- In-scenario trash/delete when a test failed — leftover prefix campaigns / automation datasets stay for next run / manual purge; do not force trash in `finally` / `afterEach`

## Appendix — Traceability

| Plan scenario | Guide / source | Env keys |
| --- | --- | --- |
| 1.1 | Entry to §3 | `AXP_ADMIN_URL`, `AXP_USERNAME`, `AXP_PASSWORD` |
| 1.2 | §3.1 (+ Dialer Type) | `AXP_PREVIEW_CAMPAIGN_PREFIX` |
| 1.3 | §3.2 | `AXP_PREVIEW_QUEUE1` (required Associated Infinity Queue; QUEUE2 unused here) |
| 1.4 | §3.1–3.2 verify | prefix + `AXP_PREVIEW_QUEUE1` |
| 2.1 | Live UI — Opening Hours Timezone | `AXP_PREVIEW_TIMEZONE` |
| 2.2 | Live UI — Setup Phone Numbers | `AXP_PREVIEW_PHONE_NUMBER` |
| 2.3 | Live UI — General `#callerid` only | `AXP_PREVIEW_PHONE_NUMBER` |
| 2.4 | §4.1–4.2 List Manager upload | `AXP_PREVIEW_DATASET_PATH` → default `testdata/fixtures/DS_WithoutTZ.csv` (`Name,PhoneNumber,Email`) |

## Appendix — Observed locator cheat sheet (Group 2)

| Concern | Locator / label |
| --- | --- |
| Campaign timezone | Opening Hours → `#initiativetimezone` |
| Setup phone add | `#add_manual_phone_number` → `input[name="phone_numbers[]"]` → `savephonenumber()` |
| Campaign primary CLI | General → `#callerid` |
| CLI Rotation rows | `#climanager` → `addcallerid()` → Attempts / Caller ID / Controls |
| Associated Infinity Queue | Avaya Infinity → `#InfinityQueueId` — select label = `AXP_PREVIEW_QUEUE1` |
| List Manager open | `datamanager(initiativeId, type)` → `#datamanagerModal` + `#datasetFrame` / `datamanagementinitiative.php` |
| Upload file | `#uploaddatafile` + `#datasetname` + **Upload & Load Data Now** (New Dataset) |
| Upload fixture | `AXP_PREVIEW_DATASET_PATH` / `previewAssumptions().datasetPath` → `DS_WithoutTZ.csv` |
| Template | **Get Upload Template** `getfiletemplate()` |
| Dataset Active toggle | `changestatus(datasetId, 1\|0)` |
| Trash Dataset (afterAll) | `#datasetFrame` row Controls → **Trash Dataset**; confirm accept; automation-named rows only (e.g. `` `${campaignName} LIST` ``); before campaign trash |

## Appendix — Generator `afterAll` contract (this file)

1. `afterEach`: set `suiteFailed` when status is not `passed` / `skipped`
2. `afterAll`: if `suiteFailed` → **return immediately** (no dataset purge, no campaign trash, no phone delete)
3. Else, while prefix campaigns still exist: open List Manager → Trash Dataset for automation-named rows only (2.4 pattern `` `${campaignName} LIST` `` and any other suite-tracked automation dataset names on those campaigns) → close List Manager → unmap `#callerid` to `- None -` → **Save** → Trash Campaign for prefix rows / `createdCampaignNames` + prefix sweep
4. Prefix sweep: cover **legacy + current** Preview automation prefixes (`PW PREVIEW` / `PW-Preview`, `PW Auto` / `PW AUTO`) at minimum; prefer a shared helper that also sweeps Predictive / Timed Preview (same as `tests/admin/lab-cleanup-automation-leftovers.spec.ts` / canonical afterAll). Never non-`PW*`
5. **Never** delete Setup phone in this file (canonical owns phone last + ghost-`inuse` recreate→unmap→trash→retry). Never Start/Play

## Appendix — Planner exploration notes (2026-12-13; cleanup policy refreshed 2026-12-20; ghost-inuse contract 2026-12-23)

- **Infinity queue:** Campaign Manager → **Avaya Infinity** → `#InfinityQueueId` confirmed present; option list populated when lab queues are synced. Happy path for 1.3/1.4 is **`AXP_PREVIEW_QUEUE1`** only. If the env value is absent from the dropdown, align `.env` to the visible primary Preview queue label and/or wait for Infinity→ContactSPACE sync (re-open Campaign Manager) — do not paste literal queue names into this plan or into tests.
- **List Manager:** `#datamanagerModal` New Dataset chrome (`#uploaddatafile`, `#datasetname`, **Upload & Load Data Now**) observed. Fixture default `testdata/fixtures/DS_WithoutTZ.csv` with headers `Name,PhoneNumber,Email` (checked in; override via env). Datasets table Controls include **Trash Dataset** (suite cleanup only; accept confirm; absent row = no-op). Live browser re-snapshot of Trash Dataset was optional for this plan refresh; Generator should prefer role/text locators on the matching dataset row inside `#datasetFrame`.
