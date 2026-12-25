# Test Plan backlog: ContactSPACE Admin UI (candidates)

**Target surface:** Admin (ContactSPACE iframe)  
**URLs:** from env (`AXP_ADMIN_URL`); credentials `AXP_USERNAME` / `AXP_PASSWORD`  
**Seed:** tests/seed.spec.ts  
**Date:** 2026-12-20  
**Related:** `specs/admin/contactspace-outreach-admin.md`, `specs/admin/preview/*`, `specs/admin/infinity-admin-shell.md`, **`specs/admin/data/data-management.md`** (Ch.4 Data Management — detailed scenarios for B.4 / B.6 / B.10 / B.11 / B.14), **[`administering-outbound-scenarios.md`](./administering-outbound-scenarios.md)** (full-guide catalog `G1`–`G14`)  
**Live explore:** Outbound Campaigns embed — 17 sidebar leaves (no extra groups, no 404s); Campaign Manager Dialer Type options confirmed on edit-without-save

### Backlog `B.*` → full-guide `G.*` (where clear)

| Backlog | Guide catalog | Guide section (approx) |
| --- | --- | --- |
| **B.1** Predictive disposable | **G1.9** | Editing Campaigns → Predictive Dialer (~p.29) + Infinity TAB |
| **B.2** Timed Preview disposable | **G1.7** (+ **G1.8** Recall) | Timed Preview (~p.23–28) |
| **B.3** Interface Editor Publish | *(not a G TOC row; Setup)* | Keep backlog; adjacent to G1 Outcomes / G1.12 |
| **B.4** Import & Export Activate | **G5.1**, **G10.3** → **D.1.1–D.1.3** | Pulling data / ops Activate (~p.137) |
| **B.5** Outbound Reporting run | **G13.6** | Scheduling Reports adjacent / Reporting menu |
| **B.6** Internal DNC | **G7.1–G7.7** → **D.5.*** | Internal DNC (~p.117–125) |
| **B.7** Predictive AMD / attempts | **G1.10** | Predictive AMD (~p.34–36) |
| **B.8** Compliance Ofcom rules | *(Compliance menu; not G1–G14 TOC)* | Keep backlog → [`compliance/configuration.md`](./compliance/configuration.md) |
| **B.9** Audit Trail | **G8.3** | System Queries → Audit Trail (~p.127) |
| **B.10** Data Load History | **G8.1–G8.2** → **D.6.*** | Data Load History (~p.126) |
| **B.11** Callback Manager search | **G9.2–G9.3** → **D.2.1–D.2.3** | Agent Callbacks (~p.131–133) |
| **B.12** Campaign Display / Pause Reasons | **G11.1** (+ Setup chrome) | Managing Desktop (~p.139) |
| **B.13** Users & Groups read-only | **G11.4** | Security Groups / Users (~p.145) |
| **B.14** Filters + Scheduling | **G6.*** → **D.3.*** / **D.4.*** | Filtering Data (~p.104–116) |
| **B.15** Ofcom dashboard | **G14.4** | Dashboards adjacent |
| **B.16** Preview Recall Rules | **G1.6** | Preview Recall Rules (~p.18) |
| **B.17** KPI Manager | *(Setup KPI; not G TOC)* | Keep backlog → [`setup/kpi-manager.md`](./setup/kpi-manager.md) |
| **B.18** Field Manager / Health Checker discovery | **G3.3**, **G3.4** | Managing Campaigns tools (~p.51–58) |
| **B.19** Email Add Email | *(defer; not voice guide focus)* | Explicitly defer |
| **B.20** Outbound dashboard builder | **G14.1–G14.3** | Monitoring Dashboards (~p.158–162) |

---

## Already covered (summary)

| Area | Plan / tests | What’s proven |
| --- | --- | --- |
| Infinity Admin shell | `infinity-admin-shell.md` → `tests/admin/infinity-admin-shell.spec.ts` | Keycloak Admin login; Voice/Queues chrome; Outbound text link + rail SSO into embed |
| ContactSPACE embed + menu smoke | `contactspace-outreach-admin.md` → `tests/admin/contactspace-outreach-admin.spec.ts` | Embed auth; leave/return; sidebar groups; chrome for Dashboards, Campaigns, Compliance, all Data leaves, Reporting, Users & Groups, Setup (read-only opens) |
| Preview Campaign Admin (disposable) | `preview/campaign-administration.md` → `tests/admin/preview/campaign-administration.spec.ts` | Create Preview campaign; Dialer Type Preview; Infinity `AXP_PREVIEW_QUEUE1`; timezone; Setup phone; `#callerid` map; List Manager upload; suite cleanup dataset→campaign (no phone delete) |
| Preview canonical (automation-owned) | `preview/vj1preview-canonical-configuration.md` → `tests/admin/preview/vj1preview-canonical-configuration.spec.ts` | Exact `previewAssumptions().canonicalCampaignName` leftover-trash + recreate (empty env → `PW Auto Canon <stamp>`); 24h opening hours; dataset Active (`PW Auto Data <stamp>` when env empty); suite cleanup dataset→campaign→phone |

**Menu smoke ≠ functional coverage.** Leaves below already open in 2.x–7.x of the embed plan; backlog items are **beyond chrome** (assertions that prove purpose, with controlled mutation where needed).

