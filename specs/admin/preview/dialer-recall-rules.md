# Test Plan: Preview Using Dialer Recall Rules (thin delta)

**Target surface:** Admin  
**URLs:** from env (`AXP_ADMIN_URL`)  
**Seed:** tests/seed.spec.ts  
**Date:** 2026-12-20  
**Catalog:** G1.6 · **Backlog:** B.16  
**Related:** `specs/admin/preview/campaign-administration.md` (plain Preview COVERED — do not rewrite), `specs/admin/timed-preview/campaign-administration.md`  
**Guide:** Preview - Using Dialer Recall Rules (~p.18–22)

---

## Overview

Thin delta on the existing Preview Campaign Admin plan: create (or edit) a disposable campaign and set **Dialer Type** to **Preview - Using Dialer Recall Rules**, assert type and optional Overall Attempts / Dialer Outcome Settings persist. Reuse Preview prefix / queue / cleanup contracts; do not duplicate full Preview create+upload suite unless Generator shares helpers.

## Preconditions

- Preview plan env keys available (`AXP_PREVIEW_CAMPAIGN_PREFIX`, `AXP_PREVIEW_QUEUE1`, optional TZ/phone)
- Prefer dedicated disposable name still under Preview prefix (or document `AXP_PREVIEW_RECALL_SUFFIX`)
- Do not Start; do not rewrite plain Preview scenarios

## Cleanup

- Same as Preview disposable plan: `afterAll` only if all passed; Trash Dataset → unmap → trash prefix; **no** Setup phone delete in this file

## Scenarios

### Scenario 1.1 — Preview Dialer Type with Recall Rules (catalog G1.6)

- **Priority:** P2
- **Tags:** @regression
- **Surface:** Admin
- **Catalog:** G1.6 · **Backlog:** B.16
- **Preconditions:** Admin embed; Preview queue env present
- **Steps:**
  1. Login Admin → Campaigns → **Add** disposable name from `AXP_PREVIEW_CAMPAIGN_PREFIX` → **Create** — expected: row visible
  2. Edit → **Dialer** → Dialer Type = **Preview - Using Dialer Recall Rules** (live option ~`8`) — expected: type selected; Dial Rate fixed 1; Recall Rules / Dialer Outcome Settings chrome visible
  3. Optionally set **Overall Attempts** to a small lab-safe value; leave Complete Outcome on an existing lab option — expected: accepted
  4. Spot-check recall rule rows for No Contact outcomes (labels as live) — expected: chrome present; do not invent outcome names
  5. **Avaya Infinity** → queue = `AXP_PREVIEW_QUEUE1` → **Save** → Close — expected: save succeeds (accept recycle confirm if shown for disposable only)
  6. List + reopen Dialer — expected: Campaign Type / Dialer Type reflects Recall Rules Preview variant; queue persists
- **Assertions:**
  - Dialer Type persists as Preview - Using Dialer Recall Rules
  - Recall Rules section visible when type selected
  - Queue matches `AXP_PREVIEW_QUEUE1`
  - No Start; no CLI Rotation
- **Edge cases considered:**
  - Save may prompt recycle warning when changing dialer type — confirm only on disposable
  - Do not change shared Interface Editor Complete Outcome definitions
- **Mutating?** yes
- **Cleanup / afterAll:** Preview prefix trash contract (no phone delete)
- **Env keys:** `AXP_PREVIEW_CAMPAIGN_PREFIX`, `AXP_PREVIEW_QUEUE1`, optional `AXP_PREVIEW_TIMEZONE`

## Not covered (and why)

- Full List Manager upload / phone map — owned by `preview/campaign-administration.md`
- Live re-attempt timing after No Answer — needs Agent + time control
- Timed Preview Recall Rules — `timed-preview/campaign-administration.md` 1.2
