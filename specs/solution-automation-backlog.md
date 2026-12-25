# Solution automation scenario backlog

**Target surfaces:** Infinity Admin (`AXP_ADMIN_URL`) · ContactSPACE / Outreach Admin (iframe under Outbound Campaigns) · Infinity Agent (`AXP_AGENT_URL`)  
**URLs / credentials:** from env (`AXP_*`) — never hardcode labs, hosts, users, or passwords  
**Seed:** `tests/seed.spec.ts`  
**Date:** 2026-12-24  
**Scope:** Plans/docs only — solution **journeys** across the three UIs (not isolated unit chrome of one microservice)

## Overview

This backlog is the **Planner → Generator batch index** for solution-level E2E. It sits above surface catalogs:

| Index | What it covers |
| --- | --- |
| This file (`S.*`) | Cross-UI **solution journeys** + Generator next-5 |
| [`admin/administering-outbound-scenarios.md`](./admin/administering-outbound-scenarios.md) (`G1`–`G14`) | ContactSPACE Admin guide catalog |
| [`admin/contactspace-admin-backlog.md`](./admin/contactspace-admin-backlog.md) (`B.*`) | Prioritized Admin functional candidates |
| [`admin/preview/`](./admin/preview/), [`agent/preview/`](./agent/preview/) | Preview dial-mode Admin config vs Agent Start/offer/wrap |

**Chrome vs solution:** Infinity shell SSO, ContactSPACE sidebar opens, and dial-mode **Admin configure** can be COVERED while the true solution path (Start → Agent offer → wrap → Pause → cleanup) remains PARTIAL or MISSING. Do not treat menu smoke as E2E done.

**Safety (non-negotiable):** disposable `PW*` only for Start/Play; suite owns Pause; never Start shared/human/canonical names; unmap `#callerid` before trash; subtenant **1** first; no Buy Licenses / Stripe.

**Live explore (this Planner pass):** Playwright planner browser tools were **not** available. Gap notes reuse prior live inventories (embed 17 leaves, dialer types, Agent Available / device gate 2026-12-23–24) plus committed plans/tests under `specs/` and `tests/`.

---

## Status legend

| Status | Meaning |
| --- | --- |
| **COVERED** | Automated with meaningful assertions for that journey step |
| **PARTIAL** | Plan + tests exist but soft-skip, chrome-only, or solution path incomplete |
| **PLANNED** | Detailed plan exists; Generator not proving the journey yet (or only stubs) |
| **DEFERRED** | Explicitly out of scope until env/product/device gates clear |
| **MISSING** | No dedicated plan (or only a backlog pointer) for a needed solution step |

---

## Journey index

| Journey | Focus | Primary surfaces |
| --- | --- | --- |
| **S1** | Auth / SSO embed | Admin shell → CS iframe; Agent login |
| **S2** | Preview Admin configure → Start → Agent offer → wrap → Pause → cleanup | Admin + Agent |
| **S3** | Predictive (Admin then Agent) | Admin (+ Agent later) |
| **S4** | Timed Preview (Admin then Agent) | Admin (+ Agent later) |
| **S5** | Data lifecycle (upload, activate, filters, DNC, export) | CS Admin |
| **S6** | Reporting / Dashboards / Compliance Ofcom | CS Admin |
| **S7** | Multi-agent / subtenant 2 | Admin + Agent |
| **S8** | Solution-adjacent Admin depth (Publish, controls, users) | CS Admin |

---

### S1 — Auth / SSO embed

#### Scenario S1.1 — Infinity Admin Keycloak login + outbound shell chrome

- **Surfaces:** Infinity Admin
- **Priority:** P0 · **Tags:** @smoke @critical
- **Status:** COVERED
- **Depends on:** `.env` Admin URL + credentials; seed Admin
- **Suggested plan:** [`admin/infinity-admin-shell.md`](./admin/infinity-admin-shell.md)
- **Tests:** `tests/admin/infinity-admin-shell.spec.ts`
- **Mutating / cleanup:** none (read-only)
- **Notes:** Prerequisite chrome — not ContactSPACE functional depth

