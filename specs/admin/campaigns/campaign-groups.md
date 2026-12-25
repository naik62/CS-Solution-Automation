# Test Plan: Campaign Groups

**Target surface:** Admin  
**URLs:** from env (`AXP_ADMIN_URL`)  
**Seed:** tests/seed.spec.ts  
**Date:** 2026-12-20  
**Catalog:** G12.1  
**Related:** `specs/admin/reporting/schedule-and-run.md`, `specs/admin/administering-outbound-scenarios.md`  
**Guide:** Manage Campaign Groups (~p.151–152)

---

## Overview

Create a disposable **Campaign Group** for collective reporting, then delete/cleanup the group only. Confirm live entry path (**Campaigns → Manage Campaign Groups** — toolbar/link; may need discovery). Ignore Security Group on create per guide tip.

## Preconditions

- Admin embed; Campaigns area
- Prefix e.g. `AXP_CAMPAIGN_GROUP_PREFIX` (default pattern `PW-CampGroup`)
- Optional: two automation-prefix campaigns for membership — membership mapping may be post-create; discover live UI
- Do not Start campaigns; do not assign Security Groups that lock out admin

## Cleanup

- Delete disposable Campaign Group in `afterAll` if all passed
- Do not trash member campaigns from this file unless created solely here

## Scenarios

### Scenario 1.1 — Create disposable Campaign Group then delete (catalog G12.1)

- **Priority:** P2
- **Tags:** @regression
- **Surface:** Admin
- **Catalog:** G12.1
- **Preconditions:** Entry via Campaigns → **Manage Campaign Groups** — confirm locators live
- **Steps:**
  1. Login Admin → Campaigns — expected: authenticated chrome
  2. Locate **Manage Campaign Groups** (toolbar/link/menu — discover live) — expected: Campaign Groups list/chrome
  3. **Add+** → name from campaign-group prefix → ignore Security Group per guide → **Create** — expected: create succeeds
  4. Reopen Manage Campaign Groups / list — expected: group row visible
  5. Optional: if membership UI exists, add only automation-prefix campaigns — expected: membership saved without touching non-prefix
  6. Delete / remove the disposable group — expected: group absent from list
- **Assertions:**
  - Group appears after create
  - Group removed after cleanup delete
  - Default / shared Security Groups unchanged
- **Edge cases considered:**
  - Entry path may differ from guide wording — discovery first
  - Do not create groups that hide all campaigns from the admin user
- **Mutating?** yes
- **Cleanup / afterAll:** delete group if scenario left it (idempotent if already deleted in steps)
- **Env keys:** `AXP_CAMPAIGN_GROUP_PREFIX`; optional automation campaign names for membership

## Not covered (and why)

- Scheduled email on Campaign Group templates — G13 / D.1.16+
- Reporting run filtered by Campaign Group — extend reporting plan later