## Generator feasibility (current POM)

Assessed against committed page objects / helpers only (no new `.spec.ts` in this pass):

| Layer | What exists today |
| --- | --- |
| Shell / embed | `AdminShellPage`, `OutreachAdminFrame` (`openMenuLeaf`, sidebar groups, nested iframe) |
| Campaigns | `CampaignsPage` — create/search/edit/save/close; prefix + exact trash; List Manager upload / activate / trash-dataset cleanup |
| Campaign Manager | `CampaignManagerFrame` — Dialer / Infinity / Opening Hours / General `#callerid`; **`selectDialerTypePreview()` only** (plain Preview); queue/timezone/CLI by env label |
| Setup | `SetupSettingsPage` — Phone Numbers ensure/delete only (no Pause Reasons / Hide Campaigns yet) |
| Auth / data | `loginToAxp` / `axp-auth.ts`; `previewAssumptions()` / `axp-testdata.ts` (`AXP_PREVIEW_*` only) |
| Not present | Dedicated POMs for Interface Editor, Import & Export, Reporting, Internal DNC, Compliance body, Audit Trail, KPI Manager, Users & Groups, Filters/Scheduling, Dashboards beyond nav |

**Dialer Type readiness:** `#dialertype` + Preview select/save/confirm recycle already proven. Predictive / Timed Preview / Recall Rules need a small generic `selectDialerTypeByLabel(...)` (or sibling helpers) — **not** a new Campaigns stack. Live options (Planner): Preview (1), Preview - Using Dialer Recall Rules (8), Timed Preview (2), Timed Preview - Using Dialer Recall Rules (9), Predictive (3); Agentless absent.

**P0 snapshot**

| ID | Scenario | POM ready? | Effort |
| --- | --- | --- | --- |
| B.1 | Predictive campaign Admin (disposable) | **partial** | **S** |
| B.2 | Timed Preview campaign Admin (disposable) | **partial** | **S** |
| B.3 | Interface Editor — Publish | **no** | **M** |
| B.4 | Import & Export verify / Activate | **no** | **M** |
| B.5 | Outbound Reporting — run one report | **no** | **M** |
| B.6 | Internal DNC — template + add/search | **no** | **M** |

**Confirmed next ONE plan:** still **`specs/admin/predictive/campaign-administration.md` (B.1 / catalog G1.9)**. Highest reuse of Preview Campaign Admin POM (`CampaignsPage` / `CampaignManagerFrame` / List Manager cleanup / suite `afterAll` contract). Only thin gaps: dialer-type label helper + predictive env keys in `.env.example` / `axp-testdata` (do not invent values). B.3 Publish is the best second plan if Agent Outreach readiness beats dial-mode breadth. Full-guide next-5: see `administering-outbound-scenarios.md` (G1.9 → G1.7 → D.1.1 → G13.6 → D.5.1).

### Live menu inventory (unchanged vs smoke plan)

| Group | Leaf | Shell | Nested | Notes for backlog |
| --- | --- | --- | --- | --- |
| Dashboards | Outbound | `cs-dashboards.html` | `admin_nomenu/` | Agent/call tiles; custom dashboard builder (mutating) |
| Dashboards | Ofcom Compliance | `cs-dashboard-ofcom.html` | `dashboards/ofcom.php` | Predictive UK metrics; read-only |
| *(top)* | Campaigns | `cs-campaigns.html` | `initiatives.php` | Add / Add Email / List Manager; hidden DOM mentions Field Manager, Health Checker, Contact Strategy |
| *(top)* | Compliance | `cs-compliance.html` | *(none)* | Tabs Configuration / Marketplace / Adherence / Log; Mark compliant |
| Data | Import & Export | `cs-data-import-export.html` | `dataimportexportmanager.php` | Guide §4.3 activate path |
| Data | Callback Manager | `cs-data-callback-manager.html` | `datacallbackmanager.php` | Search low-risk; bulk assign high-risk |
| Data | Filters | `cs-data-filters.html` | `datatargetfilters.php` | Empty in explored lab |
| Data | Scheduling | `cs-data-scheduling.html` | `datatargetfilterstime.php` | Empty in explored lab |
| Data | Internal DNC | `cs-data-dnc.html` | `internaldncregister.php` | Upload / Add / template / export |
| Data | Data Load History | `cs-data-data-load-history.html` | `dataloadhistory.php` | Read-only history |
| Reporting | Agent Reporting | `cs-reporting-agent.html` | `reportsagent2_new.php` | Run + export |
| Reporting | Outbound Reporting | `cs-reporting-outbound.html` | `reportsoutbound.php` | Includes Ofcom Compliance Report |
| Users & Groups | Users & Groups | `cs-users-users-groups.html` | `usersandgroups.php` | Under `#sidebarEmail` |
| Setup | Campaign Settings | `cs-setup-settings.html` | `settings.php` | Phone already automated; Pause Reasons / Display / Hide Campaigns next; **do not** click Buy Licenses / Call Credit / Stripe |
| Setup | KPI Manager | `cs-setup-kpis.html` | `initiativekpis.php` | Save + Delete present |
| Setup | Audit Trail | `cs-setup-audit-trail.html` | `audittrail.php` | Read-only search |
| Setup | Interface Editor | `cs-interface-manager.html` | `interfaces.php` | Guide §4.4 Publish Interface (row edit → Publish) |