#### Scenario S1.2 — Outbound Campaigns SSO into ContactSPACE embed (no second login)

- **Surfaces:** Infinity Admin → Outreach iframe
- **Priority:** P0 · **Tags:** @smoke @critical
- **Status:** COVERED
- **Depends on:** S1.1; Outbound access for env user
- **Suggested plan:** [`admin/infinity-admin-shell.md`](./admin/infinity-admin-shell.md) + [`admin/contactspace-outreach-admin.md`](./admin/contactspace-outreach-admin.md)
- **Mutating / cleanup:** none
- **Notes:** Design hub §7 / AXP-11434; nested `admin_nomenu` frames via `OutreachAdminFrame`

#### Scenario S1.3 — ContactSPACE sidebar menu smoke (17 leaves)

- **Surfaces:** ContactSPACE Admin
- **Priority:** P0 · **Tags:** @smoke
- **Status:** PARTIAL (chrome COVERED; leaf purpose = not solution E2E)
- **Depends on:** S1.2
- **Suggested plan:** [`admin/contactspace-outreach-admin.md`](./admin/contactspace-outreach-admin.md)
- **Mutating / cleanup:** none; never Buy Licenses / Stripe
- **Notes:** Treat as inventory gate for S5–S6 / S8 — not “Data/Reporting done”

#### Scenario S1.4 — Infinity Agent Keycloak login + desktop shell

- **Surfaces:** Infinity Agent
- **Priority:** P0 · **Tags:** @smoke @critical
- **Status:** COVERED
- **Depends on:** seed Agent; `AXP_AGENT_URL`
- **Suggested plan:** [`agent/preview/agent-desktop-ready.md`](./agent/preview/agent-desktop-ready.md) (+ seed)
- **Mutating / cleanup:** none
- **Notes:** Presence **Available** chrome COVERED; device-ready path still gates S2

---

### S2 — Preview solution path (highest-value unfinished E2E)

Admin Preview **configure** is COVERED. Solution E2E (**Start → Available → offer → wrap → Pause → trash**) is **PARTIAL**: tests generated under `tests/agent/preview/offer-and-handle.spec.ts` but soft-skip when CX Logged Out / Phone Not connected. Finish when lab device is ready (`AXP_AGENT_REQUIRE_DEVICE=1` for hard CI).

#### Scenario S2.1 — Preview Admin disposable campaign configure (queue, TZ, phone, list)

- **Surfaces:** ContactSPACE Admin (via Infinity embed)
- **Priority:** P0 · **Tags:** @smoke @critical
- **Status:** COVERED
- **Depends on:** S1.2; `AXP_PREVIEW_*` (QUEUE1, phone, dataset path, prefix)
- **Suggested plan:** [`admin/preview/campaign-administration.md`](./admin/preview/campaign-administration.md)
- **Mutating / cleanup:** create `PW*` → suite `afterAll` Trash Dataset → unmap `#callerid` → trash; **no Start**; no phone delete in disposable suite
- **Maps:** G1.1–G1.5, G1.14, G3.5

#### Scenario S2.2 — Preview Admin canonical recreate (24h hours, dataset Active)

- **Surfaces:** ContactSPACE Admin
- **Priority:** P0 · **Tags:** @regression @critical
- **Status:** COVERED
- **Depends on:** S2.1 patterns; subtenant 1 = `AXP_USERNAME` party = QUEUE1
- **Suggested plan:** [`admin/preview/vj1preview-canonical-configuration.md`](./admin/preview/vj1preview-canonical-configuration.md)
- **Mutating / cleanup:** leftover-trash (unmap first) + recreate; green `afterAll` dataset → unmap → trash → **phone delete last** (canonical owns phone)
- **Notes:** Never Start canonical from Admin plans; Agent suite must not Start shared/canonical names

