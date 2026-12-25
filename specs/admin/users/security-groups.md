# Test Plan: Security Groups (Users & Groups)

**Target surface:** Admin  
**URLs:** from env (`AXP_ADMIN_URL`)  
**Seed:** tests/seed.spec.ts  
**Date:** 2026-12-20  
**Catalog:** G11.4, G11.5  
**Backlog:** B.13  
**Related:** Embed Users & Groups chrome PARTIAL (`contactspace-outreach-admin.md`); Campaign Display hide = G11.1; `specs/admin/administering-outbound-scenarios.md`  
**Guide:** Security Groups (~p.145–150)

---

## Overview

Users & Groups → **Security Groups**: read-only chrome + locate env user (v1). Disposable Security Group create/assign/delete is **Deferred** until restricted cleanup users exist in env.

## Preconditions

- Admin embed; Users & Groups leaf opens
- `AXP_USERNAME` and/or `AXP_PREVIEW_USER1` for search
- Do not Add/Save security groups in v1; do not break Default User Group

## Cleanup

- Read-only scenarios: none
- Deferred create: delete group + unassign user if ever un-deferred

## Scenarios

### Scenario 1.1 — Security Groups chrome + env user search (catalog G11.4)

- **Priority:** P1
- **Tags:** @regression
- **Surface:** Admin
- **Catalog:** G11.4 · **Backlog:** B.13
- **Preconditions:** Users & Groups accessible
- **Steps:**
  1. Login Admin → Users & Groups — expected: authenticated users/groups chrome
  2. Locate **Security Groups** section (guide limiting admin view) — expected: section/list visible
  3. Search or browse for `AXP_USERNAME` and/or `AXP_PREVIEW_USER1` — expected: env user row found when present in lab
  4. Open read-only details if UI allows without Save — expected: Visible/Hidden campaign shuttle or membership chrome readable
  5. Cancel/close without Save — expected: no persistence change
- **Assertions:**
  - Security Groups chrome visible
  - Env user discoverable (or explicit empty with clear lab note)
  - No Add/Save in v1
- **Edge cases considered:**
  - Chosen/Select2 widgets on membership — read via accessible names
  - Do not remove current admin from groups that would lock out the suite
- **Mutating?** no (v1)
- **Cleanup / afterAll:** none
- **Env keys:** `AXP_USERNAME`, `AXP_PREVIEW_USER1`

### Scenario 1.2 — Create disposable Security Group then delete (catalog G11.5) — DEFERRED

- **Priority:** P2
- **Tags:** @regression
- **Surface:** Admin
- **Catalog:** G11.5
- **Status:** **Deferred** until restricted disposable users exist in env and cleanup ownership is confirmed
- **Preconditions (when un-deferred):** Dedicated cleanup ownership; optional restricted test user env key; prefix `AXP_SECURITY_GROUP_PREFIX`
- **Steps (documented — do not implement until un-deferred):**
  1. Security Groups → **Add+** → name from prefix → Visible/Hidden campaign shuttle for automation campaigns only → Save
  2. Optionally assign only disposable restricted user — never assign shared admin without restore plan
  3. Delete group; unassign user
- **Assertions (when un-deferred):**
  - Group created then removed
  - Default User Group intact
- **Edge cases considered:**
  - Mis-assign can hide all campaigns from operators — high blast
- **Mutating?** yes (when active)
- **Cleanup / afterAll:** delete group; unassign user
- **Env keys:** `AXP_SECURITY_GROUP_PREFIX`; restricted user TBD
- **Deferred reason:** Explicit defer Users & Groups create/delete without restricted cleanup users

## Not covered (and why)

- Campaign Display hide — `setup/audit-trail-and-display.md` G11.1
- Full Users CRUD / password resets — out of Outbound guide voice scope
