# Test Plan: Compliance Configuration (Ofcom rules chrome)

**Target surface:** Admin  
**URLs:** from env (`AXP_ADMIN_URL`)  
**Seed:** tests/seed.spec.ts  
**Date:** 2026-12-22  
**Catalog:** *(not a G1–G14 TOC row — Compliance top-level menu)*  
**Backlog:** B.8  
**Related:** Compliance shell PARTIAL (`contactspace-outreach-admin.md` **3.2**); Ofcom dashboard chrome = G14.4 / `dashboards/outbound-dashboards.md` **1.4**; Ofcom report run = `reporting/schedule-and-run.md`; `specs/admin/administering-outbound-scenarios.md`; backlog index `contactspace-admin-backlog.md`  
**Guide / live:** Compliance shell `cs-compliance.html` (no nested iframe); tabs Configuration / Marketplace / Adherence / Log; Ofcom rule ids OFCOM-CONNECT / ABANDON / CLI / RING; Mark compliant controls

---

## Overview

Deepen Compliance beyond embed smoke **3.2**: Configuration tab Ofcom rule-id chrome (read-only), campaign compliance table chrome, soft tab-body switch for Marketplace / Adherence / Log. Optional **Mark compliant** on a disposable Predictive campaign only is **Deferred / gated** until Pause ownership and reverse path are clear. Prefer **read-only v1**.

## Preconditions

- Admin embed; Compliance top-level leaf opens (`cs-compliance.html`, shell-rendered — **no** nested `admin_nomenu`)
- Embed smoke **3.2** already proves shell tabs exist
- Do **not** Start/Play campaigns; do **not** Mark compliant on shared-lab / non-prefix campaigns
- Ofcom **dashboard** (`cs-dashboard-ofcom.html`) and Ofcom **report** are out of scope here (G14.4 / Reporting plans)

## Cleanup

- Scenarios 1.1–1.3: none (read-only)
- Scenario 1.4 (if ever un-gated): reverse Mark / restore prior compliance status on the disposable Predictive campaign only; never leave shared campaigns flipped

## Scenarios

### Scenario 1.1 — Configuration tab + Ofcom rule ids chrome (read-only)

- **Priority:** P1
- **Tags:** @regression
- **Surface:** Admin
- **Catalog:** — · **Backlog:** B.8
- **Preconditions:** Compliance shell reachable via `OutreachAdminFrame.complianceNavLink` / `cs-compliance.html`
- **Steps:**
  1. Login Admin → open Outbound Campaigns embed → **Compliance** — expected: Compliance shell loads (no nested iframe required)
  2. Select **Configuration** tab if not already active — expected: Configuration pane visible
  3. Assert Ofcom rule identifiers among: **OFCOM-CONNECT**, **OFCOM-ABANDON** (or ABANDON), **OFCOM-CLI** (or CLI), **OFCOM-RING** (or RING) — expected: four rule ids (or live equivalents) visible; accept casing/prefix variants
  4. Do **not** edit rule definitions, Publish, or toggle Mark compliant — expected: no mutation
- **Assertions:**
  - Configuration tab authenticated and readable
  - Four Ofcom-related rule identifiers present (soft-match live labels)
  - No shared-lab status flip
- **Edge cases considered:**
  - Lab may show abbreviated labels without `OFCOM-` prefix — assert recognizable CONNECT / ABANDON / CLI / RING tokens
  - Shell vs nested frame: Compliance is shell-only per inventory
- **Mutating?** no
- **Cleanup / afterAll:** none
- **Env keys:** none required

### Scenario 1.2 — Campaign compliance table chrome (read-only)

- **Priority:** P1
- **Tags:** @regression
- **Surface:** Admin
- **Catalog:** — · **Backlog:** B.8
- **Preconditions:** Configuration pane open (after 1.1 or re-open)
- **Steps:**
  1. On Compliance → **Configuration**, locate campaign compliance table / list — expected: table or grid chrome visible
  2. Assert column/header chrome for campaign identity + compliance-related status (accept live labels: campaign name, status, rule, compliant flag, etc.) — expected: readable headers
  3. Optional: locate a row for an automation-prefix campaign when present — expected: row match or empty OK on quiet labs
  4. Do **not** click Mark compliant / Save status on any row — expected: no mutation
