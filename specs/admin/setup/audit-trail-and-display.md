# Test Plan: Audit Trail, Campaign Display, account Time Zone

**Target surface:** Admin  
**URLs:** from env (`AXP_ADMIN_URL`)  
**Seed:** tests/seed.spec.ts  
**Date:** 2026-12-20  
**Catalog:** G8.3, G11.1, G13.5  
**Backlog:** B.9, B.12  
**Related:** Setup chrome PARTIAL in `contactspace-outreach-admin.md`; Hide dataset Import & Export = D.1.5 / G11.2; `specs/admin/administering-outbound-scenarios.md`  
**Guide:** Audit Trail (~p.127–128); Campaign display (~p.139–140); Time Zone for reporting (~p.156–157)

---

## Overview

Setup → **Audit Trail** filter by automation campaign; Setup → Campaign Settings → **Campaign Display** hide/restore automation campaign; Setup → Campaign Settings → **Time Zone** read-only chrome (account TZ mutation deferred without restore ownership).

## Preconditions

- Admin embed; Setup sidebar leaves open (smoke already PARTIAL)
- Automation-prefix or exact-name campaign exists for Display / Audit filter
- Do not change account Time Zone in v1; do not hide non-prefix campaigns

## Cleanup

- Campaign Display: **must restore Visible** for any automation campaign hidden (in-scenario or `afterAll`)
- Audit Trail: read-only
- Time Zone: read-only

## Scenarios

### Scenario 1.1 — Audit Trail filter by automation campaign (catalog G8.3)

- **Priority:** P1
- **Tags:** @regression
- **Surface:** Admin
- **Catalog:** G8.3 · **Backlog:** B.9
- **Preconditions:** Prior automation Save/edit on a known campaign name (from Preview create or this run); Setup → Audit Trail leaf
- **Steps:**
  1. Login Admin → Setup → **Audit Trail** — expected: audit search/filter chrome (`audittrail.php`)
  2. Filter/search by automation campaign name or admin user from env — expected: criteria accepted
  3. Run search/GO — expected: results table or empty state; no error
  4. If rows present: spot-check columns (timestamp / user / action / campaign — accept live labels) — expected: readable audit chrome
- **Assertions:**
  - Audit Trail page authenticated and searchable
  - When prior automation edits exist, at least one related row preferred (empty OK if lab retention cleared — then assert chrome only)
  - No mutation of audit records
- **Edge cases considered:**
  - Retention may purge old rows — chrome-first assert
  - Do not export/download secrets
- **Mutating?** no
- **Cleanup / afterAll:** none
- **Env keys:** `AXP_USERNAME`; automation campaign name/prefix

### Scenario 1.2 — Campaign Display hide then restore (catalog G11.1)

- **Priority:** P1
- **Tags:** @regression
- **Surface:** Admin
- **Catalog:** G11.1 · **Backlog:** B.12
- **Preconditions:** Automation-prefix campaign exists and currently Visible on Campaigns list
- **Steps:**
  1. Setup → **Campaign Settings** → **Campaign Display** (guide Campaign Settings TAB / display shuttle) — expected: Visible / Hidden lists or equivalent shuttle
  2. Move **only** automation-prefix campaign Visible → Hidden → Save if required — expected: save succeeds
  3. Campaigns list — expected: automation campaign **absent** (or not shown in default list)
  4. Return to Campaign Display → move campaign Hidden → Visible → Save — expected: restored
  5. Campaigns list — expected: automation campaign visible again
- **Assertions:**
  - Campaign hidden from list while Hidden
  - Restored after unhide
  - Never hide non-prefix / non-automation campaigns
- **Edge cases considered:**
  - Hiding the only visible campaign could confuse operators — keep other lab campaigns untouched
  - Failure mid-hide must still restore in `afterAll`
- **Mutating?** yes
- **Cleanup / afterAll:** force restore Visible for any automation campaign this suite hid
- **Env keys:** automation campaign name/prefix

### Scenario 1.3 — Setup account Time Zone chrome (catalog G13.5) — DEFERRED mutate

- **Priority:** P2
- **Tags:** @regression
- **Surface:** Admin
- **Catalog:** G13.5
- **Status:** Read-only chrome; **account TZ mutation deferred** without restore ownership
- **Preconditions:** Setup → Campaign Settings → Time Zone tab (`#seltimezone` / `savetimezone()`)
- **Steps:**
  1. Setup → Campaign Settings → **Time Zone** — expected: timezone select visible
  2. Read current selected timezone label — expected: value readable
  3. Do **not** change or Save a different account timezone — expected: no mutation
- **Assertions:**
  - Time Zone chrome visible
  - Current value observable
  - No Save of a changed account TZ
- **Edge cases considered:**
  - Campaign `#initiativetimezone` is separate (Preview COVERED) — do not confuse with account TZ
  - Mutating account TZ affects Schedule Email reporting times for whole account
- **Mutating?** no (v1)
- **Cleanup / afterAll:** none
- **Env keys:** none required for read-only; future restore would need recorded prior value
- **Deferred reason:** Explicit defer of account Time Zone mutation without restore ownership

## Not covered (and why)

- Data Load History — D.6.1 / D.6.2 / G8.1–G8.2
- Hide dataset Import & Export — D.1.5 / G11.2
- Bulk Hide List Manager — `list-manager-advanced.md` / G11.3
- KPI Manager — [`setup/kpi-manager.md`](./kpi-manager.md) / backlog **B.17**
- Pause Reasons Setup — backlog B.12 adjacent