#### Scenario S2.3 — Agent desktop ready (presence / device gate)

- **Surfaces:** Infinity Agent
- **Priority:** P0 · **Tags:** @smoke @regression
- **Status:** PARTIAL (chrome COVERED; clear device gate still lab-dependent)
- **Depends on:** S1.4; prefer `AXP_USERNAME` ≡ `AXP_PREVIEW_USER1`
- **Suggested plan:** [`agent/preview/agent-desktop-ready.md`](./agent/preview/agent-desktop-ready.md)
- **Mutating / cleanup:** none; no Start
- **Notes:** Presence disabled while CX Logged Out / Phone Not connected — **Generator blocker** for hard offer asserts

#### Scenario S2.4 — Preview E2E happy path (Start → offer → Call → wrap → Pause)

- **Surfaces:** Agent (primary) + Admin (configure / Start / Pause / cleanup)
- **Priority:** P0 · **Tags:** @smoke @regression @critical
- **Status:** PARTIAL (implemented; soft-skips without device / dial capacity)
- **Depends on:** S2.1 or beforeAll mirror; S2.3 device clear; disposable `uniquePreviewCampaignName()` only
- **Suggested plan:** [`agent/preview/offer-and-handle.md`](./agent/preview/offer-and-handle.md) **1.1** (E2E-PV-01)
- **Mutating / cleanup:** **This suite owns Start + Pause**; Pause even on fail when Started; green trash: Pause → Trash Dataset → unmap → trash `PW*`; **no** Setup phone delete; never Start non-`PW*`
- **Maps:** Catalog E2E-PV-01 / AXP-51023

#### Scenario S2.5 — Preview offer-focused (offer → engage → required wrap → Pause)

- **Surfaces:** Agent + Admin Start/Pause
- **Priority:** P0 · **Tags:** @smoke @regression @critical
- **Status:** PARTIAL (same device gate as S2.4)
- **Depends on:** S2.3–S2.4 ownership rules
- **Suggested plan:** [`agent/preview/offer-and-handle.md`](./agent/preview/offer-and-handle.md) **1.4**
- **Mutating / cleanup:** same as S2.4; never leave offer hanging — wrap hard after offer; PSTN soft
- **Notes:** Prefer Generator landing here when device ready; optional `AXP_AGENT_REQUIRE_DEVICE=1`

#### Scenario S2.6 — No Preview offer while campaign Paused

- **Surfaces:** Agent + Admin Pause
- **Priority:** P1 · **Tags:** @regression
- **Status:** PARTIAL (plan + test; depends on S2.4 ownership)
- **Depends on:** Disposable campaign Paused; Agent Available
- **Suggested plan:** [`agent/preview/offer-and-handle.md`](./agent/preview/offer-and-handle.md) **1.2**
- **Mutating / cleanup:** Pause only; suite cleanup if file created campaign

#### Scenario S2.7 — Preview Skip / no-answer / callback / DNC Agent paths

- **Surfaces:** Agent (+ Admin DNC for E2E-PV-05)
- **Priority:** P2
- **Status:** DEFERRED
- **Depends on:** S2.4–S2.5 green on device; controlled destinations / DNC data
- **Suggested plan:** extend [`agent/preview/`](./agent/preview/) (E2E-PV-02…05) — not authored as full plans yet
- **Mutating / cleanup:** disposable only; DNC cleanup for automation number only

---

### S3 — Predictive (Admin then Agent)

#### Scenario S3.1 — Predictive Admin disposable configure (queue, optional CLI/list)

- **Surfaces:** ContactSPACE Admin
- **Priority:** P0 · **Tags:** @smoke @regression @critical
- **Status:** COVERED (Admin config; **no Start**)
- **Depends on:** Preview POM reuse; `AXP_PREDICTIVE_CAMPAIGN_PREFIX` / `AXP_PREDICTIVE_QUEUE1` (do not invent)
- **Suggested plan:** [`admin/predictive/campaign-administration.md`](./admin/predictive/campaign-administration.md) (G1.9 / B.1)
- **Mutating / cleanup:** prefix trash via suite `afterAll`; unmap before trash; **never Start**
- **Notes:** Unlocks Ofcom/AMD Admin depth — still **not** Agent talkpath

