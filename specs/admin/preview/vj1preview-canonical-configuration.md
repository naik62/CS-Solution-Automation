# Test Plan: Canonical Preview Campaign Configuration (automation-owned)

**Target surface:** Admin (ContactSPACE / Outreach Admin **iframe** under Infinity Outbound Campaigns)  
**URLs:** from env (`AXP_ADMIN_URL`) — credentials `AXP_USERNAME` / `AXP_PASSWORD`  
**Seed:** tests/seed.spec.ts  
**Date:** 2026-12-23  

**Page objects (orientation):** `AdminShellPage` → `OutreachAdminFrame` → `CampaignsPage`, `CampaignManagerFrame`, `SetupSettingsPage` (`src/pages/admin/CampaignsPage.ts`).  
**Test data:** `previewAssumptions()` in `tests/helpers/axp-testdata.ts` — `canonicalCampaignName`, `datasetUploadName`, queue/phone/timezone/dataset path from `AXP_PREVIEW_*`; process run stamp via `automationRunStamp()` / optional `AXP_RUN_STAMP`.  
**Related:** [campaign-administration.md](./campaign-administration.md) (disposable `PW Auto` + stamp flows), [README](./README.md)  
**Guide:** [ContactSpace and Infinity Services Configuration Guide](https://avaya.atlassian.net/wiki/spaces/cpto/pages/736461180/ContactSpace+and+Infinity+Services+Configuration+Guide) — §3.1, §3.2, §4.1–4.2  
**Filename note:** Keep `vj1preview-canonical-configuration.md` for Generator/test path stability; title and defaults below are **automation-owned**, not a shared lab campaign label.

---

## Overview

Single integrated **canonical Preview validation on subtenant 1** using an **automation-owned** campaign/dataset name pair (not a shared lab leftover name). With Admin login `AXP_USERNAME` on that party, **pre-create trash** (setup only) of leftover campaign whose list **Name** exactly matches `previewAssumptions().canonicalCampaignName` (from `AXP_PREVIEW_CAMPAIGN_NAME`, or when empty → `PW Auto Canon <run stamp>` via `automationRunStamp()` / optional `AXP_RUN_STAMP`; uppercase in CS), recreate it with the same name, configure Preview dial mode, campaign timezone, **24-hour opening hours**, Setup phone, Infinity queue `AXP_PREVIEW_QUEUE1`, and List Manager upload with the automation dataset display name (`AXP_PREVIEW_DATASET_UPLOAD_NAME`, or when empty → `PW Auto Data <same run stamp>`), then Save and reopen to verify persistence. **Do not** trash datasets, trash the campaign, or delete the Setup phone inside Scenario 1.1 or 1.2. **Suite cleanup (`afterAll`)** runs only after **1.1 and 1.2 both passed**, in this order: (1) **Trash Dataset** on the still-existing canonical campaign for `previewAssumptions().datasetUploadName` only (open List Manager **before** campaign trash), (2) unmap General `#callerid` → trash the canonical campaign (exact name only) + safety-sweep leftover automation prefix rows, (3) **then** delete the current `AXP_PREVIEW_PHONE_NUMBER` Setup phone last. If any scenario failed or the run was interrupted, **skip the entire cleanup**. Resolve names from env / `previewAssumptions()` only — no hardcoded hosts, emails, or shared lab campaign/dataset labels. Do **not** Start (Play) the campaign. Subtenant 2 is out of scope. CLI Rotation is out of scope (campaign CLI = General `#callerid` only). Queue env values (`AXP_PREVIEW_QUEUE1` / `QUEUE2`) remain lab queue labels and are unchanged by this naming contract.

## Preconditions

- Local `.env` configured from `.env.example`; seed Admin login passes
- **Subtenant 1 only:** `AXP_USERNAME` must be a user on subtenant 1 (same party as `AXP_PREVIEW_QUEUE1` and the resolved canonical campaign from `previewAssumptions().canonicalCampaignName`). Do not log in as a subtenant 2 user for this suite
- Required env: `AXP_PREVIEW_QUEUE1`, `AXP_PREVIEW_PHONE_NUMBER`. Canonical campaign / dataset display names: set `AXP_PREVIEW_CAMPAIGN_NAME` / `AXP_PREVIEW_DATASET_UPLOAD_NAME` **or leave empty** so helpers default to `PW Auto Canon <stamp>` / `PW Auto Data <stamp>` (`automationRunStamp()`; pin with `AXP_RUN_STAMP`). Optional: `AXP_PREVIEW_TIMEZONE`, `AXP_PREVIEW_DATASET_PATH` per `.env.example`
- **CLI / phone refresh:** the engineer **replaced** the previous lab CLI. Tests must read the **current** `AXP_PREVIEW_PHONE_NUMBER` from env at run time (do not cache a prior value). Reuse-if-present still applies: add under Setup only if the **current** env number is absent from `#phonenumbertable`. Do not paste digits into this plan.
- Guide Steps 1–2 (Infinity queue Outreach tab, agent Preview flags) assumed for **subtenant 1** on the lab pointed at by `AXP_ADMIN_URL`
- `AXP_PREVIEW_QUEUE1` must appear as an exact visible label on Campaign Manager → **Avaya Infinity** → `#InfinityQueueId` (re-open Campaign Manager after sync if missing). That list is party-scoped — wrong subtenant login will omit `AXP_PREVIEW_QUEUE1`
- Fixture at `previewAssumptions().datasetPath` exists (default `testdata/fixtures/DS_WithoutTZ.csv`)
- Non-production lab only

## Safety (canonical delete) + Generator cleanup contract

- **Trash campaign only** when the row **Name** is an **exact** match (case-insensitive) to `previewAssumptions().canonicalCampaignName` — never trash prefix-only matches for the canonical target, never trash other campaigns
- Before any trash: assert row text equals canonical name; abort if any other row would be affected
- **Before every automation campaign trash (NON-NEGOTIABLE):** Edit → General `#callerid` → **`- None -`** → **Save**, then Trash Campaign. Skipping unmap leaves a ContactSPACE `trashcli` **ghost `inuse`** on the campaign name even after the row is gone from `#initiativestable` (prefix sweep then finds 0 rows and Setup phone delete stays blocked)
- **Pre-create trash (1.1 step 4) — exception:** leftover **exact** `previewAssumptions().canonicalCampaignName` **may** be trashed at the **start** of canonical 1.1 so the same name can be recreated. That is **setup**, not suite cleanup. Pre-create still **must unmap `#callerid` → Save** before trash when the row exists. Pre-create does **not** require Trash Dataset (campaign may already be gone)
- **No in-scenario teardown:** do **not** Trash Dataset, trash campaigns, or delete Setup phones inside 1.1 verify, 1.2, or any other step of a scenario. Mapping/create/verify/upload **end after their assertions**
- **Suite cleanup (`afterAll`) — only if every test in this plan passed (`suiteFailed` skip):**
  1. **Trash Dataset first (while campaign still exists):** open Campaigns → row **Controls** → **List Manager** for the exact canonical campaign → in `#datasetFrame` datasets table, **Trash Dataset** only for the row whose **Dataset Name** equals `previewAssumptions().datasetUploadName` (from `AXP_PREVIEW_DATASET_UPLOAD_NAME`, or empty → `PW Auto Data <run stamp>`). Accept confirm dialogs. If that dataset row is already absent, **skip (no-op)**. Do **not** trash unrelated datasets on this campaign. Close List Manager. Do **not** require emptying ContactSPACE recycle/bin beyond Trash Dataset on the List Manager grid unless a mandatory second step is observed live
  2. **Unmap + trash campaign(s):** unmap General `#callerid` to `- None -` + Save on the canonical campaign, then trash (exact name). Then **prefix safety sweep** leftover automation rows the same way (unmap → Save → trash). Sweep **must** cover **legacy + current** automation prefixes (not only today’s `AXP_PREVIEW_CAMPAIGN_PREFIX`): at least `PW PREVIEW` / sanitized `PW-Preview`, `PW Auto` / `PW AUTO`, `PW Predictive` / `PW PREDICTIVE`, `PW TimedPreview` / `PW TIMEDPREVIEW` — **or** call a shared helper that already sweeps those (same set as on-demand `tests/admin/lab-cleanup-automation-leftovers.spec.ts`). Dataset purge on prefix leftover rows is owned by [campaign-administration.md](./campaign-administration.md) when that suite runs; this plan’s dataset purge target is the canonical `datasetUploadName` only. Never trash non-`PW*` / shared lab campaigns
  3. **Setup phone delete LAST** — only the current `AXP_PREVIEW_PHONE_NUMBER` from env (digits-normalized), never other CLIs. This plan **owns** phone delete last when the suite passed. Phone delete uses `deletecallerid(id)` → `trashcli.php?check=1` then confirm → `trashcli.php?id=` (server also rejects when `inuse`)
  4. **Ghost `inuse` recovery (phone delete / trashcli):** if phone delete (or `trashcli` check) reports `inuse` / still assigned with campaign name(s):
     - Act **only** on names matching automation `PW*` prefixes (never shared lab campaigns)
     - If the named campaign row is **missing** from the Campaigns list: **recreate the exact name** → unmap `#callerid` → Save → trash (clears the ghost CLI assignment)
     - If the row is present: unmap → Save → trash
     - Then **retry** Setup phone delete once
- **Skip entire `afterAll` if `suiteFailed`:** Generator must set a file-level flag in `afterEach` when a test failed or was interrupted; `afterAll` must no-op when that flag is set (leave leftover dataset/campaign/phone for the next run’s leftover-trash / reuse-if-present / dataset re-upload)
- Do **not** Start / Play the campaign. Activate only the dataset named from `previewAssumptions().datasetUploadName`; suite cleanup may Trash Dataset **that same name only**
- **On-demand engineer cleanup:** when leftovers / ghost `inuse` block a lab outside a green suite run, use `tests/admin/lab-cleanup-automation-leftovers.spec.ts` (optional phone delete only when `AXP_LAB_CLEANUP_DELETE_PHONE=1`)

## UI map (observed — Generator orientation)

| Area | Control / locator |
| --- | --- |
| Entry | Admin → **Outbound Campaigns** → Outreach iframe → Campaigns (`initiatives.php`) |
| Search / list | `#searchbar` or Search placeholder; table `#initiativestable`; row filter by canonical name |
| Controls kebab | Row **Controls** dropdown → **Trash Campaign** (onclick `trashinitiative(<id>)`); **List Manager** `datamanager(...)` |
| Trash confirm | Native `confirm()` — message: *Are you sure you would like to send this Campaign to the trash?* — **Accept** removes row; **Dismiss** cancels (no change) |
| Create | **Add** `#addInitiativeButton` → **Create Campaign** `#copyinitiativeModal` → **New Campaign Name** `#newinitiativename` → **Security Groups** `#assignedsecgroups` (Chosen widget) → visible purple footer **Create** (not hidden `#copyinitiativesubmit`) |
| Campaign Manager | **Edit** pencil → `#editinitiativeModal` → iframe `#editinitiativeFrame` / `CreateInitiative.php` |
| Tabs | **General** `#general`, **Opening Hours** `#openinghours`, **Dialer** `#dialersettings`, **CLI Rotation** `#climanager`, **Avaya Infinity** `#infinityconfig` |
| Dialer Preview | **Dialer Type** `#dialertype` → option label **Preview** |
| Campaign timezone | **Opening Hours** → **Timezone** `#initiativetimezone` (`name=initiativetimezone`) → value/label = `AXP_PREVIEW_TIMEZONE` |
| **24-hour opening hours** | **Opening Hours** pane only — **no** dedicated “24hr” / “Copy schedule” button observed in Campaign Manager (planner live explore 2026-12-13). Per weekday: checkbox `input[type=checkbox][id=<day>]` where `<day>` is `monday` … `sunday`; start select `#<day>start`; end select `#<day>end`. **24 hours:** check **all seven** day checkboxes; for each enabled day set start to **00:00** (`#mondaystart` first option, value `1`) and end to **23:59** (last option on end selects, e.g. `#mondayend` value `49`, label `23:59`). Unchecked weekend days exclude those days from “always open” — enable Sat/Sun for true 7-day 24h. |
| Setup phone | Setup → **Campaign Settings** (`cs-setup-settings.html` / nested `settings.php`) → nav **Phone Numbers** `#phonenumberspage` (`href="#phonenumbers"`) → heading **Phone Numbers** + **Add phone number** `#add_manual_phone_number` (`onclick=addphonenumber()`, class `btn-green`). Modal **`#addphonenumberModal`** (heading **Add Phone number**, `role=dialog`, `data-backdrop=static`): input `input[name="phone_numbers[]"]` (class `phone-number`, `maxlength=16`, `inputmode=tel`, `required`). Footer **Save** is `button.btn-green` with **`onclick="savephonenumber()"`** (no id) — scope click to `#addphonenumberModal` (same `settings.php` has many other Saves: `savetimezone()`, `savepause()`, `saveInitiativeSettings()`, etc.). **Cancel** `data-dismiss="modal"`. Table `#phonenumbertable` (DataTables: **Search:** box + records-per-page). Match **current** `AXP_PREVIEW_PHONE_NUMBER`; reuse-if-present before Add. |
| Campaign CLI | **General** → `#callerid` only (current `AXP_PREVIEW_PHONE_NUMBER`). **CLI Rotation is not required** |
| Infinity queue | **Avaya Infinity** → **Associated Infinity Queue** `#InfinityQueueId` → option label **exactly** `AXP_PREVIEW_QUEUE1` |
| Persist | Campaign Manager **Save** `saveinitiative()` (accept recycle confirm if Dialer Type changed); **Close** |
| List Manager | **Controls** → **List Manager** → `#datamanagerModal` (**Data Manager**) + iframe `#datasetFrame` / `datamanagementinitiative.php`; heading **Available Data Sets**; **New Dataset** → `#uploaddatafile`, `#datasetname`, **Upload & Load Data Now** |
| Dataset Active | Iframe datasets table → Controls `changestatus(<datasetId>, 1)` or **Active** control; confirm dialog if shown |
| Trash Dataset (suite cleanup) | Iframe datasets table → row **Controls** → **Trash Dataset** (Generator: prefer getByRole / getByText `/Trash Dataset/i` on the matching dataset row; accept browser `confirm()` if shown). Target row **Dataset Name** = `previewAssumptions().datasetUploadName` only. Absent row = no-op. Open List Manager **before** `trashinitiative` |

## Scenarios

### Scenario 1.1 — Canonical Preview campaign leftover-trash (setup), recreate, configure, and verify

- **Priority:** P0
- **Tags:** @smoke @regression @critical
- **Surface:** Admin
- **Preconditions:** All items under **Preconditions** above; **subtenant 1** login (`AXP_USERNAME`); resolve automation-owned canonical name via `previewAssumptions().canonicalCampaignName` (`AXP_PREVIEW_CAMPAIGN_NAME` or empty → `PW Auto Canon <run stamp>` — never hardcode the name, email, or host in the test)
- **Steps:**
  1. Login Admin (`loginToAxp(page, 'admin')`) and open **Outbound Campaigns** → Campaigns list — expected: `#addInitiativeButton` visible, embed authenticated
  2. Resolve target name `canonical = previewAssumptions().canonicalCampaignName` — expected: non-empty uppercase-safe name from env or `PW Auto Canon <automationRunStamp()>` when `AXP_PREVIEW_CAMPAIGN_NAME` is empty
  3. Search list for `canonical` — expected: zero or one matching row by **exact** name
  4. **If row exists:** Edit → General `#callerid` → `- None -` → **Save** → then open row **Controls** → **Trash Campaign** only when row name equals `canonical` — expected: `confirm()` *Are you sure you would like to send this Campaign to the trash?* → accept → row disappears from `#initiativestable` within timeout (unmap-before-trash prevents ghost `inuse`)
  5. **If row absent:** skip trash — expected: no destructive action on other campaigns
  6. Click **Add** — expected: Create Campaign modal
  7. Enter **New Campaign Name** = `canonical` (not `uniquePreviewCampaignName()`) — select first available **Security Groups** option — **Create** — expected: modal closes; success flash and/or list row for `canonical` appears. Wait with independent toast **or** row checks (e.g. `expect.poll` on counts) — **do not** `locator.or(toast, row)` then assert visibility (both match → Playwright strict-mode failure)
  8. Open **Edit** → Campaign Manager — **Dialer** tab → set **Dialer Type** `#dialertype` to **Preview** — accept recycle `confirm()` if prompted — expected: Preview selected
  9. **Opening Hours** tab → set `#initiativetimezone` to `AXP_PREVIEW_TIMEZONE` — enable **24-hour** schedule using per-day checkboxes and start/end selects (all 7 days checked; each day **00:00**–**23:59** per UI map) — expected: timezone and all-day windows set in pane
  10. **Save** Campaign Manager — expected: `updateinitiative.php` success; no error modal
  11. Navigate Setup → **Campaign Settings** → **Phone Numbers**. Scan `#phonenumbertable` for the **current** `AXP_PREVIEW_PHONE_NUMBER` (digits-normalized; use DataTables **Search:** and raise records-per-page if needed). **If present:** reuse — do not Add. **If absent:** click **Add phone number** `#add_manual_phone_number` — wait until `#addphonenumberModal` is visible (`display:block` / class `in`, heading **Add Phone number**) — fill `input[name="phone_numbers[]"]` **inside that modal** from the **current** env value — click **that modal’s** footer **Save** (`#addphonenumberModal button[onclick="savephonenumber()"]`, visible **Save** text). Do **not** click a different `settings.php` Save (`savetimezone()`, `getByRole('button', { name: /^Save$/i }).last()`, etc.). Wait until `#addphonenumberModal` hides — expected: **current** env phone row in `#phonenumbertable` (re-search table if DataTables pagination hid it). Then map that same **current** env phone on the campaign **General** `#callerid` only (step 12)
  12. Re-open **Edit** for `canonical` — **General** → `#callerid` select option matching the **current** `AXP_PREVIEW_PHONE_NUMBER` — expected: not `- None -`. **Do not** configure **CLI Rotation**
  13. **Avaya Infinity** tab → `#InfinityQueueId` select option whose label exactly equals `AXP_PREVIEW_QUEUE1` — expected: selection persisted (not `-- None --`, not `AXP_PREVIEW_QUEUE2`)
  14. **Save** — **Close**
  15. Campaigns list → **Controls** → **List Manager** for `canonical` — **New Dataset** — file from `AXP_PREVIEW_DATASET_PATH` / `previewAssumptions().datasetPath` — **Data Set Name** = `previewAssumptions().datasetUploadName` — **Upload & Load Data Now** — expected: datasets table row for that name; **Total** > 0 when fixture has rows
  16. **Activate** that dataset via `changestatus(..., 1)` or row **Active** control — accept confirm if shown — expected: **Active** column shows Active for `previewAssumptions().datasetUploadName`
  17. Close List Manager — **Save** campaign if Campaign Manager still open from prior step; otherwise reopen **Edit**
  18. **Close** Campaign Manager — search `canonical` — **Edit** again — verify **Dialer** Preview, **Opening Hours** timezone + 7-day 00:00–23:59, **Avaya Infinity** `AXP_PREVIEW_QUEUE1`, **General** `#callerid` env phone
  19. **List Manager** again — assert dataset named `previewAssumptions().datasetUploadName` exists and is **Active** — do **not** click **Start** (Play)
  20. **Do not** Trash Dataset, trash the campaign, or delete the Setup phone inside 1.1 — leave them for suite cleanup after **all** tests in this plan pass (1.1 and 1.2)
- **Suite cleanup (`afterAll` — only if 1.1 and 1.2 both passed; skip if `suiteFailed`):**
  1. **While `canonical` campaign still exists:** Campaigns → **Controls** → **List Manager** → **Trash Dataset** only for Dataset Name = `previewAssumptions().datasetUploadName` — expected: confirm accepted (if shown); that dataset row gone or already absent (no-op). Close List Manager
  2. Unmap General `#callerid` to `- None -` → **Save** → **Trash Campaign** via row **Controls** only when **Name** exactly matches `canonical` — expected: `confirm()` accepted; row gone from `#initiativestable`. Safety-sweep leftover automation prefix rows the same way (legacy + current `PW*` prefixes, or shared helper — see Cleanup contract above)
  3. **Then** Setup → Campaign Settings → **Phone Numbers** — find the row matching **current** `AXP_PREVIEW_PHONE_NUMBER` only — use that row’s **Controls** to delete — expected: env phone row gone; **no** other CLI deleted. If the env number is already absent, skip phone delete (do not fail cleanup solely for a missing phone after campaign trash)
  4. If delete/`trashcli` returns **ghost `inuse`** naming `PW*` campaign(s): recreate exact missing name(s) if absent from list → unmap → Save → trash → **retry** phone delete once. Never act on non-`PW*` / shared lab names
- **Assertions:**
  - List row **Name** equals `canonical` (uppercase display) through verify (steps 18–19)
  - **Campaign Type** reflects Preview (e.g. contains `Preview`)
  - After reopen: `#dialertype` Preview; `#initiativetimezone` matches `AXP_PREVIEW_TIMEZONE`; all weekday checkboxes checked with start **00:00** and end **23:59**; `#InfinityQueueId` label = `AXP_PREVIEW_QUEUE1` (not `AXP_PREVIEW_QUEUE2`); **General** `#callerid` matches `AXP_PREVIEW_PHONE_NUMBER` (digits-normalized compare). CLI Rotation is not asserted
  - List Manager: dataset name = `previewAssumptions().datasetUploadName`; status **Active**
  - Setup phone: env number present in `#phonenumbertable` after step 11 (reuse or newly saved)
  - Pre-create trash (step 4) ran **only** when a leftover row name exactly matched `canonical`
  - **Suite cleanup is not part of 1.1:** dataset purge → campaign trash → env phone only in `afterAll` when **all** tests in this file passed
- **Edge cases considered:**
  - Refuse trash if row name ≠ `canonical` even if similar (prefix/case collision) — use exact match helper for **step 4** (setup leftover) and for **`afterAll` campaign trash** (not step 20)
  - **`createCampaign` success wait:** Create shows a status flash whose text includes the campaign name **and** the Campaigns list Name cell for the same name — both match a combined toast/row locator. Using `.or(toast, row)` then a single visibility assertion hits Playwright **strict mode**. Prefer `expect.poll` / separate counts: success if flash **or** row is present; then search/assert the row alone
  - **Naming collisions:** Do not default to shared lab leftovers (e.g. historical `VJ1PREVIEW`). Resolve via `previewAssumptions().canonicalCampaignName` → `AXP_PREVIEW_CAMPAIGN_NAME` or empty → `PW Auto Canon <automationRunStamp()>` (`AXP_RUN_STAMP` to pin). Exact-name trash/create only on that automation-owned name
  - Failed or interrupted 1.1/1.2 → **skip entire `afterAll`**; leftover canonical row is cleaned by step 4 on the next run; leftover env phone is reused via reuse-if-present; leftover `datasetUploadName` may be re-uploaded / re-Activated next run
  - Dataset row already absent at cleanup → no-op (do not fail `afterAll` solely for missing dataset)
  - Never Trash Dataset for names other than `previewAssumptions().datasetUploadName` on the canonical campaign
  - `AXP_PREVIEW_QUEUE1` missing from dropdown → fail with env key hint (lab queue sync / **wrong subtenant login**); do not substitute `AXP_PREVIEW_QUEUE2`
  - Dialer change recycle dialog must be **accepted** or Save is a no-op
  - Upload header mismatch on CSV → align fixture with **Get Upload Template**; default `DS_WithoutTZ.csv` headers `Name,PhoneNumber,Email`
  - Duplicate Setup phone → reuse-if-present for the **current** env number only (do not Add a second copy). A **replaced** previous lab CLI may still appear in `#phonenumbertable`; do not map or require that old row — match `AXP_PREVIEW_PHONE_NUMBER` from this run’s env
  - Phone add last-run timeout: calling `window.savephonenumber()` without a visible `#addphonenumberModal` (or clicking a non-phone Save on `settings.php`) does not insert a row — wait for modal, fill modal input, click **modal** Save, then wait for modal hide + table Search
  - Phone input `maxlength=16`; HTML5 `required`; placeholder on the input is illustrative only — always type from env
  - Campaign Manager tab clicks may need DOM `evaluate` click (iframe viewport) per existing POM
  - Dataset already present with the same `datasetUploadName` from a prior run — upload may append/replace per lab rules; assert final row Active or document overwrite behavior in test comments; suite `afterAll` Trash Dataset clears the automation-named row when the whole file passed. Do not treat shared lab list names as the default target

### Scenario 1.2 — Negative guard: refuse trash on non-canonical names

- **Priority:** P1
- **Tags:** @regression
- **Surface:** Admin
- **Preconditions:** Campaigns list visible; at least one row whose name ≠ `previewAssumptions().canonicalCampaignName` (e.g. disposable `PW Auto` + stamp automation row)
- **Steps:**
  1. Locate a non-canonical campaign row by name
  2. Attempt trash only via automation guard that compares name to `canonicalCampaignName` — expected: **no** click on **Trash Campaign**; helper throws or returns false when name ≠ canonical
- **Assertions:**
  - Non-canonical row remains in list
- **Edge cases considered:**
  - Documents safety contract for Generator — mirror `trashCampaignIfPrefix` but with **exact canonical** match instead of prefix

## Not covered (and why)

- **Subtenant 2** Preview Admin / `AXP_PREVIEW_QUEUE2` mapping — later suite; this plan is **subtenant 1** + `AXP_PREVIEW_QUEUE1` only
- **Start** campaign (Play) — explicitly out of scope here; disposable Start/Pause owned by [`specs/agent/preview/offer-and-handle.md`](../../agent/preview/offer-and-handle.md) (do not Start canonical from Agent v1 either unless a future plan owns Pause)
- Agent desktop / call proof — [`specs/agent/preview/`](../../agent/preview/)
- Disposable `PW Auto` + `newAutomationNameStamp()` flows — covered in [campaign-administration.md](./campaign-administration.md)
- Account-level Setup **Time Zone** (`#seltimezone`) — not campaign timezone
- Infinity queue / agent provisioning (guide Steps 1–2) — assumed pre-done on subtenant 1
- Trash Dataset for names **other than** `previewAssumptions().datasetUploadName` / unrelated lab lists — never; suite `afterAll` purges only the env/helper dataset display name on the canonical campaign
- Emptying ContactSPACE recycle/bin beyond List Manager **Trash Dataset** — not required unless a mandatory second step is observed live
- Prefix `PW Auto` disposable campaign trash + `${campaignName} LIST` dataset purge — owned by [campaign-administration.md](./campaign-administration.md) file `afterAll`, not this plan
- CLI Rotation / `#climanager` — out of scope; campaign CLI is General `#callerid` only
- Deleting Setup phones **other than** current `AXP_PREVIEW_PHONE_NUMBER` — never
- Suite cleanup when **any** test in this plan failed or the run was interrupted — **skip entire `afterAll`**; leftover campaign is handled by 1.1 step 4 next run; leftover env phone by reuse-if-present; leftover dataset by next-run upload/Activate. Do not trash/delete in `finally` / `afterEach`

## Appendix — Env traceability

| Step | Env keys / helpers |
| --- | --- |
| Auth / URL (subtenant 1) | `AXP_ADMIN_URL`, `AXP_USERNAME`, `AXP_PASSWORD` — username must be subtenant 1 |
| Canonical name | `AXP_PREVIEW_CAMPAIGN_NAME` → `previewAssumptions().canonicalCampaignName`; empty → `PW Auto Canon <automationRunStamp()>` (pin with `AXP_RUN_STAMP`) |
| Queue (subtenant 1) | `AXP_PREVIEW_QUEUE1` — lab queue label (unchanged by naming contract); do not map `AXP_PREVIEW_QUEUE2` here |
| Timezone | `AXP_PREVIEW_TIMEZONE` |
| Phone / CLI | `AXP_PREVIEW_PHONE_NUMBER` — **current** env at run time (lab CLI was replaced; never hardcode digits) |
| Dataset file | `AXP_PREVIEW_DATASET_PATH` → `datasetPath` |
| Dataset display name | `AXP_PREVIEW_DATASET_UPLOAD_NAME` → `previewAssumptions().datasetUploadName`; empty → `PW Auto Data <same run stamp>` |

## Appendix — Generator `afterAll` contract (this file)

1. `afterEach`: set `suiteFailed` when status is not `passed` / `skipped`
2. `afterAll`: if `suiteFailed` → **return immediately** (no dataset purge, no campaign trash, no phone delete)
3. Else, while canonical campaign still exists: List Manager → **Trash Dataset** only for Dataset Name = `previewAssumptions().datasetUploadName` (absent = no-op) → close List Manager → unmap `#callerid` to `- None -` → **Save** → exact-name **Trash Campaign**
4. Prefix safety sweep: unmap → Save → trash for leftover rows matching **legacy + current** automation prefixes (`PW PREVIEW` / `PW-Preview`, `PW Auto`, Predictive, Timed Preview — or shared helper used by `tests/admin/lab-cleanup-automation-leftovers.spec.ts`). Never non-`PW*`
5. Setup phone delete **LAST** for current `AXP_PREVIEW_PHONE_NUMBER` only. On `trashcli` / `inuse` naming `PW*` campaigns: if row missing → recreate exact name → unmap → Save → trash; then retry phone delete once
6. Scenarios must not purge datasets mid-test; only this `afterAll`. Never Start/Play

## Appendix — Planner exploration notes (2026-12-13; cleanup policy refreshed 2026-12-20; naming contract 2026-12-22; ghost-inuse contract 2026-12-23)

- **Opening hours 24h:** No “24hr” or “Copy schedule” control in `#openinghours`; use seven day checkboxes plus `#<day>start` / `#<day>end` selects (end range ends at **23:59**, 49 half-hour slots).
- **Trash Campaign:** Always **unmap `#callerid` → Save** before `trashinitiative(<id>)` → single browser `confirm()` with message *Are you sure you would like to send this Campaign to the trash?* (dismiss = cancel). **Setup leftover** at **start** of 1.1 (step 4, exact name only, unmap first). **Suite cleanup** in **`afterAll` after 1.1 and 1.2 both pass**: (1) List Manager **Trash Dataset** for `previewAssumptions().datasetUploadName` while campaign exists, (2) unmap `#callerid` → Save → trash campaign (+ legacy/current `PW*` prefix safety sweep), (3) env Setup phone last with ghost-`inuse` recreate→unmap→trash→retry. Do **not** trash dataset/campaign/phone at the end of 1.1. Observed failure mode (2026-12-22): campaign already trashed without unmap → list empty for that name → `trashcli` still reports ghost `inuse` → phone delete blocked until recreate exact name → unmap → trash.

- **Trash Dataset (Generator orientation):** List Manager `#datasetFrame` datasets table → row **Controls** → **Trash Dataset**; accept confirm if shown; absent row = no-op. Must run **before** `trashinitiative` so the campaign still exists to open List Manager. Live browser re-snapshot was optional for this refresh; prefer role/text locators on the matching dataset row.
- **Subtenant 1:** `#InfinityQueueId` options are party-scoped. `AXP_USERNAME` on subtenant 1 is required so `AXP_PREVIEW_QUEUE1` appears. Subtenant 2 is not this suite.
- **Setup phone Save (live inspect, no submit):** `#add_manual_phone_number` → `#addphonenumberModal` → fill `phone_numbers[]` → footer **Save** `onclick="savephonenumber()"` (green `btn-green`, **no id**). `window.addphonenumber` / `window.savephonenumber` exist on `settings.php`. **Do not** use an unscoped Save: the same document exposes `saveInitiativeSettings`, `savesoftwarerel`, `savetimezone`, `saveavayainfinitysettings`, `savepause`, `savecj`, `saveftp`. Last generated-run timeout: modal was **not** in the failure snapshot and `#phonenumbertable` did not gain a row after `savephonenumber()` — wait for modal visible, click **modal** Save, wait for hide, then DataTables Search.
- **Naming:** Campaign/dataset display names are automation-owned (`PW Auto Canon…` / `PW Auto Data…` when env empty). Do not default plans or tests to shared lab labels. Queue env values stay lab-specific labels.
- **Lab blockers observed during explore:** Align `.env` `AXP_PREVIEW_QUEUE1` with the visible `#InfinityQueueId` labels for **subtenant 1** (or complete Infinity→ContactSPACE sync / re-open Campaign Manager). Do not paste queue labels, emails, or hosts into this plan.