**Dialer Type options (live, Campaign Manager → Dialer → `#dialertype`):** Preview (1), Preview - Using Dialer Recall Rules (8), Timed Preview (2), Timed Preview - Using Dialer Recall Rules (9), Predictive (3). **Agentless not present** in the select.

---

## Candidate scenarios (prioritized)

### P0 — Highest value next Admin functional coverage

### Scenario B.1 — Predictive campaign Admin configuration (disposable)

- **Priority:** P0
- **Tags:** @smoke @regression @critical
- **Surface:** Admin
- **Why:** Design-hub / E2E next dial mode after Preview; Dialer Type **Predictive** confirmed live; reuses Campaign Manager + Infinity queue + cleanup patterns from Preview plans; unlocks meaningful Ofcom dashboard/report data later
- **POM ready?** partial
- **Reuse:** `AdminShellPage`, `OutreachAdminFrame`, `CampaignsPage` (create/search/save/close; prefix trash; List Manager upload/activate/trash-dataset), `CampaignManagerFrame` (Dialer/Infinity/Opening Hours/General `#callerid`; `selectInfinityQueue`, timezone, caller ID), `SetupSettingsPage` (phone ensure if CLI mapped), `loginToAxp` / Preview cleanup `afterAll` patterns, `sanitizeCampaignName` / prefix helpers in `axp-testdata.ts`
- **Missing:** Generic `selectDialerTypeByLabel('Predictive')` (or `selectDialerTypePredictive`) — today only `selectDialerTypePreview()`; predictive env keys e.g. `AXP_PREDICTIVE_CAMPAIGN_PREFIX` / `AXP_PREDICTIVE_QUEUE1` (+ optional dataset path) in `.env.example` + `predictiveAssumptions()` (or documented reuse of Preview queue/phone once product confirms); do not invent values
- **Effort:** S
- **Preconditions / env:** Seed Admin; Outbound embed access; new env keys suggested (do not invent values in tests): e.g. `AXP_PREDICTIVE_CAMPAIGN_PREFIX` (default `PW Predictive`), `AXP_PREDICTIVE_QUEUE1` (or reuse a documented predictive queue key once product confirms), fixture path if list upload included; **subtenant 1** login only
- **Rough steps:**
  1. Login Admin → Outbound Campaigns → Campaigns
  2. Add disposable campaign named from predictive prefix
  3. Edit → Dialer → set **Dialer Type** = Predictive → Save (accept recycle confirm if shown)
  4. Avaya Infinity → associate lab predictive queue from env
  5. Optionally map `#callerid` from env phone (reuse Preview phone key only if product agrees shared CLI; else dedicated key)
  6. Optionally List Manager upload automation-named dataset
  7. Close; assert list **Campaign Type** reflects Predictive
  8. Suite `afterAll` (pass-only): Trash Dataset → unmap → trash prefix campaigns — **no Start**
- **Assertions:** Dialer Type persisted as Predictive; Infinity queue option matches env; list type not Preview; no Keycloak re-challenge
- **Mutating?** yes (create/save; suite cleanup required)
- **Suggested folder:** `specs/admin/predictive/`
- **Depends on:** Preview POMs (`CampaignsPage` / Campaign Manager); embed smoke green

### Scenario B.2 — Timed Preview campaign Admin configuration (disposable)

- **Priority:** P0
- **Tags:** @regression @critical
- **Surface:** Admin
- **Why:** Second live dial-mode gap; Timed Preview (and optional Recall Rules variant) present in `#dialertype`; distinct from plain Preview already automated
- **POM ready?** partial
- **Reuse:** Same stack as B.1 / Preview — `CampaignsPage`, `CampaignManagerFrame` (`#dialertype`, queue, timezone, cleanup), `OutreachAdminFrame`, auth helpers
- **Missing:** Dialer-type-by-label helper for **Timed Preview** (and optional Recall Rules = 9); env prefix e.g. `AXP_TIMED_PREVIEW_CAMPAIGN_PREFIX`; document whether `AXP_PREVIEW_QUEUE1` / phone/timezone are valid or need dedicated keys
- **Effort:** S
- **Preconditions / env:** Prefix env e.g. `AXP_TIMED_PREVIEW_CAMPAIGN_PREFIX` (default `PW TimedPreview`); queue/timezone/phone via `AXP_*` (document whether Preview queue1 is valid or needs a dedicated queue)
- **Rough steps:**
  1. Open Campaigns in embed
  2. Create disposable campaign
  3. Set Dialer Type = **Timed Preview** (primary; optional second scenario for Recall Rules = 9)
  4. Set Opening Hours timezone from env; associate Infinity queue from env
  5. Save / reopen; assert type + dialer persistence
  6. Suite cleanup prefix campaigns (+ datasets if uploaded)
- **Assertions:** Campaign Type / Dialer Type show Timed Preview; queue label from env; no Start
- **Mutating?** yes
- **Suggested folder:** `specs/admin/timed-preview/` (or `specs/admin/preview/` sibling plan if team prefers one dial-mode tree)
- **Depends on:** B.1 patterns / Preview POM reuse

### Scenario B.3 — Interface Editor — Publish Infinity Outreach Interface (guide §4.4)