#### Scenario S3.2 — Predictive AMD / abandon announcement + attempts

- **Surfaces:** ContactSPACE Admin
- **Priority:** P1 · **Tags:** @regression
- **Status:** PLANNED / PARTIAL (plan + predictive suite may cover; confirm Generator asserts persist)
- **Depends on:** S3.1 disposable Predictive
- **Suggested plan:** [`admin/predictive/campaign-administration.md`](./admin/predictive/campaign-administration.md) (G1.10 / B.7)
- **Mutating / cleanup:** trash disposable; no Start; no shared Outcomes invent

#### Scenario S3.3 — Predictive Agent offer / connect / abandon proof

- **Surfaces:** Agent + Admin Start/Pause
- **Priority:** P1 · **Tags:** @critical (when product prioritizes)
- **Status:** MISSING (no Agent predictive plan tree yet)
- **Depends on:** S3.1; device gate; disposable `PW Predictive*`; Pause ownership
- **Suggested plan:** `specs/agent/predictive/` (to create) — mirror Preview ownership contract
- **Mutating / cleanup:** Start/Pause disposable only; same trash contract as S2; never shared campaigns
- **Notes:** True solution gap after Preview Agent lands

---

### S4 — Timed Preview (Admin then Agent)

#### Scenario S4.1 — Timed Preview Admin disposable (+ optional Recall Rules)

- **Surfaces:** ContactSPACE Admin
- **Priority:** P0 · **Tags:** @regression @critical
- **Status:** COVERED (Admin; no Start)
- **Depends on:** `AXP_TIMED_PREVIEW_*` / documented Preview queue reuse
- **Suggested plan:** [`admin/timed-preview/campaign-administration.md`](./admin/timed-preview/campaign-administration.md) (G1.7–G1.8 / B.2)
- **Mutating / cleanup:** prefix trash; no Start

#### Scenario S4.2 — Timed Preview Agent offer / handle (E2E-TPV-*)

- **Surfaces:** Agent + Admin Start/Pause
- **Priority:** P1
- **Status:** DEFERRED
- **Depends on:** S4.1; S2 Agent patterns proven on device
- **Suggested plan:** `specs/agent/timed-preview/` (later) — Admin stays under `admin/timed-preview/`
- **Mutating / cleanup:** disposable `PW TimedPreview*` only; Pause ownership

#### Scenario S4.3 — Preview Dialer Recall Rules (Admin thin delta)

- **Surfaces:** ContactSPACE Admin
- **Priority:** P2 · **Tags:** @regression
- **Status:** PLANNED (plan + generated spec; thin dialer-type delta)
- **Depends on:** Preview POM
- **Suggested plan:** [`admin/preview/dialer-recall-rules.md`](./admin/preview/dialer-recall-rules.md) (G1.6 / B.16)
- **Mutating / cleanup:** disposable prefix trash; no Start

---

### S5 — Data lifecycle

Menu smoke ≠ Data lifecycle. Functional depth lives in `data/data-management.md` (`D.*`) and List Manager advanced. Many `D.*` tests exist; treat remaining gaps as PLANNED until green in CI.

#### Scenario S5.1 — List Manager upload + Activate (automation dataset)

- **Surfaces:** ContactSPACE Admin
- **Priority:** P0 · **Tags:** @critical
- **Status:** COVERED (Preview/canonical path)
- **Depends on:** disposable/canonical campaign; `AXP_PREVIEW_DATASET_*`
- **Suggested plan:** [`admin/preview/`](./admin/preview/) + [`admin/data/list-manager-advanced.md`](./admin/data/list-manager-advanced.md)
- **Mutating / cleanup:** Trash Dataset while campaign exists; coordinate ownership with Preview suites

