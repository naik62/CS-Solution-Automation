# Test Plan: Scheduling reports + Outbound/Agent Reporting run

**Target surface:** Admin  
**URLs:** from env (`AXP_ADMIN_URL`)  
**Seed:** tests/seed.spec.ts  
**Date:** 2026-12-20  
**Catalog:** G13.1–G13.6  
**Backlog:** B.5  
**Related:** Authoritative Data detail for Schedule Email / Export Templates = `specs/admin/data/data-management.md` **D.1.10–D.1.12**, **D.1.16–D.1.18** (do not rewrite those 46 Data scenarios here); Setup Time Zone chrome = `setup/audit-trail-and-display.md` 1.3 / G13.5; Campaign Groups = `campaigns/campaign-groups.md`  
**Guide:** Schedule Email Reports (~p.153–155); Export Templates (~p.155); Time Zone (~p.156–157); Reporting menus (live inventory)

---

## Overview

Index G13 Schedule Email / Export Template candidates to existing **D.*** detail, document Time Zone cross-link, and fully specify **Outbound Reporting run one report** (and Agent Reporting chrome sibling). Generator should implement D.* from `data-management.md` and G13.6 from this file.

## Preconditions

- Admin embed; Data › Import & Export for schedule paths; Reporting › Outbound / Agent for run paths
- Schedule Email needs `AXP_DATA_EXPORT_EMAIL` (lab mailbox only)
- Do not Start campaigns; never click Buy Licenses / payments

## Cleanup

- Schedule Email: delete disposable schedules per D.1.18 when those tests run
- Reporting run: none (read-only results)

## Scenarios

### Scenario 1.1 — Schedule Email Standard Report (catalog G13.1)

- **Priority:** P1
- **Tags:** @regression
- **Surface:** Admin
- **Catalog:** G13.1 · **Detailed steps:** **D.1.16** in `data/data-management.md`
- **Preconditions:** `AXP_DATA_EXPORT_EMAIL`; automation campaign/dataset
- **Steps:** Follow **D.1.16** (Data › Import & Export → Schedule Email Standard Report with env recipient)
- **Assertions:** Per D.1.16 — schedule list entry created for automation scope
- **Edge cases considered:** Per D.1.16
- **Mutating?** yes
- **Cleanup / afterAll:** Per D.1.18 delete disposable schedule
- **Env keys:** `AXP_DATA_EXPORT_EMAIL`, automation campaign/dataset

### Scenario 1.2 — Schedule Email All Attempts (catalog G13.2)

- **Priority:** P2
- **Tags:** @regression
- **Surface:** Admin
- **Catalog:** G13.2 · **Detailed steps:** **D.1.17**
- **Preconditions / Steps / Assertions / Cleanup:** See **D.1.17**
- **Mutating?** yes
- **Env keys:** `AXP_DATA_EXPORT_EMAIL`

### Scenario 1.3 — Delete scheduled data export (catalog G13.3)

- **Priority:** P1
- **Tags:** @regression
- **Surface:** Admin
- **Catalog:** G13.3 · **Detailed steps:** **D.1.18**
- **Preconditions / Steps / Assertions / Cleanup:** See **D.1.18**
- **Mutating?** yes
- **Env keys:** disposable schedule from 1.1/1.2

### Scenario 1.4 — Export template with Schedule Email (catalog G13.4)

- **Priority:** P2
- **Tags:** @regression
- **Surface:** Admin
- **Catalog:** G13.4 · **Detailed steps:** Guide p.155 + **D.1.10** (template add) then schedule using template (extend D.1.16)
- **Preconditions:** Disposable export template from D.1.10; `AXP_DATA_EXPORT_EMAIL`
- **Steps:**
  1. Ensure disposable Export Data Template exists (D.1.10) — expected: template listed
  2. Schedule Email flow (D.1.16) selecting that template instead of blank — expected: schedule saved with template
  3. Cleanup schedule (D.1.18) and template (D.1.12) — expected: removed
- **Assertions:**
  - Schedule references disposable template
  - No shared templates deleted
- **Edge cases considered:** Blank template = all fields — not this scenario
- **Mutating?** yes
- **Cleanup / afterAll:** delete schedule then template if all passed
- **Env keys:** `AXP_DATA_EXPORT_EMAIL`, `AXP_DATA_FILTER_PREFIX`-style template naming per Data plan

### Scenario 1.5 — Setup account Time Zone chrome (catalog G13.5)

- **Priority:** P2
- **Tags:** @regression
- **Surface:** Admin
- **Catalog:** G13.5 · **Detailed steps:** `setup/audit-trail-and-display.md` Scenario 1.3
- **Preconditions / Steps / Assertions:** See setup plan 1.3 — **read-only**; account TZ mutation deferred
- **Mutating?** no
- **Cleanup / afterAll:** none
- **Env keys:** none for read-only

### Scenario 1.6 — Outbound Reporting run one report (catalog G13.6)

- **Priority:** P0
- **Tags:** @smoke @regression
- **Surface:** Admin
- **Catalog:** G13.6 · **Backlog:** B.5
- **Preconditions:** Reporting › Outbound Reporting opens (`cs-reporting-outbound.html` → `reportsoutbound.php`); empty results OK
- **Steps:**
  1. Login Admin → Reporting → **Outbound Reporting** — expected: report criteria chrome
  2. Select a lab-safe report type (Ofcom or Dialer / first available outbound report — use visible labels, do not hardcode lab-specific titles beyond pattern) — expected: criteria fields enabled
  3. Set Campaign filter to automation campaign if listed, else All / default — expected: accepted
  4. Set From/To dates to a wide lab-safe range — expected: accepted
  5. **Run** / Generate — expected: results region or empty-state; no uncaught error
  6. Assert still authenticated (no Keycloak bounce) — expected: session intact
- **Assertions:**
  - Results chrome visible (table/chart/empty message)
  - No payment / license purchase controls clicked
  - Run completes without navigation to error-only page
- **Edge cases considered:**
  - Empty results OK
  - Agent Reporting is sibling chrome (optional Scenario 1.7 smoke) — prefer Outbound first per B.5
- **Mutating?** no
- **Cleanup / afterAll:** none
- **Env keys:** optional automation campaign name for filter

### Scenario 1.7 — Agent Reporting chrome + optional run (adjacent B.5)

- **Priority:** P2
- **Tags:** @regression
- **Surface:** Admin
- **Catalog:** adjacent G13.6 / backlog B.5
- **Preconditions:** Reporting › Agent Reporting opens
- **Steps:**
  1. Open **Agent Reporting** — expected: criteria chrome
  2. Optional: Run with wide dates / All agents — expected: results or empty; no error
- **Assertions:**
  - Agent Reporting page authenticated
  - Optional run completes
- **Edge cases considered:**
  - Do not select payment-related report packs
- **Mutating?** no
- **Cleanup / afterAll:** none
- **Env keys:** optional `AXP_PREVIEW_USER1` as agent filter

## Not covered (and why)

- Full Import & Export Data Export reports — D.1.8 / D.1.9
- Account TZ mutation — deferred G13.5
- Campaign Group reporting templates deep — G12 first