- **Priority:** P0
- **Tags:** @smoke @critical
- **Surface:** Admin
- **Why:** Config guide §4.4 is the missing Admin step before Agent Outreach UI works; smoke only opened the list; Publish is ContactSPACE-native and high solution value
- **POM ready?** no
- **Reuse:** `OutreachAdminFrame.openMenuLeaf` (`cs-interface-manager.html`); campaign name from `AXP_PREVIEW_CAMPAIGN_NAME` / predictive prefix after B.1 or Preview canonical
- **Missing:** New `InterfaceEditorPage` (or Setup sibling) — row search by env campaign, Edit/Controls, Publish Interface, Published column assert; confirm live control labels; no env keys beyond existing campaign name
- **Effort:** M
- **Preconditions / env:** A known campaign interface row exists for an automation or lab campaign (from Preview canonical or B.1). Prefer disposable campaign name from env prefix so Publish can be verified without touching unrelated interfaces
- **Rough steps:**
  1. Setup → Interface Editor (`cs-interface-manager.html` / `interfaces.php`)
  2. Locate row for env campaign name (search if present)
  3. Open Edit / Controls for that row
  4. Click **Publish Interface** (guide wording; confirm live control label)
  5. Update / Save if required
  6. Assert **Published** column / status for that row
  7. Avoid publishing unrelated campaigns
- **Assertions:** Target row Published state true/updated; no payment / Stripe controls touched
- **Mutating?** yes (publish state) — scope to automation-named campaign only
- **Suggested folder:** `specs/admin/setup/` or extend `contactspace-outreach-admin` only if kept non-mutating; prefer dedicated plan
- **Depends on:** Existing campaign with interface row (Preview canonical or B.1)

### Scenario B.4 — Data → Import & Export verify / Activate (guide §4.3)

- **Priority:** P0
- **Tags:** @regression @critical
- **Surface:** Admin
- **Why:** Guide §4.3 path is explicitly out of Preview 2.4; proves dataset visibility outside List Manager modal; Activate under Controls is a distinct surface
- **Detailed plan:** [`specs/admin/data/data-management.md`](./data/data-management.md) — scenarios **D.1.1–D.1.3** (search/status/Activate); further Import & Export coverage D.1.4–D.1.19
- **POM ready?** no
- **Reuse:** `OutreachAdminFrame` Data leaf nav; dataset display naming from `CampaignsPage.automationListDatasetName` / `AXP_PREVIEW_DATASET_UPLOAD_NAME`; List Manager activate patterns as reference only (different surface)
- **Missing:** New `ImportExportPage` — find dataset row, Active/Inactive/Hidden filters, Controls Activate, safe cleanup coordination with Preview suite ownership
- **Effort:** M
- **Preconditions / env:** Automation dataset already uploaded via List Manager on a prefix/canonical campaign (`AXP_PREVIEW_*` or predictive prefix); name from env
- **Rough steps:**
  1. Data → Import & Export
  2. Find dataset by env display name
  3. Assert record counts / Active-Inactive-Hidden filters behave
  4. Activate via Controls if not already Active (automation name only)
  5. Cross-check Data Load History optional
  6. Cleanup: deactivate or Trash Dataset only for automation-named row (coordinate with Preview suite ownership)
- **Assertions:** Dataset row visible; status Active when asserted; no unrelated datasets mutated
- **Mutating?** yes if Activate / upload; read-only verify variant is lower risk
- **Suggested folder:** `specs/admin/data/`
- **Depends on:** Preview List Manager upload or B.1 upload

### Scenario B.5 — Outbound Reporting — run one report (Ofcom or Dialer)

- **Priority:** P0
- **Tags:** @smoke @regression
- **Surface:** Admin
- **Why:** Reporting smoke only opens pages; running a report is high-value, low mutation, and Ofcom report ties to Predictive/compliance Features
- **POM ready?** no
- **Reuse:** `OutreachAdminFrame.openMenuLeaf` (`cs-reporting-outbound.html`); auth / embed session
- **Missing:** New `OutboundReportingPage` — report picker (Ofcom / Dialer), date/campaign filters, Run/Show, results chrome locators; no new secrets (empty-results OK)
- **Effort:** M
- **Preconditions / env:** Admin access; date range = “today” or lab-safe window (no hardcoded campaign names required for empty-results OK path)
- **Rough steps:**
  1. Reporting → Outbound Reporting
  2. Select **Ofcom Compliance Report (UK)** or **Dialer** report
  3. Set date/campaign filters if required (prefer “all” / empty-safe)
  4. Run / Show report
  5. Assert results table chrome (columns) — empty data allowed if lab quiet
  6. Optional: Excel/PDF export button visible (do not require file content assert in v1)
- **Assertions:** Report results region visible; no error dialog; still authenticated in embed
- **Mutating?** no (export optional)
- **Suggested folder:** `specs/admin/reporting/`
- **Depends on:** Embed Reporting chrome (5.1)

### Scenario B.6 — Internal DNC — template download + disposable add/search

