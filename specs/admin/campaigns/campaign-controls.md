# Test Plan: Campaign Controls tools (Copy, Field Manager, Health Checker, Callbacks, Recycle, Assigned)

**Target surface:** Admin  
**URLs:** from env (`AXP_ADMIN_URL`)  
**Seed:** tests/seed.spec.ts  
**Date:** 2026-12-20  
**Catalog:** G3.1, G3.3–G3.4, G3.6–G3.8 (G3.2 Trash COVERED — link only; G3.5 List Manager COVERED — link only)  
**Backlog:** B.11, B.18  
**Related:** `specs/admin/preview/campaign-administration.md` (Trash / List Manager COVERED), `specs/admin/data/data-management.md` (D.1.19, D.2.*), `specs/admin/administering-outbound-scenarios.md`  
**Guide:** Managing Campaigns Controls (~p.48–66)

---

## Overview

Functional coverage for Campaigns row **Controls** kebab tools beyond Trash and List Manager upload already COVERED in Preview. Includes Copy Campaign, discovery-gated Field Manager / Health Checker, Outstanding Callbacks search (no reassign), Recycle Helper open-and-cancel, and Assigned Records awareness (read-only).

## Preconditions

- Disposable automation-prefix campaign available (create in-suite or reuse Preview prefix)
- **Entry via Campaigns Controls — confirm locators live** for Field Manager / Health Checker / Recycle Helper / Outstanding Callbacks / Assigned Records (may be hidden DOM — discovery steps first)
- Do not Start campaigns; do not Recycle / reassign on shared non-disposable data
- Subtenant 1 only

## COVERED elsewhere (link only)

| Catalog | Topic | Detail plan |
| --- | --- | --- |
| G3.2 | Trash Campaign | Preview / canonical suite `afterAll` cleanup |
| G3.5 | List Manager upload + grid | Preview 2.4 / canonical |

## Cleanup

- Copy creates a second prefix campaign — trash **source + copy** in `afterAll` if all passed
- Field Manager: remove disposable field or trash campaign
- Read-only scenarios: no cleanup
- Never trash non-prefix campaigns

## Scenarios

### Scenario 1.1 — Copy Campaign disposable → disposable (catalog G3.1)

- **Priority:** P1
- **Tags:** @regression
- **Surface:** Admin
- **Catalog:** G3.1
- **Preconditions:** Source campaign name matches automation prefix; settings roughly known (e.g. Dialer Type)
- **Steps:**
  1. Login Admin → Campaigns → locate source automation row — expected: Controls kebab available
  2. Controls → **Copy** (guide: Copy Campaign) — expected: copy modal with new name field
  3. Enter new name also under automation prefix → **Create** — expected: modal closes; both source and copy rows visible
  4. Open copy → Dialer (spot-check) — expected: Dialer Type roughly inherited from source
- **Assertions:**
  - Copy row Name = chosen prefix name
  - Spot-check Dialer Type matches source
  - No Start on either campaign
- **Edge cases considered:**
  - Copy also copies Interfaces / Filters per guide — do not delete shared Interface definitions
- **Mutating?** yes
- **Cleanup / afterAll:** trash source + copy (and datasets if any) if all passed
- **Env keys:** `AXP_PREVIEW_CAMPAIGN_PREFIX` or dial-mode prefix

### Scenario 1.2 — Field Manager add disposable field then remove (catalog G3.3)

- **Priority:** P2
- **Tags:** @regression
- **Surface:** Admin
- **Catalog:** G3.3 · **Backlog:** B.18
- **Preconditions:** Disposable campaign; **entry via Campaigns Controls — confirm locators live** (Field Manager may be absent until discovery)
- **Steps:**
  1. Open campaign Controls kebab — expected: inventory of menu items; record whether **Field Manager** is visible
  2. If missing: assert discovery result and skip functional CRUD with clear reason (gated) — expected: no false green inventing entry
  3. If present: open **Field Manager** → **Add+** → name field with automation prefix → Type **Text (Short)** → save/create — expected: field listed
  4. Assert default Phone Number-type fields untouched — expected: dialer phone fields still present
  5. Delete/disable only the disposable field if UI allows safely — expected: field removed; defaults intact
- **Assertions:**
  - Disposable field appears then removed (when entry proven)
  - No change to default Phone Number fields used by dialer
  - Do not use Credit Card field types
- **Edge cases considered:**
  - Changing existing field types destroys data per guide — never change type on non-disposable fields
  - Entry gated until Controls proof
- **Mutating?** yes (when entry proven)
- **Cleanup / afterAll:** remove field or trash campaign
- **Env keys:** disposable campaign prefix; optional `AXP_FIELD_MANAGER_PREFIX`