- **Assertions:**
  - Campaign compliance table chrome present
  - Empty rows OK; when automation campaign exists, soft-assert discoverable
  - Read-only in v1
- **Edge cases considered:**
  - Quiet lab with no Predictive traffic still has chrome
  - Do not invent Start/Play to populate compliance metrics
- **Mutating?** no
- **Cleanup / afterAll:** none
- **Env keys:** optional `AXP_PREDICTIVE_CAMPAIGN_PREFIX` / disposable Predictive name for soft row match

### Scenario 1.3 — Marketplace / Adherence / Log tab switch (soft)

- **Priority:** P2
- **Tags:** @regression
- **Surface:** Admin
- **Catalog:** — · **Backlog:** B.8
- **Preconditions:** Compliance shell open; Configuration known baseline from 1.1
- **Steps:**
  1. From Compliance shell, click **Marketplace** — expected: tab selected; body content distinct from Configuration (not blank error / same Configuration-only pane)
  2. Click **Adherence** — expected: tab selected; body distinct from Marketplace
  3. Click **Log** — expected: tab selected; body distinct from Adherence
  4. Return to **Configuration** — expected: Configuration + Ofcom chrome still reachable
  5. Soft-assert only — do not deep-CRUD Marketplace listings, Adherence rules, or Log exports in v1
- **Assertions:**
  - Each tab activates without session loss / shell crash
  - Tab bodies differ (heading, region, or primary control set changes)
  - No Buy Licenses / payment / Publish paths exercised
- **Edge cases considered:**
  - Prior explore noted incomplete body switch — soft-assert content change; if a tab body is empty stub, document and still assert tab selected
  - Deep Marketplace / Adherence / Log functional coverage remains deferred (see Not covered)
- **Mutating?** no
- **Cleanup / afterAll:** none
- **Env keys:** none required

### Scenario 1.4 — Mark compliant on disposable Predictive only — DEFERRED / gated

- **Priority:** P2
- **Tags:** @regression
- **Surface:** Admin
- **Catalog:** — · **Backlog:** B.8
- **Status:** **Deferred / gated** — do not automate until Pause ownership and reverse path are confirmed for disposable Predictive only
- **Preconditions (when un-gated):** Disposable Predictive campaign from `AXP_PREDICTIVE_CAMPAIGN_PREFIX` (or suite-created B.1 / G1.9 campaign); never shared-lab canonical names; Mark control visible on that row
- **Steps (when un-gated):**
  1. Compliance → Configuration → locate disposable Predictive campaign row — expected: row found
  2. Record prior compliance status — expected: baseline captured
  3. **Mark compliant** (or equivalent) for that row only → confirm if prompted — expected: status updates for disposable row
  4. Re-open Configuration → assert disposable row shows compliant (or live equivalent) — expected: persisted for that campaign
  5. Reverse / unmark / restore prior status on the **same** disposable row — expected: baseline restored
  6. Never Mark shared campaigns; never Start/Play to force compliance
- **Assertions (when un-gated):**
  - Only disposable Predictive row mutated
  - Status reversible; suite leaves lab unchanged for that campaign
- **Edge cases considered:**
  - Without Pause ownership, Mark may interact with live dialing state — **do not invent Start/Play**
  - If reverse control absent, leave scenario Deferred
- **Mutating?** yes (when un-gated)
- **Cleanup / afterAll:** force restore prior compliance status on disposable Predictive only
- **Env keys:** `AXP_PREDICTIVE_CAMPAIGN_PREFIX` / disposable Predictive campaign name
- **Deferred reason:** Mark compliant gated until Pause ownership + reverse path clear; prefer read-only v1 (1.1–1.3)

## Not covered (and why)

- Ofcom Compliance **dashboard** metrics — G14.4 / `dashboards/outbound-dashboards.md` **1.4**
- Ofcom Compliance **Report** run — Reporting plan / backlog B.5
- Deep Marketplace / Adherence / Log CRUD, Publish, or payment — blast radius / needs focused re-explore
- Mark compliant on shared or Preview-only campaigns — disposable Predictive only when 1.4 un-gated
- Start/Play campaign to generate compliance traffic — no Pause ownership assumed
- Rule definition edit / delete of lab Ofcom defaults