- **Priority:** P0
- **Tags:** @regression
- **Surface:** Admin
- **Why:** Excel/E2E maps DNC heavily; smoke is open-only; Admin-automatable with cleanup; ContactSPACE-native Compliance-adjacent data
- **Detailed plan:** [`specs/admin/data/data-management.md`](./data/data-management.md) — scenarios **D.5.1–D.5.7**
- **POM ready?** no
- **Reuse:** `OutreachAdminFrame` Data → Internal DNC nav; optional disposable campaign from Preview/B.1 prefix helpers
- **Missing:** New `InternalDncPage` — template download, add/search/delete scoped to automation number; env key `AXP_DNC_TEST_NUMBER` (never hardcode)
- **Effort:** M
- **Preconditions / env:** Disposable phone value from env e.g. `AXP_DNC_TEST_NUMBER` (never hardcode); optional campaign association from prefix campaign
- **Rough steps:**
  1. Data → Internal DNC
  2. Download DNC Template — assert download/trigger
  3. Add env test number (or upload small fixture) scoped to automation campaign if UI requires
  4. Search and assert row
  5. Export-all optional
  6. Cleanup: remove/delete the same test number only
- **Assertions:** Row for env number present after add; absent after cleanup
- **Mutating?** yes
- **Suggested folder:** `specs/admin/data/`
- **Depends on:** Data menu smoke; optional disposable campaign

---

### P1 — Strong Admin depth / medium urgency

### Scenario B.7 — Dialer AMD / abandon message + attempt limits (disposable Predictive)

- **Priority:** P1
- **Tags:** @regression
- **Surface:** Admin
- **Why:** Live Dialer pane exposes AMD/abandon announcement select and attempt/outcome controls; Admin config half of Excel AMD/abandon cases (Agent/PSTN proof deferred)
- **POM ready?** partial
- **Reuse:** `CampaignManagerFrame.openDialerTab` / `dialerPane`; B.1 disposable Predictive create/save/cleanup via `CampaignsPage`
- **Missing:** Locators + set/assert helpers for AMD/abandon announcement selects and attempt/outcome fields (label-pattern matching, not lab-specific names); no new env secrets beyond B.1
- **Effort:** M
- **Preconditions / env:** Disposable Predictive campaign (B.1); do not Start
- **Rough steps:**
  1. Open Campaign Manager → Dialer on disposable Predictive campaign
  2. Select a built-in Abandon or AMD announcement from the list (document option by label pattern, not lab-specific name)
  3. Set overall / per-outcome attempt fields to known safe values
  4. Save; reopen; assert persistence
  5. Suite cleanup trashes campaign
- **Assertions:** Selected announcement + attempt values persist
- **Mutating?** yes
- **Suggested folder:** `specs/admin/predictive/`
- **Depends on:** B.1

### Scenario B.8 — Compliance Configuration — read Ofcom rules + safe status assert

- **Priority:** P1
- **Tags:** @regression
- **Surface:** Admin
- **Why:** Compliance shell smoke exists; Configuration shows OFCOM-CONNECT / ABANDON / CLI / RING and Mark compliant controls — functional assert without flipping shared campaigns unless disposable
- **Detailed plan:** [`specs/admin/compliance/configuration.md`](./compliance/configuration.md) — scenarios **1.1–1.3** (read-only); **1.4** Mark compliant Deferred/gated
- **POM ready?** no
- **Reuse:** `OutreachAdminFrame.complianceNavLink` / open Compliance shell (no nested iframe); optional B.1 disposable campaign name for Mark path
- **Missing:** New `CompliancePage` — Configuration tab, Ofcom rule id asserts, table chrome, optional Mark compliant + reverse on disposable only; tab body re-verify for Marketplace / Adherence / Log
- **Effort:** S (read-only v1) / M (optional Mark)
- **Preconditions / env:** Prefer read-only first; if Mark compliant tested, use disposable Predictive campaign only
- **Rough steps:**
  1. Open Compliance (shell, no nested iframe)
  2. Assert Configuration tab and four Ofcom rule identifiers visible
  3. Assert campaign compliance table chrome
  4. Optional mutating: Mark compliant on disposable campaign → assert → reverse
  5. Spot-check Marketplace / Adherence / Log tabs load distinct content (prior explore did not fully switch bodies — re-verify)
- **Assertions:** Rule ids visible; tab content changes when switched; no shared-lab Mark unless disposable
- **Mutating?** no (read-only v1) / yes (optional Mark)
- **Suggested folder:** `specs/admin/compliance/`
- **Depends on:** Embed 3.2; optional B.1

### Scenario B.9 — Audit Trail — filter by automation campaign

- **Priority:** P1
- **Tags:** @regression
- **Surface:** Admin
- **Why:** Read-only, proves admin activity logging after Preview/Predictive mutations; weak Excel mapping today
- **POM ready?** no
- **Reuse:** `OutreachAdminFrame` Setup → Audit Trail nav; env campaign prefix / `AXP_PREVIEW_*` names
- **Missing:** New `AuditTrailPage` — search/filter, column chrome, row assert when prior mutation exists
- **Effort:** S
- **Preconditions / env:** Recent automation campaign name from env prefix (after a create/save run)
- **Rough steps:**
  1. Setup → Audit Trail
  2. Search/filter by env campaign name
  3. Assert columns User / Module / Campaign / Details / Action Date Time
  4. Assert at least one row when prior suite mutated that campaign; else soft-assert chrome only
- **Assertions:** Table chrome; filtered rows scoped to campaign when data exists
- **Mutating?** no
- **Suggested folder:** `specs/admin/setup/`
- **Depends on:** Any mutating Preview/Predictive run

