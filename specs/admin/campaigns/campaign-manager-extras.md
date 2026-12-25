# Test Plan: Campaign Manager extras (Productivity + CLI Rotation)

**Target surface:** Admin  
**URLs:** from env (`AXP_ADMIN_URL`)  
**Seed:** tests/seed.spec.ts  
**Date:** 2026-12-20  
**Catalog:** G1.11, G1.12, G1.13 · related G6.4  
**Related:** `specs/admin/preview/campaign-administration.md`, `specs/admin/data/data-management.md` (Filters D.3.*), `specs/admin/administering-outbound-scenarios.md`  
**Guide:** Productivity TAB Auto Wrap (~p.37–38); Call Back Time Addition (~p.39–41); CLI Rotation TAB (~p.42–43); Activate filter via Campaign Manager General (~p.112 / G6.4)

---

## Overview

Campaign Manager **Productivity** (Auto Wrap, Campaign Callback default time) on disposable campaigns, plus an explicit **Deferred** scenario for **CLI Rotation** (Preview path uses General `#callerid` only unless product requires rotation). Prefer existing lab Outcomes / Pause Reasons — do not invent new shared Outcomes.

## Preconditions

- Disposable campaign (create via Preview/Predictive/Timed prefix or shared `AXP_PREVIEW_CAMPAIGN_PREFIX`)
- Prefer not creating new Outcomes/Pause Reasons; if Auto Wrap requires an Outcome, select an existing lab outcome by label pattern
- Do not Start; do not Publish Interface Editor changes in this plan

## Cleanup

- Suite `afterAll` if all passed: restore Productivity defaults **or** trash disposable campaign
- Do not delete shared Pause Reasons / Outcomes
- CLI Rotation scenario is Deferred — no mutation expected

## Scenarios

### Scenario 1.1 — Productivity Auto Wrap enable on disposable (catalog G1.11)

- **Priority:** P2
- **Tags:** @regression
- **Surface:** Admin
- **Catalog:** G1.11
- **Preconditions:** Disposable campaign editable; Productivity tab `#productivity`
- **Steps:**
  1. Login Admin → Campaigns → Edit disposable campaign → **Productivity** — expected: Auto Wrap + Call Back Time Addition sections visible
  2. Enable **Auto Wrap** checkbox — expected: timeout / next status / Outcome controls appear or become enabled
  3. Set wrap timeout to a short lab-safe value; next status = Available | Pause | Logout (pick one; if Pause, select existing Pause Reason only) — expected: values accepted
  4. If Outcome required: select existing lab Outcome (do not create via Interface Editor here) — expected: option selected
  5. **Save** → reopen Productivity — expected: Auto Wrap enabled and settings persist
  6. Optional restore: disable Auto Wrap → Save (or leave for campaign trash) — expected: restore succeeds if chosen
- **Assertions:**
  - Auto Wrap checkbox/settings persist on reopen
  - No new Pause Reason / Outcome created
  - Campaign not Started
- **Edge cases considered:**
  - Available next-status can drop calls to unattended agents — Prefer Pause/Logout for disposable labs
  - Missing Outcome options → fail with clear message, do not invent Outcomes mid-test
- **Mutating?** yes
- **Cleanup / afterAll:** restore Auto Wrap off or trash disposable campaign if all passed
- **Env keys:** campaign via `AXP_PREVIEW_CAMPAIGN_PREFIX` (or dial-mode prefix); optional `AXP_AUTO_WRAP_OUTCOME` label if labs differ

### Scenario 1.2 — Call Back Time Addition default (catalog G1.12)

- **Priority:** P2
- **Tags:** @regression
- **Surface:** Admin
- **Catalog:** G1.12
- **Preconditions:** Disposable campaign; Productivity tab
- **Steps:**
  1. Open Campaign Manager → **Productivity** → Call Back Time Addition / Campaign Callback default — expected: default often **7 days** per guide
  2. Change to a short lab-safe value (e.g. hours-scale if UI allows; document chosen value) — expected: value accepted
  3. **Save** → reopen — expected: new default persists
  4. Restore prior default **or** rely on campaign trash — expected: restore or trash path documented
- **Assertions:**
  - Callback time addition value persists
  - Interface Editor Outcome Group **Display Call Back Dialog** is **out of scope** here (high blast on shared interfaces) — do not tick/publish
- **Edge cases considered:**
  - Guide two-step process (default + Outcome Group dialog) — only step 1 (campaign default) in this scenario
- **Mutating?** yes
- **Cleanup / afterAll:** restore default or trash campaign
- **Env keys:** disposable campaign prefix keys

### Scenario 1.3 — CLI Rotation TAB entries (catalog G1.13) — DEFERRED

- **Priority:** P2
- **Tags:** @regression
- **Surface:** Admin
- **Catalog:** G1.13
- **Status:** **Deferred** — Preview / solution path uses General `#callerid` only unless product explicitly requires CLI Rotation
- **Preconditions:** Multiple Setup phones would be needed (`AXP_PREVIEW_PHONE_NUMBER` plus additional keys e.g. `AXP_CLI_ROTATION_PHONE_2` …) — **do not invent values**; do not automate until keys exist and product asks
- **Steps (documented for future Generator — do not implement until un-deferred):**
  1. Campaign Manager → **CLI Rotation** `#climanager` — expected: Add+ chrome
  2. Add+ attempt→CLI map using env phones for attempt 1..N — expected: rows listed
  3. Save → reopen — expected: rotation rows persist
- **Assertions (when un-deferred):**
  - Rotation rows persist; attempts beyond configured list fall back to General `#callerid` per guide
- **Edge cases considered:**
  - Insufficient phones in Setup — block automation
  - Never hardcode phone digits
- **Mutating?** yes (when active)
- **Cleanup / afterAll:** remove rotation rows / trash campaign
- **Env keys:** `AXP_PREVIEW_PHONE_NUMBER` + additional rotation phone keys (TBD)
- **Deferred reason:** Explicit catalog defer; Preview automation maps CLI via General `#callerid` only

### Scenario 1.4 — Activate filter via Campaign Manager General (catalog G6.4)

- **Priority:** P2
- **Tags:** @regression
- **Surface:** Admin
- **Catalog:** G6.4 · **Filter create:** D.3.2 · **Peer activate:** D.3.6
- **Preconditions:** Disposable filter exists (`AXP_DATA_FILTER_PREFIX`); disposable/prefix campaign
- **Steps:**
  1. Edit disposable campaign → **General** — expected: filter / Select Filter control present (confirm live label)
  2. Select disposable filter → **Save** — expected: filter associated
  3. Reopen General — expected: disposable filter still selected
  4. Clear filter or leave for campaign trash — expected: no shared filters assigned
- **Assertions:**
  - Disposable filter persists on General
  - Do not activate unrelated shared filters on non-prefix campaigns
- **Edge cases considered:**
  - If General has no filter control: document discovery and skip with pointer to D.3.6 / List Manager G6.5
  - Filter CRUD owned by Data plan
- **Mutating?** yes
- **Cleanup / afterAll:** clear filter association or trash disposable campaign; do not delete filter definition here (D.3.8)
- **Env keys:** `AXP_DATA_FILTER_PREFIX`, disposable campaign prefix

## Not covered (and why)

- Interface Editor Outcome Group Display Call Back Dialog publish — shared blast radius
- Creating Auto Wrap Outcome / Pause Reason in Setup
- Agent wrap/callback calendar proof — Agent surface
- List Manager filter apply — `data/list-manager-advanced.md` 1.5 / G6.5