### Scenario 1.3 — Health Checker open and result chrome (catalog G3.4)

- **Priority:** P2
- **Tags:** @regression
- **Surface:** Admin
- **Catalog:** G3.4 · **Backlog:** B.18
- **Preconditions:** Disposable campaign with and/or without dataset; **entry via Campaigns Controls — confirm locators live**
- **Steps:**
  1. Controls → discover **Health Checker** — expected: item present or documented absent
  2. If present on campaign **without** dataset: run Health Checker — expected: message indicating no dataset / nothing to dial (guide error example)
  3. If present on campaign **with** automation dataset: run Health Checker — expected: success-style result chrome (guide successful check)
  4. Dismiss/close without mutating campaign settings — expected: return to Campaigns list
- **Assertions:**
  - Checker UI completes with a message region
  - No dataset case shows expected “no dataset” style text when applicable
  - Read-only beyond open/run
- **Edge cases considered:**
  - Entry gated on discovery
  - Do not treat checker failures on misconfigured shared campaigns as product bugs without disposable scope
- **Mutating?** no
- **Cleanup / afterAll:** none
- **Env keys:** disposable campaign; optional dataset from Preview upload path

### Scenario 1.4 — Outstanding Callbacks search (catalog G3.6 / G9.1)

- **Priority:** P1
- **Tags:** @regression
- **Surface:** Admin
- **Catalog:** G3.6, G9.1 · **Backlog:** B.11 · **Data peer:** D.2.*
- **Preconditions:** Optional `AXP_PREVIEW_USER1` / automation campaign; empty results OK
- **Steps:**
  1. Campaigns → Controls → **Outstanding Callbacks** — expected: search form (Agent, Campaign, From/To Date, Search Callback)
  2. Set Campaign to automation campaign if listed; optional Agent = `AXP_PREVIEW_USER1`; From/To = wide lab-safe range — expected: fields accept values
  3. **Search Callback** — expected: results chrome (table or empty state); no error
  4. Do **not** open Id to reassign / change date in v1 — expected: search-only
- **Assertions:**
  - Search completes; results region or empty state visible
  - Still authenticated
  - **No** reassign / bulk set (deferred G9.4)
- **Edge cases considered:**
  - Empty lab OK
  - Callback Manager under Data is peer coverage (`data-management.md` D.2.1+)
- **Mutating?** no (v1)
- **Cleanup / afterAll:** none
- **Env keys:** `AXP_PREVIEW_USER1`, automation campaign name/prefix

### Scenario 1.5 — Recycle Helper open then Cancel (catalog G3.7)

- **Priority:** P2
- **Tags:** @regression
- **Surface:** Admin
- **Catalog:** G3.7 · **Data related:** D.1.19
- **Preconditions:** Disposable campaign; prefer read-only
- **Steps:**
  1. Controls → **Recycle Helper** — expected: Recycle All / Selective Recycle chrome
  2. Assert outcome tick / Recycle controls visible — expected: UI matches guide
  3. **Cancel** / close without confirming Recycle All or Selective Recycle — expected: no recycle executed
- **Assertions:**
  - Helper UI visible
  - No recycle confirmation accepted on shared or disposable data in v1
- **Edge cases considered:**
  - Explicit mutate recycle only later with disposable dataset + ownership — still deferred in Explicitly defer
- **Mutating?** no (v1)
- **Cleanup / afterAll:** none
- **Env keys:** disposable campaign prefix

### Scenario 1.6 — Assigned Records awareness (catalog G3.8)

- **Priority:** P2
- **Tags:** @regression
- **Surface:** Admin
- **Catalog:** G3.8 · **Data:** D.1.8 / D.1.19
- **Preconditions:** Prefer off-hours; disposable campaign; Assigned column via List Manager or export
- **Steps:**
  1. Open List Manager for disposable campaign **or** Data Export path that exposes Assigned — expected: grid/export chrome
  2. Locate **Assigned** column / field if data present — expected: column observable; empty/zero OK
  3. Do **not** Recycle Assigned — expected: read-only awareness
- **Assertions:**
  - Assigned column/field observable when UI shows it; empty OK
  - No Recycle Assigned click
- **Edge cases considered:**
  - Guide: Assigned=1 may be valid during work hours — prefer quiet lab
- **Mutating?** no
- **Cleanup / afterAll:** none
- **Env keys:** disposable campaign; optional dataset

## Not covered (and why)

- Trash Campaign / List Manager upload — COVERED Preview
- Bulk callback reassign — G9.4 deferred
- Recycle All / Selective / Recycle Assigned mutate — Explicitly defer
- Field Manager / Health Checker CRUD until Controls entry proven — gated in 1.2–1.3