#### Scenario S5.2 — Import & Export search / Activate / Hide

- **Surfaces:** ContactSPACE Admin
- **Priority:** P0 · **Tags:** @regression @critical
- **Status:** PARTIAL (plan + substantial `data-management` tests; deepen vs chrome)
- **Depends on:** automation dataset from S5.1
- **Suggested plan:** [`admin/data/data-management.md`](./admin/data/data-management.md) D.1.* (G5 / G10.3 / B.4)
- **Mutating / cleanup:** Activate/Hide only automation-named rows; restore or Trash Dataset

#### Scenario S5.3 — Filters + Scheduling (disposable create/cleanup)

- **Surfaces:** ContactSPACE Admin
- **Priority:** P1 · **Tags:** @regression
- **Status:** PARTIAL / PLANNED (mutating blocks in data-management)
- **Depends on:** disposable campaign
- **Suggested plan:** [`admin/data/data-management.md`](./admin/data/data-management.md) D.3.* / D.4.* (G6 / B.14)
- **Mutating / cleanup:** delete only prefix filter/window rows

#### Scenario S5.4 — Internal DNC template + add/search/delete

- **Surfaces:** ContactSPACE Admin
- **Priority:** P0 · **Tags:** @regression
- **Status:** PARTIAL (requires `AXP_DNC_TEST_NUMBER`; skip when unset)
- **Depends on:** Data menu; optional disposable campaign
- **Suggested plan:** [`admin/data/data-management.md`](./admin/data/data-management.md) D.5.* (G7 / B.6)
- **Mutating / cleanup:** remove only env DNC test number

#### Scenario S5.5 — Data Load History + Callback Manager search/export

- **Surfaces:** ContactSPACE Admin
- **Priority:** P1 · **Tags:** @regression
- **Status:** PARTIAL
- **Depends on:** prior upload for history rows; empty callbacks OK
- **Suggested plan:** [`admin/data/data-management.md`](./admin/data/data-management.md) D.6.* / D.2.* (G8 / G9 / B.10–B.11)
- **Mutating / cleanup:** none in v1 search/export; bulk reassign DEFERRED

#### Scenario S5.6 — List Manager advanced (Existing Dataset, columns, Bulk Hide)

- **Surfaces:** ContactSPACE Admin
- **Priority:** P1
- **Status:** PLANNED / PARTIAL
- **Depends on:** S5.1
- **Suggested plan:** [`admin/data/list-manager-advanced.md`](./admin/data/list-manager-advanced.md) (G4)
- **Mutating / cleanup:** Bulk Hide only automation datasets; restore/trash

---

### S6 — Reporting / Dashboards / Compliance Ofcom

#### Scenario S6.1 — Outbound Reporting run one report (Ofcom or Dialer)

- **Surfaces:** ContactSPACE Admin
- **Priority:** P0 · **Tags:** @smoke @regression
- **Status:** PARTIAL (plan + generated run chrome; empty results OK)
- **Depends on:** embed Reporting leaf
- **Suggested plan:** [`admin/reporting/schedule-and-run.md`](./admin/reporting/schedule-and-run.md) (G13.6 / B.5)
- **Mutating / cleanup:** none (export optional)

#### Scenario S6.2 — Schedule Email reports (needs export email env)

- **Surfaces:** ContactSPACE Admin
- **Priority:** P1
- **Status:** PLANNED (gated on `AXP_DATA_EXPORT_EMAIL` when used)
- **Depends on:** D.1.16–D.1.18
- **Suggested plan:** [`admin/reporting/schedule-and-run.md`](./admin/reporting/schedule-and-run.md) + data-management
- **Mutating / cleanup:** delete only automation-scheduled exports

#### Scenario S6.3 — Outbound / Agent / Ofcom dashboards chrome

