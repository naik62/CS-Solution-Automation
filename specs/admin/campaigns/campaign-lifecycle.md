# Test Plan: Campaign lifecycle (Play/Pause + Opening Hours activation window)

**Target surface:** Admin  
**URLs:** from env (`AXP_ADMIN_URL`)  
**Seed:** tests/seed.spec.ts  
**Date:** 2026-12-20  
**Catalog:** G2.1, G2.2, G10.1  
**Related:** Preview Opening Hours COVERED (G1.3/G1.4); dataset Activate COVERED (G2.3); `specs/admin/administering-outbound-scenarios.md`  
**Guide:** Playing or pausing campaigns (~p.46, ~p.134); Opening Hours as schedule control (~p.47)

---

## Overview

Deepen **Opening Hours** as an activation-window configuration (beyond timezone/24h already COVERED) and document **Play then Pause** as an explicitly **Deferred** mutating scenario until the suite owns Pause on disposable-only shared labs.

## Preconditions

- Disposable automation-prefix campaign
- `AXP_PREVIEW_TIMEZONE` (or dial-mode TZ key)
- Do not Start non-prefix campaigns
- Dataset Play/Pause remains owned by Preview / Import & Export plans (G2.3 / D.1.3)

## Cleanup

- Opening Hours mutate: suite trash disposable campaign if all passed
- Play/Pause: **Deferred** — if ever un-deferred, must leave **Paused** then trash; never leave Started

## Scenarios

### Scenario 1.1 — Play then Pause disposable campaign (catalog G2.1 / G10.1) — DEFERRED

- **Priority:** P1
- **Tags:** @regression
- **Surface:** Admin
- **Catalog:** G2.1, G10.1
- **Status:** **Deferred** on shared lab without Pause ownership
- **Preconditions (when un-deferred):** Disposable paused campaign; no live agent dependency; suite owns Pause; Status header controllable
- **Steps (documented — do not implement until un-deferred):**
  1. Campaigns → locate automation-prefix row — expected: Status shows Paused (or equivalent)
  2. Click **Start** / Play — expected: Status reflects active/playing
  3. Immediately click **Pause** — expected: Status Paused
  4. Confirm no non-prefix campaigns touched — expected: only automation row mutated
- **Assertions (when un-deferred):**
  - Status header reflects Play then Pause
  - Campaign left Paused before suite trash
- **Edge cases considered:**
  - Opening Hours may also gate release — do not rely solely on Play if outside hours
  - Agents may receive records if left Playing — **Pause ownership mandatory**
- **Mutating?** yes
- **Cleanup / afterAll:** must Pause then trash; skip entire Start path if Pause ownership unclear
- **Env keys:** disposable campaign prefix
- **Deferred reason:** Explicit catalog defer — Start/Play without Pause ownership on shared lab

### Scenario 1.2 — Opening Hours activation window config deepen (catalog G2.2)

- **Priority:** P1
- **Tags:** @regression
- **Surface:** Admin
- **Catalog:** G2.2 (PARTIAL deepen — hours config; live clock-hit Start deferred)
- **Preconditions:** Disposable campaign; `AXP_PREVIEW_TIMEZONE`
- **Steps:**
  1. Login Admin → Edit disposable → **Opening Hours** — expected: Timezone + day ticks + open/close times
  2. Set Timezone = env — expected: `#initiativetimezone` matches env
  3. Configure a non-trivial weekly window: tick a subset of days; set distinct open/close times (document values) — expected: controls accept values (guide schedule-during-week pattern)
  4. **Save** → reopen Opening Hours — expected: days/times/timezone persist
  5. Do **not** Start campaign to prove clock-hit activation — expected: config-only scenario
- **Assertions:**
  - Timezone persists from env
  - Day ticks and open/close times persist on reopen
  - Live “activates only inside window” proof deferred (needs clock control / Start ownership)
- **Edge cases considered:**
  - Canonical 24h path already COVERED — this scenario prefers a **partial-week** window to deepen G2.2
  - Unticked days = campaign should not operate per guide — assert ticks only, not runtime
- **Mutating?** yes
- **Cleanup / afterAll:** trash disposable campaign if all passed (or restore hours if sharing campaign with other suites — prefer dedicated disposable)
- **Env keys:** `AXP_PREVIEW_TIMEZONE`, disposable campaign prefix

## Not covered (and why)

- Dataset Activate/Pause List Manager — COVERED G2.3 / Preview
- Import & Export Activate/Pause — D.1.3 / D.1.4 / G10.3
- Live proof that dialer releases only inside Opening Hours — needs Start + time