### Scenario B.10 — Data Load History — assert load row after automation upload

- **Priority:** P1
- **Tags:** @regression
- **Surface:** Admin
- **Why:** Read-only companion to List Manager / Import & Export; closes guide §4.2–4.3 loop
- **Detailed plan:** [`specs/admin/data/data-management.md`](./data/data-management.md) — scenarios **D.6.1–D.6.2**
- **POM ready?** no
- **Reuse:** `OutreachAdminFrame` Data Load History nav; `AXP_PREVIEW_DATASET_UPLOAD_NAME` / automation list name + campaign from env
- **Missing:** New `DataLoadHistoryPage` — filter by campaign/dataset, column chrome, non-zero manual load when upload exists
- **Effort:** S
- **Preconditions / env:** Dataset name from `AXP_PREVIEW_DATASET_UPLOAD_NAME` or automation list name; campaign from env
- **Rough steps:**
  1. Data → Data Load History
  2. Search/filter by campaign or dataset from env
  3. Assert columns Campaign / Data Set / Manually Loaded / API Loaded / Total
  4. Assert non-zero manual load when prior upload exists
- **Assertions:** Matching history row when data present; chrome always
- **Mutating?** no
- **Suggested folder:** `specs/admin/data/`
- **Depends on:** Preview 2.4 or B.4 upload

### Scenario B.11 — Callback Manager — search / export (non-bulk)

- **Priority:** P1
- **Tags:** @regression
- **Surface:** Admin
- **Why:** Excel maps callbacks; smoke only; search/export is Admin-safe; Assign / Bulk Set deferred
- **Detailed plan:** [`specs/admin/data/data-management.md`](./data/data-management.md) — scenarios **D.2.1–D.2.3** (chrome/search/export); bulk/reassign **D.2.4–D.2.6** remain P2/deferred
- **POM ready?** no
- **Reuse:** `OutreachAdminFrame` Callback Manager nav; optional `AXP_PREVIEW_USER1` / campaign env for filters
- **Missing:** New `CallbackManagerPage` — campaign/user filters, Search / Missing Callback Finder, results + Export chrome (no Assign/Bulk)
- **Effort:** S
- **Preconditions / env:** Optional campaign/user pickers — use env Preview user/campaign if required for search; empty results OK
- **Rough steps:**
  1. Data → Callback Manager
  2. Select campaign/user filters from env when needed
  3. Search Callback / Missing Callback Finder
  4. Assert results chrome; Export to Excel control visible
  5. Do **not** Assign / Bulk Set / Change Dates in v1
- **Assertions:** Search completes without error; table/export chrome present
- **Mutating?** no (v1)
- **Suggested folder:** `specs/admin/data/`
- **Depends on:** Data menu smoke

### Scenario B.12 — Setup Campaign Settings beyond phone (Pause Reasons / Campaign Display)

- **Priority:** P1
- **Tags:** @regression
- **Surface:** Admin
- **Why:** Phone Numbers already automated; Pause Reasons and Hide Campaigns / Display shuttle observed live; account Time Zone mutation stays deferred
- **POM ready?** partial
- **Reuse:** `SetupSettingsPage.openCampaignSettings` / nested settings frame; automation prefix campaign names for optional hide-restore
- **Missing:** Pause Reasons pane helpers; Campaign Display / Hide Campaigns shuttle open + hide/restore only for prefix campaigns; never payment controls
- **Effort:** M
- **Preconditions / env:** Non-destructive preferred — assert chrome + optional hide/show of automation-named campaign only
- **Rough steps:**
  1. Setup → Campaign Settings
  2. Open Pause Reasons — assert list/chrome (no delete of lab defaults)
  3. Open Campaign Display / Hide Campaigns shuttle — assert Visible/Hidden lists
  4. Optional: hide then restore **only** an automation prefix campaign
  5. Never click Buy More Licenses / Call Credit / Stripe
- **Assertions:** Panes load; restore leaves campaign visible again if mutated
- **Mutating?** no / yes (optional hide-restore)
- **Suggested folder:** `specs/admin/setup/`
- **Depends on:** Setup smoke 7.1; Preview phone coverage exists

### Scenario B.13 — Users & Groups — list/search beyond smoke (read-only)

- **Priority:** P1
- **Tags:** @regression
- **Surface:** Admin
- **Why:** Smoke opens page; assert Users / Groups / Security Group sections and find env `AXP_USERNAME` or `AXP_PREVIEW_USER1` without creating users
- **POM ready?** no
- **Reuse:** `OutreachAdminFrame` Users & Groups nav (`#sidebarEmail`); `AXP_USERNAME` / `AXP_PREVIEW_USER1` from env
- **Missing:** New `UsersGroupsPage` — section chrome + search row by env user (read-only; no Add/Save)
- **Effort:** S
- **Preconditions / env:** `AXP_USERNAME` and/or `AXP_PREVIEW_USER1`
- **Rough steps:**
  1. Users & Groups
  2. Assert Users / Groups / Security Group chrome
  3. Search for env user email/username
  4. Assert row visible; do not Add/Save
- **Assertions:** Env user row found; sections visible
- **Mutating?** no
- **Suggested folder:** `specs/admin/users/`
- **Depends on:** Embed 6.1

### Scenario B.14 — Data Filters + Scheduling — create disposable filter window + cleanup

