# Test Plan: KPI Manager (Setup)

**Target surface:** Admin  
**URLs:** from env (`AXP_ADMIN_URL`)  
**Seed:** tests/seed.spec.ts  
**Date:** 2026-12-22  
**Catalog:** *(not a G TOC row — Setup → KPI Manager)*  
**Backlog:** B.17  
**Related:** Setup chrome PARTIAL (`contactspace-outreach-admin.md` **7.1**); Audit Trail / Campaign Display = `setup/audit-trail-and-display.md`; disposable campaign from Preview / Predictive create; `specs/admin/administering-outbound-scenarios.md`; backlog index `contactspace-admin-backlog.md`  
**Guide / live:** Setup → KPI Manager `cs-setup-kpis.html` → nested `initiativekpis.php`; Save Campaign KPIs present; **Delete Campaign KPIs** is high risk (defaults)

---

## Overview

Setup → **KPI Manager**: prove page chrome, then set KPI values for a **disposable** automation campaign, Save, reopen-assert, and **clear/reset that campaign’s row only**. Never click **Delete Campaign KPIs** (or equivalent) in a way that removes shared / default KPI templates. Prefer clearing the automation row over any global delete.

## Preconditions

- Admin embed; Setup → KPI Manager leaf opens (`cs-setup-kpis.html` + nested `initiativekpis.php`)
- Disposable campaign exists (create in-suite or reuse automation-prefix name from Preview / Predictive / Timed Preview env prefixes)
- Do **not** mutate KPI rows for non-prefix / shared-lab campaigns
- Do **not** use Delete Campaign KPIs defaults / global delete controls

## Cleanup

- Scenario 1.1: none (read-only)
- Scenario 1.2: clear/reset automation campaign KPI values (in-scenario and `afterAll` if Save left values); never leave disposable KPIs polluted; never delete shared defaults
- **This plan does not trash campaigns or delete Setup phones.** If a future scenario creates a disposable campaign solely for KPI work and must trash it, follow the dial-mode cleanup contract: unmap General `#callerid` → Save → trash; never leave CLI mapped; never Start/Play; never trash non-`PW*` campaigns. Ghost-`inuse` / phone delete ownership stays with Preview canonical / owning dial-mode suite (or on-demand `tests/admin/lab-cleanup-automation-leftovers.spec.ts`)

## Scenarios

### Scenario 1.1 — KPI Manager chrome (read-only)

- **Priority:** P2
- **Tags:** @regression
- **Surface:** Admin
- **Catalog:** — · **Backlog:** B.17
- **Preconditions:** Setup sidebar leaves open (embed **7.1** PARTIAL)
- **Steps:**
  1. Login Admin → Outbound embed → Setup → **KPI Manager** — expected: KPI Manager page authenticated (`initiativekpis.php` chrome)
  2. Assert campaign picker / list and KPI value fields or table chrome visible — expected: readable KPI UI
  3. Assert **Save** (or Save Campaign KPIs) control present — expected: Save visible
  4. Assert **Delete** / Delete Campaign KPIs control exists if present but **do not click** — expected: control discoverable only; no click
  5. Cancel / leave without Save — expected: no persistence change
- **Assertions:**
  - KPI Manager chrome visible and nested content loaded
  - Save control present; Delete not exercised
  - No mutation in 1.1
- **Edge cases considered:**
  - Quiet lab still shows empty/default KPI layout — chrome assert sufficient
  - Do not confuse with Dashboards metrics or Reporting KPIs
- **Mutating?** no
- **Cleanup / afterAll:** none
- **Env keys:** none required

### Scenario 1.2 — Set disposable campaign KPI values then clear/reset (no Delete defaults)

- **Priority:** P2
- **Tags:** @regression
- **Surface:** Admin
- **Catalog:** — · **Backlog:** B.17
- **Preconditions:** Disposable automation-prefix campaign exists; KPI Manager open; record any prior KPI values for that campaign before edit
- **Steps:**
  1. Setup → **KPI Manager** → select / locate **only** the disposable automation campaign — expected: campaign row or editor scoped to automation name
  2. Enter distinct disposable KPI values (safe numeric/text placeholders for automation — not production targets) — expected: fields accept input
  3. **Save** Campaign KPIs (or equivalent Save) — expected: save succeeds without error
  4. Leave and reopen KPI Manager → reselect same disposable campaign — expected: saved values persist
  5. **Clear / reset** the same disposable campaign KPI fields (empty or prior recorded values) → click **that row’s** Save Campaign KPIs (`savekpis.php?initiativeid=…`) again — expected: automation row cleared/restored after reopen + re-read
  6. Do **not** click **Delete Campaign KPIs** (global/defaults) — expected: shared KPI defaults untouched
- **Assertions:**
  - Values persist after Save for disposable campaign only
  - After clear + per-row Save + reopen/search same campaign, KPI fields match empty/prior — **not** leftover disposable placeholders (e.g. still `11.11` / `22.22` / `33.33` / `44.44`)
  - Shared / default KPI templates remain; no Delete defaults
- **Edge cases considered:**
  - Clear must use **per-row Save** (`button[title="Save Campaign KPIs"]` / `savekpis(id)`), never **Delete Campaign KPIs** / `deletekpis()`
  - If clear appears to no-op (fields still show the disposable values after reopen): confirm the same automation campaign row/id was filled and Saved (`savekpis.php` includes that `initiativeid`); re-search the campaign name before `readKpis`; avoid saving a different row or asserting before the GET completes
  - If UI only offers Delete for the selected campaign row vs global defaults: still prefer field-clear + Save over Delete; never delete defaults for other campaigns
  - Mid-failure after Save must clear automation KPIs in `afterAll` via the same clear + per-row Save path
  - Do not Start/Play campaign as part of KPI assert
- **Mutating?** yes
- **Cleanup / afterAll:** clear/reset automation campaign KPI values via per-row Save; never Delete Campaign KPIs defaults
- **Env keys:** disposable campaign name/prefix (`AXP_PREVIEW_CAMPAIGN_PREFIX` / `AXP_PREDICTIVE_CAMPAIGN_PREFIX` / `AXP_TIMED_PREVIEW_CAMPAIGN_PREFIX` — whichever suite owns the campaign)

## Not covered (and why)

- **Delete Campaign KPIs** defaults / bulk delete of shared templates — lab blast radius
- KPI mutation on shared-lab or canonical campaigns — disposable only
- Agent desktop KPI tiles / live call metrics — Agent surface
- Audit Trail of KPI Save — optional later via `setup/audit-trail-and-display.md` **1.1**
- Pause Reasons Setup — backlog B.12 adjacent (`audit-trail-and-display` / Campaign Settings)