- **Surfaces:** ContactSPACE Admin
- **Priority:** P1 · **Tags:** @regression
- **Status:** PARTIAL (generated dashboard specs; stronger with Predictive context)
- **Depends on:** embed Dashboards; optional S3.1 for Ofcom row
- **Suggested plan:** [`admin/dashboards/outbound-dashboards.md`](./admin/dashboards/outbound-dashboards.md) (G14 / B.15 / B.20)
- **Mutating / cleanup:** builder Cancel without Save All; no custom persist

#### Scenario S6.4 — Compliance Configuration Ofcom rules (read-only)

- **Surfaces:** ContactSPACE Admin
- **Priority:** P1 · **Tags:** @regression
- **Status:** PARTIAL (chrome + soft tabs; Mark compliant deferred)
- **Depends on:** Compliance leaf; optional disposable Predictive for Mark later
- **Suggested plan:** [`admin/compliance/configuration.md`](./admin/compliance/configuration.md) (B.8)
- **Mutating / cleanup:** none in v1; Mark only on disposable if ever enabled

---

### S7 — Multi-agent / subtenant 2 (later)

#### Scenario S7.1 — Dual Preview agents (`USER1` + `USER2`) offer race

- **Surfaces:** Agent ×2 + Admin Start/Pause
- **Priority:** P2
- **Status:** DEFERRED
- **Depends on:** S2.4–S2.5 stable; two Preview-capable env users
- **Suggested plan:** extend `specs/agent/preview/`
- **Mutating / cleanup:** one disposable campaign; Pause ownership; no shared Start

#### Scenario S7.2 — Subtenant 2 Admin + Agent Preview suite

- **Surfaces:** Admin + Agent (subtenant 2 party)
- **Priority:** P2
- **Status:** DEFERRED
- **Depends on:** dedicated sub2 env profile (do not mix sub2 login with sub1 QUEUE1)
- **Suggested plan:** parallel suite / env profile — not under current subtenant-1 Preview trees
- **Mutating / cleanup:** sub2-scoped `PW*` only

---

### S8 — Solution-adjacent Admin depth

These are high value for Outreach readiness / ops but are **not** the primary Agent call path.

#### Scenario S8.1 — Interface Editor Publish (automation campaign only)

- **Surfaces:** ContactSPACE Admin (Setup → Interface Editor)
- **Priority:** P0 · **Tags:** @smoke @critical
- **Status:** MISSING (smoke open only; no dedicated plan/POM/tests)
- **Depends on:** automation-named campaign interface row (Preview canonical or Predictive)
- **Suggested plan:** `specs/admin/setup/interface-editor-publish.md` (to create from B.3)
- **Mutating / cleanup:** Publish only automation row; never non-`PW*` / shared interfaces
- **Notes:** Guide §4.4 / E2E-UI-01 — best Admin gap if Agent device still blocked

#### Scenario S8.2 — Campaign Controls (Copy, Outstanding Callbacks, Recycle chrome)

- **Surfaces:** ContactSPACE Admin
- **Priority:** P1
- **Status:** PLANNED / PARTIAL
- **Depends on:** disposable campaigns; discovery for Field Manager / Health Checker
- **Suggested plan:** [`admin/campaigns/campaign-controls.md`](./admin/campaigns/campaign-controls.md) (G3 / B.18)
- **Mutating / cleanup:** trash copies; no Recycle on shared data; no Start

#### Scenario S8.3 — Campaign Display hide/restore + Audit Trail + KPI

- **Surfaces:** ContactSPACE Admin
- **Priority:** P1–P2
- **Status:** PLANNED / PARTIAL
- **Depends on:** automation prefix campaign
- **Suggested plan:** [`admin/setup/audit-trail-and-display.md`](./admin/setup/audit-trail-and-display.md), [`admin/setup/kpi-manager.md`](./admin/setup/kpi-manager.md) (G8.3 / G11.1 / B.9 / B.12 / B.17)
- **Mutating / cleanup:** restore Visible; clear only automation KPI rows; never Delete default KPIs

