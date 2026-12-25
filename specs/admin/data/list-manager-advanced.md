# Test Plan: List Manager advanced (Existing Dataset, bulk, columns, filter apply)

**Target surface:** Admin  
**URLs:** from env (`AXP_ADMIN_URL`)  
**Seed:** tests/seed.spec.ts  
**Date:** 2026-12-20  
**Catalog:** G4.1, G4.3, G4.4, G4.6, G11.3 · related G6.5  
**Related:** Preview List Manager upload COVERED (G4.2 / G4.5); `specs/admin/data/data-management.md` (Filters D.3.* — do not rewrite); `specs/admin/preview/campaign-administration.md`  
**Guide:** Get Upload Template (~p.59–60, 69); Existing Dataset (~p.74–76); column monitoring (~p.77–79); Bulk actions / Bulk Hide (~p.83–84, 143–144); Apply Filter via List Manager (~p.85 / G6.5)

---

## Overview

Deepen Campaigns → **List Manager** beyond Preview’s New Dataset upload + Activate: template download, load into **Existing Dataset**, column chrome monitoring, Bulk Hide for automation rows, and apply an existing disposable filter to datasets. Coordinate ownership with Preview suites for shared campaign/dataset names.

## Preconditions

- Disposable or Preview-prefix campaign with at least one automation dataset (upload via Preview path or in-suite New Dataset first)
- `AXP_PREVIEW_DATASET_PATH`, `AXP_PREVIEW_DATASET_UPLOAD_NAME` / automation list naming
- For filter apply: disposable filter from Data › Filters (`AXP_DATA_FILTER_PREFIX` / D.3.2) must already exist — create via Data plan or skip if absent
- Do not Start campaign; do not Bulk Trash non-automation datasets

## Cleanup

- `afterAll` only if all passed: unhide automation datasets if left Hidden → Trash Dataset for automation-named lists while campaign exists → (campaign trash owned by creating suite if shared)
- Prefer this file trash only datasets it created; coordinate with Preview `afterAll` when sharing campaigns

## Scenarios

### Scenario 1.1 — Get Upload Template from List Manager (catalog G4.1)

- **Priority:** P1
- **Tags:** @regression
- **Surface:** Admin
- **Catalog:** G4.1 (PARTIAL → deepen)
- **Preconditions:** Automation campaign exists; List Manager opens
- **Steps:**
  1. Campaigns → Controls → **List Manager** — expected: Data Manager modal + dataset iframe
  2. Click **Get Upload Template** (`getfiletemplate()` or role/name) — expected: download of CSV template starts / download event observed
  3. Assert download filename/extension is `.csv` when observable — expected: template artifact received
- **Assertions:**
  - Download event or file path ends with `.csv`
  - List Manager remains usable after download
- **Edge cases considered:**
  - Browser download permission / Playwright download API
  - Do not open/edit downloaded PII beyond headers check if needed
- **Mutating?** no (download only)
- **Cleanup / afterAll:** none (delete local download artifact in test teardown if desired)
- **Env keys:** automation campaign prefix / name

### Scenario 1.2 — Load to Existing Dataset (catalog G4.3)

- **Priority:** P1
- **Tags:** @regression
- **Surface:** Admin
- **Catalog:** G4.3
- **Preconditions:** Existing automation dataset on disposable/prefix campaign; second CSV from `AXP_PREVIEW_DATASET_PATH` (or same fixture); prefer inactive dataset
- **Steps:**
  1. Open List Manager for automation campaign — expected: at least one dataset row
  2. Note current **Total** for target automation dataset — expected: numeric Total visible
  3. Choose File = env dataset path → click **Existing Dataset** (`#existdatasetbtn` / `changeuploaddstype(1)`) — expected: dataset dropdown/list to choose target
  4. Select target automation dataset → **Upload & Load Data Now** — expected: success banner; Total increases (or stays ≥ prior if dedupe — assert success + Total not decreased)
  5. Close List Manager without Starting campaign — expected: still authenticated
- **Assertions:**
  - Success banner after upload
  - Target Dataset Name unchanged; Total ≥ pre-upload Total
  - Only automation dataset targeted
- **Edge cases considered:**
  - New Dataset path must not be used accidentally
  - Coordinate with Preview so canonical dataset not corrupted mid-run — prefer disposable campaign