- **Priority:** P1
- **Tags:** @regression
- **Surface:** Admin
- **Why:** Both lists empty in lab — clean baseline for add/remove; Excel maps filters/scheduling; not covered beyond open
- **Detailed plan:** [`specs/admin/data/data-management.md`](./data/data-management.md) — scenarios **D.3.2 / D.4.2 / D.4.4 / D.3.8** (plus D.3.* / D.4.* depth)
- **POM ready?** no
- **Reuse:** `OutreachAdminFrame` Filters / Scheduling nav; disposable campaign from Preview/B.1 `CampaignsPage` create + prefix trash
- **Missing:** New `DataFiltersPage` + `DataSchedulingPage` (or combined Data POM) — add filter/window tied to automation campaign, assert, delete only those rows
- **Effort:** M
- **Preconditions / env:** Disposable campaign; filter name from prefix pattern
- **Rough steps:**
  1. Data → Filters → Add filter tied to automation campaign
  2. Data → Scheduling → Add time window for that filter/campaign
  3. Assert rows present
  4. Delete/cleanup same rows only
- **Assertions:** Rows appear then disappear after cleanup
- **Mutating?** yes
- **Suggested folder:** `specs/admin/data/`
- **Depends on:** Disposable campaign (Preview or B.1)

### Scenario B.15 — Ofcom Compliance dashboard — column/metrics chrome with Predictive context

- **Priority:** P1
- **Tags:** @regression
- **Surface:** Admin
- **Why:** Smoke opens Ofcom dashboard; deeper assert of Campaign / Abandon rate / Connect / Ring PASS-FAIL columns; meaningful when Predictive campaigns exist
- **POM ready?** no
- **Reuse:** `OutreachAdminFrame` Dashboards → Ofcom Compliance (`cs-dashboard-ofcom.html` + nested frame); optional predictive campaign name from env after B.1
- **Missing:** New `OfcomDashboardPage` (or dashboard helpers) — realtime column chrome; optional row match by env campaign
- **Effort:** S
- **Preconditions / env:** Optional Predictive campaign present (paused OK); read-only
- **Rough steps:**
  1. Dashboards → Ofcom Compliance
  2. Assert realtime table columns from live inventory
  3. If env predictive campaign name present in table, assert row; else assert empty/table chrome only
- **Assertions:** Heading/columns visible; no mutate
- **Mutating?** no
- **Suggested folder:** `specs/admin/dashboards/`
- **Depends on:** Embed 2.1; stronger with B.1

---

### P2 — Lower urgency / discovery / gated

### Scenario B.16 — Preview with Dialer Recall Rules dial type

- **Priority:** P2
- **Tags:** @regression
- **Surface:** Admin
- **Why:** Option value 8 confirmed; variant of Preview already largely covered — thin delta test
- **POM ready?** partial
- **Reuse:** Full Preview stack — `CampaignsPage`, `CampaignManagerFrame`, prefix trash / `afterAll`; same as B.1/B.2 dial-mode delta
- **Missing:** `selectDialerTypeByLabel('Preview - Using Dialer Recall Rules')` (shares helper with B.1/B.2); no new env beyond existing `AXP_PREVIEW_*` prefix
- **Effort:** S
- **Preconditions / env:** Disposable prefix campaign
- **Rough steps:** Create → Dialer Type = Preview - Using Dialer Recall Rules → Save → assert type → cleanup
- **Assertions:** Campaign Type reflects Recall Rules variant
- **Mutating?** yes
- **Suggested folder:** `specs/admin/preview/`
- **Depends on:** Preview POM

### Scenario B.17 — KPI Manager — set disposable campaign KPI then clear (avoid Delete default)

- **Priority:** P2
- **Tags:** @regression
- **Surface:** Admin
- **Why:** Save Campaign KPIs is ContactSPACE-native; Delete is high risk — only clear automation rows
- **Detailed plan:** [`specs/admin/setup/kpi-manager.md`](./setup/kpi-manager.md) — scenarios **1.1** (chrome) / **1.2** (set then clear; no Delete defaults)
- **POM ready?** no
- **Reuse:** `OutreachAdminFrame` KPI Manager nav; disposable campaign from `CampaignsPage`
- **Missing:** New `KpiManagerPage` — enter/save/clear automation campaign KPI row; guard against Delete Campaign KPIs defaults
- **Effort:** M
- **Preconditions / env:** Disposable campaign
- **Rough steps:** Open KPI Manager → enter values for automation campaign → Save → reopen assert → clear/reset same row without Delete Campaign KPIs unless safe
- **Assertions:** Values persist then cleared
- **Mutating?** yes
- **Suggested folder:** `specs/admin/setup/`
- **Depends on:** Disposable campaign

### Scenario B.18 — Field Manager / Health Checker / Contact Strategy entry discovery

- **Priority:** P2
- **Tags:** @regression
- **Surface:** Admin
- **Why:** Named in Preview “not covered” and present only as **hidden DOM text** on Campaigns in live explore — not sidebar leaves. Need a dedicated discovery pass to find Controls/modals before writing functional tests
- **POM ready?** no
- **Reuse:** `CampaignsPage.openCampaignsList` / `openRowControlsMenu` as starting points for Controls kebab inspection
- **Missing:** Discovery pass to prove stable entry locators before any functional POM; no env keys
- **Effort:** S (discovery only)
- **Preconditions / env:** Campaigns list with at least one row; non-destructive
- **Rough steps:**
  1. Campaigns list → inspect Controls kebab / toolbars for Field Manager, Health Checker, Contact Strategy
  2. Open each if found; snapshot purpose + mutation risk
  3. Promote to P0/P1 functional scenarios only after entry path is stable