#### Scenario S8.4 — Users & Groups / Security Groups read-only

- **Surfaces:** ContactSPACE Admin
- **Priority:** P1
- **Status:** PLANNED / PARTIAL
- **Depends on:** `AXP_USERNAME` / `AXP_PREVIEW_USER1`
- **Suggested plan:** [`admin/users/security-groups.md`](./admin/users/security-groups.md) (G11.4 / B.13)
- **Mutating / cleanup:** none in v1; create/assign DEFERRED

#### Scenario S8.5 — Admin-owned campaign Play/Pause (without Agent)

- **Surfaces:** ContactSPACE Admin
- **Priority:** P1
- **Status:** DEFERRED
- **Depends on:** disposable-only + Pause ownership (prefer Agent suite for Start when Agent involved)
- **Suggested plan:** [`admin/campaigns/campaign-lifecycle.md`](./admin/campaigns/campaign-lifecycle.md) (G2.1)
- **Mutating / cleanup:** leave Paused; never Start shared; Agent Preview owns Start when proving offers

---

## Top 10 MISSING / PARTIAL solution scenarios (priority order)

| # | ID | Title | Status | Why it matters |
| --- | --- | --- | --- | --- |
| 1 | **S2.5** | Preview offer → wrap → Pause | PARTIAL | Core solution E2E; device gate unfinished |
| 2 | **S2.4** | Preview full Call/wrap E2E | PARTIAL | E2E-PV-01 full path; same device gate |
| 3 | **S2.3** | Agent device / Available gate | PARTIAL | Blocks hard asserts on 1–2 |
| 4 | **S8.1** | Interface Editor Publish | MISSING | Admin prerequisite for Outreach UI readiness |
| 5 | **S3.3** | Predictive Agent path | MISSING | Next dial-mode solution after Preview Agent |
| 6 | **S4.2** | Timed Preview Agent | DEFERRED | Catalog E2E-TPV-* still Admin-only |
| 7 | **S5.2** | Import & Export Activate/Hide depth | PARTIAL | Data lifecycle outside List Manager modal |
| 8 | **S5.4** | Internal DNC mutate (env number) | PARTIAL | Compliance-adjacent; needs `AXP_DNC_TEST_NUMBER` |
| 9 | **S6.3** | Ofcom dashboard with Predictive context | PARTIAL | Stronger after S3.1; still Admin-only metrics |
| 10 | **S2.7** | Preview Skip / NA / callback / DNC Agent | DEFERRED | Catalog E2E-PV-02…05 after happy path green |

**Do not confuse with already COVERED Admin chrome:** S1.1–S1.3, S2.1–S2.2, S3.1, S4.1 are **not** the unfinished solution path — they are prerequisites.

---

## Generator next 5 (recommended batch)

Start with unfinished **Agent Preview** when a lab station clears the device gate; otherwise pick the highest-value Admin solution gap (Publish).

| Order | Work | Plan / tests | Rationale |
| --- | --- | --- | --- |
| **1** | Heal / harden **offer-and-handle 1.4** (offer → engage → **required wrap** → Pause) on device-ready lab; use `AXP_AGENT_REQUIRE_DEVICE=1` in CI when station must prove | [`agent/preview/offer-and-handle.md`](./agent/preview/offer-and-handle.md) → `tests/agent/preview/offer-and-handle.spec.ts` | Unfinished solution E2E; Pause ownership already coded |
| **2** | Same suite **1.1** full Call/wrap + **1.2** Pause negative once 1.4 is green | same | Completes E2E-PV-01 breadth |
| **3** | **Agent desktop ready** device-bind / clear CX+Phone helpers if 1–2 still soft-skip | [`agent/preview/agent-desktop-ready.md`](./agent/preview/agent-desktop-ready.md) | Removes Generator blocker |
| **4** | **Interface Editor Publish** on automation-named campaign only (new plan + POM) | create `specs/admin/setup/interface-editor-publish.md` (from B.3 / S8.1) | Highest Admin MISSING while Agent waits on hardware |
| **5** | **Predictive Agent** plan scaffold **or** deepen **Import & Export / DNC** green paths if Agent predictive not prioritized | `specs/agent/predictive/` **or** [`admin/data/data-management.md`](./admin/data/data-management.md) | Next solution dial-mode vs data lifecycle |

