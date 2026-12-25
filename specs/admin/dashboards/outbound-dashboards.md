# Test Plan: Outbound Dashboards (Agent + Outbound Calls + Ofcom + builder)

**Target surface:** Admin  
**URLs:** from env (`AXP_ADMIN_URL`)  
**Seed:** tests/seed.spec.ts  
**Date:** 2026-12-20  
**Catalog:** G14.1–G14.4  
**Backlog:** B.15, B.20  
**Related:** Embed Dashboards nav PARTIAL (`contactspace-outreach-admin.md` 2.1); Predictive disposable unlocks Ofcom context (`predictive/campaign-administration.md`); `specs/admin/administering-outbound-scenarios.md`  
**Guide:** Agent Dashboards (~p.158–160); Outbound Calls (~p.160–163); live Ofcom Compliance dashboard

---

## Overview

Read-only chrome and expand/refresh coverage for Dashboards → Outbound (Agent Dashboard, Outbound Calls), custom builder open-without-Save, and Ofcom Compliance column chrome. Empty agent/campaign rows OK on quiet labs.

## Preconditions

- Admin embed; Dashboards → Outbound (`cs-dashboards.html`) and Ofcom leaf open
- Optional automation / Predictive campaign name for row match
- Do **not** Save All on custom dashboard builder; do not Start campaigns

## Cleanup

- None for read-only / Cancel paths
- If a custom dashboard were accidentally saved: delete only automation-named dashboards (prefer never Save)

## Scenarios

### Scenario 1.1 — Agent Dashboard expand + status legend (catalog G14.1)

- **Priority:** P1
- **Tags:** @regression
- **Surface:** Admin
- **Catalog:** G14.1 · **Backlog:** B.20 sibling
- **Preconditions:** Dashboards → Outbound opens
- **Steps:**
  1. Login Admin → Dashboards → **Outbound** — expected: Outbound dashboards shell
  2. **Expand+** Agent Dashboard — expected: agent monitoring region visible
  3. Assert status legend / modes include guide set where shown: Paused, Available, Previewing, Dialing, Talking, Wrapping — expected: labels visible (accept live casing)
  4. Assert table headers include Name, Status, Time, Campaign (accept equivalents) — expected: header row present
- **Assertions:**
  - Agent Dashboard expanded chrome visible
  - Status labels and headers present
  - Empty agent rows OK if lab quiet
- **Edge cases considered:**
  - Logged-out agents disappear per guide — empty OK
- **Mutating?** no
- **Cleanup / afterAll:** none
- **Env keys:** none required

### Scenario 1.2 — Outbound Calls Expand + Auto Refresh On (catalog G14.2)

- **Priority:** P1
- **Tags:** @regression
- **Surface:** Admin
- **Catalog:** G14.2 · **Backlog:** B.20
- **Preconditions:** Optional automation campaign name for row match
- **Steps:**
  1. Dashboards → Outbound → **Expand+** Outbound Calls — expected: campaign metrics table
  2. Enable **Auto Refresh On** if control present — expected: toggle On without error
  3. Assert columns among: Total, Available, %Available, %Complete, Today, Now, Fresh, Contacted, Completed, Callbacks (accept live labels) — expected: column chrome
  4. Optional: locate row for env automation campaign — expected: row match or empty OK
- **Assertions:**
  - Outbound Calls dashboard expanded
  - Column chrome present
  - Auto Refresh can be set On without session loss
- **Edge cases considered:**
  - Quiet lab may show zeros — still valid
- **Mutating?** no (refresh toggle only)
- **Cleanup / afterAll:** none (leave Auto Refresh as found if needed)
- **Env keys:** optional automation campaign name

### Scenario 1.3 — Custom dashboard builder open without Save All (catalog G14.3)

- **Priority:** P2
- **Tags:** @regression
- **Surface:** Admin
- **Catalog:** G14.3 · **Backlog:** B.20
- **Preconditions:** Outbound dashboards builder entry available
- **Steps:**
  1. Open **Add New Dashboard** / builder UI — expected: builder chrome
  2. Assert Save All / persist controls exist but **do not click Save All** — expected: controls visible
  3. **Cancel** / close builder — expected: no new persisted custom dashboard
- **Assertions:**
  - Builder chrome visible
  - No automation-named custom dashboard left behind
- **Edge cases considered:**
  - Accidental Save → delete only prefix-named dashboard in cleanup
- **Mutating?** no if Cancel
- **Cleanup / afterAll:** delete accidental automation-named custom dashboard if any
- **Env keys:** optional `AXP_DASHBOARD_PREFIX`

### Scenario 1.4 — Ofcom Compliance dashboard column chrome (catalog G14.4)

- **Priority:** P1
- **Tags:** @regression
- **Surface:** Admin
- **Catalog:** G14.4 · **Backlog:** B.15
- **Preconditions:** Dashboards → Ofcom Compliance (`cs-dashboard-ofcom.html`); optional Predictive campaign after G1.9
- **Steps:**
  1. Open **Ofcom Compliance** dashboard — expected: heading/columns chrome
  2. Assert compliance metric columns visible (accept live labels — abandon/AMD-related metrics when present) — expected: readable table/headers
  3. Optional: row for env Predictive / automation campaign — expected: match or empty OK
- **Assertions:**
  - Ofcom dashboard authenticated and columns visible
  - Read-only; no rule Publish / Compliance mutation
- **Edge cases considered:**
  - Compliance **rules** editor is backlog B.8 — out of scope
  - Without Predictive traffic, metrics may be empty
- **Mutating?** no
- **Cleanup / afterAll:** none
- **Env keys:** optional `AXP_PREDICTIVE_CAMPAIGN_PREFIX` / campaign name

## Not covered (and why)

- Live Agent status transitions — Agent surface
- Compliance Ofcom rules / Configuration chrome — [`compliance/configuration.md`](../compliance/configuration.md) / backlog **B.8**
- Saving custom dashboards permanently — mutating / clutter