- **Assertions:** Document entry locators; or explicitly mark “not exposed in this lab build”
- **Mutating?** no (discovery)
- **Suggested folder:** `specs/admin/` (discovery note) → later feature folders
- **Depends on:** None

### Scenario B.19 — Email campaign Add Email path

- **Priority:** P2
- **Tags:** @regression
- **Surface:** Admin
- **Why:** Live Campaigns chrome has **Add Email** and Email campaign types — outside voice Preview/Predictive scope
- **POM ready?** no
- **Reuse:** `CampaignsPage` list/search/trash patterns partially; auth + embed
- **Missing:** Add Email create path + Email-type Campaign Manager fields (distinct from voice dialer flow); disposable email prefix env; product priority gate
- **Effort:** M
- **Preconditions / env:** Email-capable lab; disposable naming prefix
- **Rough steps:** Add Email → minimal config → assert list type Email → trash disposable only
- **Assertions:** Email campaign row created/cleaned
- **Mutating?** yes
- **Suggested folder:** `specs/admin/email/`
- **Depends on:** Product priority for Email outbound

### Scenario B.20 — Outbound Dashboards — custom dashboard builder smoke (non-persist)

- **Priority:** P2
- **Tags:** @regression
- **Surface:** Admin
- **Why:** Add New Dashboard / Add Field / Save All are mutating; v1 should open builder UI only without Save All
- **POM ready?** no
- **Reuse:** `OutreachAdminFrame` Dashboards → Outbound nav + nested `admin_nomenu` frame
- **Missing:** New dashboard helpers — Agents/Outbound Calls tiles; Add New Dashboard UI open + Cancel without Save All
- **Effort:** S
- **Preconditions / env:** Dashboards → Outbound
- **Rough steps:** Open Outbound dashboard; assert Agents/Outbound Calls tiles; open Add New Dashboard UI; **Cancel** without Save All
- **Assertions:** Tiles + builder chrome; no persisted custom dashboard
- **Mutating?** no (if cancel); yes if Save All
- **Suggested folder:** `specs/admin/dashboards/`
- **Depends on:** Embed 2.1

---

## Explicitly defer

- **Agent desktop / PSTN call proof** (preview offer, talk, wrap) — now planned under [`specs/agent/preview/`](../agent/preview/) (v1: offer-and-handle **E2E-PV-01**); Generator still pending
- **Start (Play) campaign** — owned by Agent Preview suite on disposable `PW*` only ([`offer-and-handle.md`](../agent/preview/offer-and-handle.md)); Admin plans remain no-Start
- **Subtenant 2** — Preview/Predictive Admin stays on subtenant 1 (`AXP_USERNAME` party = QUEUE1)
- **CLI Rotation** (`#climanager`) — product not required for current Preview path; General `#callerid` only
- **Agentless dial type** — **not present** in live `#dialertype` options; revisit if product adds it
- **Buy More Licenses / Call Credit / Initialise Stripe** — payment; never automate
- **Users & Groups create/delete** — high blast radius; needs dedicated restricted/cleanup users in env first
- **Unauthorized Outreach Admin** — blocked until `AXP_USERNAME_NO_OUTREACH` (or similar) exists (embed plan 8.1)
- **Infinity Voice/Queues deep CRUD** — shell plan already covers read chrome
- **Marketplace / Adherence / Log deep Compliance CRUD** — soft tab switch covered in [`compliance/configuration.md`](./compliance/configuration.md) **1.3**; deep body CRUD still needs focused re-explore
- **Publish Interface on non-automation campaigns** — lab blast radius
- **Field Manager / Health Checker / Contact Strategy functional CRUD** — until B.18 finds a stable entry (not sidebar leaves today)

---

## Counts

| Priority | Candidates |
| --- | --- |
| **P0** | **6** (B.1–B.6) |
| **P1** | **9** (B.7–B.15) |
| **P2** | **5** (B.16–B.20) |
| **Total** | **20** |

---

## Recommended next ONE plan to generate

**Confirmed (Generator feasibility):** **`specs/admin/predictive/campaign-administration.md` (from backlog B.1 — Predictive campaign Admin configuration).**

Highest reuse of Preview Campaign Admin POM: `CampaignsPage` create/search/save, `CampaignManagerFrame` Dialer/Infinity/Opening Hours/`#callerid`, List Manager upload + suite `afterAll` dataset→unmap→prefix-trash — only thin gaps are dialer-type-by-label for **Predictive** and predictive env keys (do not invent values). Dialer Type **Predictive** is already confirmed live. Unlocks Ofcom dashboard/report assertions (B.5 / B.15) and AMD/abandon Dialer settings (B.7) without Agent call proof or Start.

**Close second:** Interface Publish (B.3) — **POM ready? no** (new Interface Editor page object, Effort **M**). Sequence Publish immediately after B.1 if Agent Outreach readiness beats dial-mode breadth; it needs an automation-named campaign interface row from Preview canonical or B.1.