**Batch rules:** disposable `PW*` only; never Start shared/human/canonical; Pause before soft-skip; subtenant 1 only; no Stripe/Buy Licenses.

---

## Explicitly defer

- Start/Play on shared, human, or canonical campaigns (Agent suite owns Start on disposable `PW*` only)
- Subtenant 2 suites (S7.2)
- Multi-agent race (S7.1)
- Predictive / Timed Preview **Agent** until Preview Agent offer/wrap is green on device (S3.3 / S4.2)
- E2E-PV-02…05 Skip / NA / callback / DNC Agent (S2.7)
- Buy Licenses / Call Credit / Stripe
- CLI Rotation; Agentless dial type (not in live `#dialertype`)
- Security Group create/assign; account Time Zone mutate; Recycle All on non-disposable
- Field Manager / Health Checker CRUD until Controls entry proven (B.18)
- Email Add Email campaign path (B.19)
- Unauthorized Outreach Admin until `AXP_USERNAME_NO_OUTREACH` (or similar) exists

---

## Counts (this backlog)

| Status | Count | Primary IDs |
| --- | --- | --- |
| **COVERED** | **7** | S1.1, S1.2, S1.4, S2.1, S2.2, S3.1, S4.1 |
| **PARTIAL** | **12** | S1.3, S2.3–S2.6, S3.2, S5.2–S5.5, S6.1, S6.3–S6.4 |
| **PLANNED** | **5** | S4.3, S5.6, S6.2, S8.2–S8.4 (overlap with PARTIAL where tests exist) |
| **DEFERRED** | **5** | S2.7, S4.2, S7.1, S7.2, S8.5 |
| **MISSING** | **2** | S8.1, S3.3 |
| **Total `S.*`** | **28** | S1.1–S8.5 |

*Note:* Some rows are dual-labeled PARTIAL/PLANNED in the narrative when tests exist but solution assertions are incomplete; the table counts each ID once under its **primary** status above.

| Journey | Scenario IDs | Count |
| --- | --- | --- |
| S1 Auth / SSO | S1.1–S1.4 | 4 |
| S2 Preview solution | S2.1–S2.7 | 7 |
| S3 Predictive | S3.1–S3.3 | 3 |
| S4 Timed Preview | S4.1–S4.3 | 3 |
| S5 Data lifecycle | S5.1–S5.6 | 6 |
| S6 Reporting / dashboards / compliance | S6.1–S6.4 | 4 |
| S7 Multi-agent / subtenant 2 | S7.1–S7.2 | 2 |
| S8 Admin depth | S8.1–S8.5 | 5 |
| **Total** | | **28** |

---

## Related docs

- Admin index: [`admin/README.md`](./admin/README.md)
- Agent index: [`agent/README.md`](./agent/README.md)
- Guide catalog `G.*`: [`admin/administering-outbound-scenarios.md`](./admin/administering-outbound-scenarios.md)
- Admin backlog `B.*`: [`admin/contactspace-admin-backlog.md`](./admin/contactspace-admin-backlog.md)
- Preview Admin cleanup contract: [`admin/preview/README.md`](./admin/preview/README.md)
- Preview Agent ownership: [`agent/preview/README.md`](./agent/preview/README.md)
- Design hub: [Outbound Outreach — Feature Design Hub](https://avaya.atlassian.net/wiki/spaces/cpto/pages/2959180622/Outbound+Outreach+Feature+Design+Hub)
- Project rules: [`AGENTS.md`](../AGENTS.md)