- **Mutating?** yes
- **Cleanup / afterAll:** Trash Dataset for disposable lists if all passed (while campaign exists)
- **Env keys:** `AXP_PREVIEW_DATASET_PATH`, automation dataset name, campaign prefix

### Scenario 1.3 — List Manager column monitoring chrome (catalog G4.4)

- **Priority:** P1
- **Tags:** @regression
- **Surface:** Admin
- **Catalog:** G4.4 (PARTIAL deepen)
- **Preconditions:** Dataset uploaded (Preview or 1.2); List Manager open
- **Steps:**
  1. Open List Manager on automation campaign — expected: datasets table
  2. Assert column headers present among: Id, Dataset Name, Total, Avail, %Avail, %Complete, Today, Now, Fresh, Contacted, Completed, Callbacks, Active, Controls (accept live label variants) — expected: monitoring chrome visible
  3. For automation dataset row: assert Total is a number ≥ 0; Active column shows Active or Inactive — expected: values readable
- **Assertions:**
  - Core columns Total / Avail / Active / Dataset Name visible
  - Additional guide columns present when UI shows them (Today/Now/Fresh may be 0)
  - Empty Contacted/Callbacks OK on fresh list
- **Edge cases considered:**
  - Condensed UI may hide some columns — assert at least Total/Avail/Active/Name
- **Mutating?** no
- **Cleanup / afterAll:** none
- **Env keys:** automation campaign / dataset

### Scenario 1.4 — Bulk Hide automation datasets (catalog G4.6 / G11.3)

- **Priority:** P2
- **Tags:** @regression
- **Surface:** Admin
- **Catalog:** G4.6, G11.3
- **Preconditions:** ≥1 automation-named dataset on disposable campaign
- **Steps:**
  1. List Manager → tick **only** automation dataset checkbox(es) — expected: selection highlighted
  2. Bulk Actions → **Bulk Hide** → confirm — expected: confirmation accepted; datasets show Hidden / not Active
  3. Assert non-ticked / non-automation datasets unchanged — expected: no collateral hide
  4. Restore: unhide / Activate automation dataset(s) via Controls or Bulk Play if available — expected: Visible/Active restored for cleanup path
- **Assertions:**
  - Only ticked automation datasets hidden
  - Restore succeeds before suite end (or `afterAll` restores)
- **Edge cases considered:**
  - Bulk Trash / Bulk Pause out of scope here
  - Never tick unrelated datasets
- **Mutating?** yes
- **Cleanup / afterAll:** ensure unhidden or Trash Dataset; campaign trash owned by creator suite
- **Env keys:** automation dataset naming / campaign prefix

### Scenario 1.5 — Apply filter to dataset via List Manager (catalog G6.5)

- **Priority:** P2
- **Tags:** @regression
- **Surface:** Admin
- **Catalog:** G6.5 · **Data filter create:** D.3.2+
- **Preconditions:** Disposable filter already exists (`AXP_DATA_FILTER_PREFIX`); automation dataset on disposable campaign
- **Steps:**
  1. List Manager → tick automation dataset(s) — expected: selected
  2. Use Bulk / Select Any Filter control (guide: allocate filter to datasets) → choose disposable filter — expected: filter applied confirmation
  3. Reopen List Manager — expected: filter association visible if UI shows it
  4. Clear/remove filter from dataset if UI allows — expected: disposable filter unlinked without deleting filter definition (filter delete owned by Data plan)
- **Assertions:**
  - Filter apply completes without error
  - Only automation datasets targeted
- **Edge cases considered:**
  - If no disposable filter: skip with reason pointing to D.3.2
  - Campaign Manager General filter activate is G6.4 — see Data plan extend D.3.6; not duplicated here beyond List Manager path
- **Mutating?** yes
- **Cleanup / afterAll:** unlink filter if needed; dataset trash per suite ownership
- **Env keys:** `AXP_DATA_FILTER_PREFIX`, automation campaign/dataset

## Not covered (and why)

- New Dataset upload + Activate — COVERED Preview G4.2 / G4.5
- Import & Export Hide single dataset — D.1.5 / G11.2
- Full Filters CRUD — `data-management.md` D.3.*
- Bulk Trash datasets — prefer Hide; Trash only in suite cleanup for automation names
