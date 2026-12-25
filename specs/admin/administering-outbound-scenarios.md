# Test Plan catalog: Administering Avaya Infinity Outbound (full guide)

**Source PDF:** administeringavayainfinityoutbound-20260918_153002.pdf (Issue 1, April 2026)  
**Extract:** `specs/admin/_administering-outbound-full-extract.md`  
**TOC:** `specs/admin/_administering-outbound-toc.md`  
**Date:** 2026-12-20  
**Surface:** Admin (ContactSPACE iframe under Infinity Outbound Campaigns)  
**URLs:** from env (`AXP_ADMIN_URL`); credentials `AXP_USERNAME` / `AXP_PASSWORD`  
**Seed:** `tests/seed.spec.ts`

## How to use this catalog

- Scenario IDs are **`G<section>.<n>`** (Guide catalog). Do not collide with Data **`D.*`**, Preview **`1.x` / `2.x`**, or backlog **`B.*`**.
- **Status:** `COVERED` = automated with meaningful assertions; `PARTIAL` = chrome/smoke or partial functional; `CANDIDATE` = planned, not yet automated as functional coverage.
- For **Data** guide chapters already detailed in [`data/data-management.md`](./data/data-management.md), this catalog lists **compact rows** that point at `D.*` IDs — do not duplicate all 46 scenarios here.
- Mutating flows: use disposable names from `AXP_PREVIEW_CAMPAIGN_PREFIX` (default `PW Auto`) / dial-mode prefixes (`PW Predictive`, `PW TimedPreview`) via helpers; suite `afterAll` cleanup only when all tests passed; never hardcode hosts, phones, queues, or emails.
- **Do not** Start/Play shared-lab campaigns without Pause ownership; never click Buy Licenses / Stripe.

## Coverage vs existing automation

| Area | Plan / tests | Catalog status |
| --- | --- | --- |
| Infinity shell SSO + chrome | `infinity-admin-shell.md` → `tests/admin/infinity-admin-shell.spec.ts` | COVERED (prerequisite) |
| ContactSPACE menu smoke opens | `contactspace-outreach-admin.md` → `tests/admin/contactspace-outreach-admin.spec.ts` | PARTIAL (chrome only for many leaves) |
| Preview Campaign Admin disposable | `preview/campaign-administration.md` → `tests/admin/preview/campaign-administration.spec.ts` | COVERED (create Preview, TZ, queue, phone, List Manager, cleanup) |
| Preview canonical (automation-owned) | `preview/vj1preview-canonical-configuration.md` → `tests/admin/preview/…` | COVERED (exact resolved name / empty → `PW Auto Canon <stamp>`, 24h hours, dataset Active, cleanup) |
| Data Ch.4 detailed plan | `data/data-management.md` (**D.1–D.6**, 46 scenarios) | Planned detail — Generator not assumed done; catalog links `D.*` |
| Prioritized backlog | `contactspace-admin-backlog.md` (**B.1–B.20**) | Index; map to `G.*` below |

**Menu → guide section map (ContactSPACE shell)**

| Guide section | Primary shell menu |
| --- | --- |
| G1 Editing Campaigns | Campaigns → Edit / Campaign Manager tabs |
| G2 Activate/deactivate campaigns | Campaigns Play/Pause; Opening Hours; List Manager dataset Play/Pause |
| G3 Managing Campaigns (tools) | Campaigns → Controls kebab (Copy, Trash, Field Manager, Health Checker, List Manager, Outstanding Callbacks, Recycle Helper, Assigned Records) |
| G4 Loading & monitoring data | Campaigns → List Manager |
| G5 Pulling / collating raw data | Data → Import & Export |
| G6 Filtering data | Data → Filters (+ Scheduling; Campaign Manager / List Manager activate paths) |
| G7 Internal DNC | Data → Internal DNC |
| G8 System queries | Data → Data Load History; Setup → Audit Trail |
| G9 Agent callbacks | Campaigns → Outstanding Callbacks; Data → Callback Manager |
| G10 Managing campaigns (ops) | Campaigns Play/Pause; List Manager; Data → Import & Export Activate/Pause |
| G11 Managing desktop | Setup → Campaign Settings (Campaign Display); Data → Import & Export Hide; List Manager Bulk Hide; Users & Groups → Security Groups |
| G12 Campaign groups | Campaigns → Manage Campaign Groups |
| G13 Scheduling reports | Data → Import & Export Schedule Email / Export Templates; Setup → Time Zone |
| G14 Dashboards | Dashboards → Outbound (Agent / Outbound Calls) |

---

## Scenarios by guide section / menu

### G1 Editing Campaigns (Campaigns)

**Guide:** Creating a new campaign (p.11); Editing (p.12–13); Opening Hours (p.14–15); Dialer (p.15–36); Productivity (p.37–41); CLI Rotation (p.42–43); Avaya Infinity (p.44–45).  
**Shell:** Campaigns (`cs-campaigns.html` → `initiatives.php`) → Campaign Manager (`CreateInitiative.php`).

#### Scenario G1.1 — Create campaign via Add+

- **Priority:** P0 · **Tags:** @smoke @critical · **Surface:** Admin
- **Guide ref:** Creating a new campaign — PDF ~p.11–12
- **Preconditions / env:** Seed Admin; Outbound embed; disposable name from `AXP_PREVIEW_CAMPAIGN_PREFIX` (default `PW Auto`) + stamp
- **Rough steps:** Campaigns → **Add** → name from prefix → Create → search list
- **Assertions:** Row visible with automation name; Campaign Type present
- **Mutating?** yes · **Cleanup?** suite `afterAll` trash prefix campaigns
- **Status:** COVERED
- **Maps to:** `preview/campaign-administration.md` 1.2; backlog —; Suggested folder: `specs/admin/preview/`

#### Scenario G1.2 — Edit campaign General Caller ID

- **Priority:** P0 · **Tags:** @regression @critical · **Surface:** Admin
- **Guide ref:** Editing your campaign — PDF ~p.12–13
- **Preconditions / env:** Disposable/canonical campaign; `AXP_PREVIEW_PHONE_NUMBER` in Setup phones
- **Rough steps:** Edit → General → `#callerid` = env phone → Save → reopen
- **Assertions:** Caller ID option matches env phone
- **Mutating?** yes · **Cleanup?** unmap then trash (suite)
- **Status:** COVERED
- **Maps to:** Preview 2.2–2.3 / canonical; Suggested folder: `specs/admin/preview/`

#### Scenario G1.3 — Opening Hours timezone

- **Priority:** P0 · **Tags:** @regression @critical · **Surface:** Admin
- **Guide ref:** Opening Hours TAB — PDF ~p.14–15
- **Preconditions / env:** `AXP_PREVIEW_TIMEZONE`
- **Rough steps:** Opening Hours → select timezone → Save → reopen
- **Assertions:** `#initiativetimezone` persists env timezone
- **Mutating?** yes · **Cleanup?** campaign trash suite
- **Status:** COVERED
- **Maps to:** Preview 2.1

#### Scenario G1.4 — Opening Hours day ticks / 24h window

- **Priority:** P0 · **Tags:** @regression · **Surface:** Admin
- **Guide ref:** Opening Hours — PDF ~p.14–15, ~p.47
- **Preconditions / env:** Canonical or disposable campaign
- **Rough steps:** Opening Hours → tick days → set open/close (canonical: 24h) → Save
- **Assertions:** Days/times persist on reopen
- **Mutating?** yes · **Cleanup?** suite
- **Status:** COVERED (canonical 24h); disposable may be PARTIAL if only timezone asserted
- **Maps to:** `preview/vj1preview-canonical-configuration.md`

#### Scenario G1.5 — Dialer Type Preview

- **Priority:** P0 · **Tags:** @smoke @critical · **Surface:** Admin
- **Guide ref:** Preview dialer — PDF ~p.17
- **Preconditions / env:** Disposable campaign
- **Rough steps:** Dialer → Dialer Type = Preview → Save → assert list Campaign Type
- **Assertions:** Dialer Type Preview persisted
- **Mutating?** yes · **Cleanup?** suite
- **Status:** COVERED
- **Maps to:** Preview 1.3

#### Scenario G1.6 — Dialer Type Preview with Recall Rules

- **Priority:** P2 · **Tags:** @regression · **Surface:** Admin
- **Guide ref:** Preview - Using Dialer Recall Rules — PDF ~p.18–22
- **Preconditions / env:** Disposable prefix campaign
- **Rough steps:** Create → Dialer Type = Preview - Using Dialer Recall Rules → optional Overall Attempts / outcome settings → Save → reopen
- **Assertions:** Dialer Type / Campaign Type reflect Recall Rules variant; settings persist if set
- **Mutating?** yes · **Cleanup?** suite trash
- **Status:** CANDIDATE
- **Maps to:** backlog **B.16**
- **Detailed plan:** [`preview/dialer-recall-rules.md`](./preview/dialer-recall-rules.md) Scenario **1.1**

#### Scenario G1.7 — Dialer Type Timed Preview

- **Priority:** P0 · **Tags:** @regression @critical · **Surface:** Admin
- **Guide ref:** Times Preview — PDF ~p.23
- **Preconditions / env:** Prefix e.g. `AXP_TIMED_PREVIEW_CAMPAIGN_PREFIX`; queue/timezone from `AXP_*` (document reuse of Preview keys)
- **Rough steps:** Create disposable → Dialer Type = Timed Preview → Opening Hours TZ → Infinity queue → Save
- **Assertions:** Type Timed Preview; queue from env; no Start
- **Mutating?** yes · **Cleanup?** suite
- **Status:** CANDIDATE
- **Maps to:** backlog **B.2**
- **Detailed plan:** [`timed-preview/campaign-administration.md`](./timed-preview/campaign-administration.md) Scenario **1.1**

#### Scenario G1.8 — Dialer Type Timed Preview with Recall Rules

- **Priority:** P2 · **Tags:** @regression · **Surface:** Admin
- **Guide ref:** Timed Preview - Using Recall Rules — PDF ~p.24–28
- **Preconditions / env:** Same as G1.7
- **Rough steps:** Dialer Type = Timed Preview - Using Dialer Recall Rules → Save → assert
- **Assertions:** Type persisted
- **Mutating?** yes · **Cleanup?** suite
- **Status:** CANDIDATE
- **Maps to:** B.2 sibling
- **Detailed plan:** [`timed-preview/campaign-administration.md`](./timed-preview/campaign-administration.md) Scenario **1.2**

#### Scenario G1.9 — Dialer Type Predictive + Infinity queue

- **Priority:** P0 · **Tags:** @smoke @regression @critical · **Surface:** Admin
- **Guide ref:** Predictive Dialer — PDF ~p.29–33; Avaya Infinity TAB ~p.44–45
- **Preconditions / env:** Suggested `AXP_PREDICTIVE_CAMPAIGN_PREFIX` / `AXP_PREDICTIVE_QUEUE1` (do not invent values)
- **Rough steps:** Create → Dialer Type Predictive → Infinity queue → optional `#callerid` → Save → list type
- **Assertions:** Predictive persisted; queue label from env; no Start
- **Mutating?** yes · **Cleanup?** suite
- **Status:** CANDIDATE
- **Maps to:** backlog **B.1**
- **Detailed plan:** [`predictive/campaign-administration.md`](./predictive/campaign-administration.md) Scenario **1.1**

#### Scenario G1.10 — Predictive AMD / abandon announcement + attempts

- **Priority:** P1 · **Tags:** @regression · **Surface:** Admin
- **Guide ref:** Predictive AMD advanced — PDF ~p.34–36
- **Preconditions / env:** Disposable Predictive (G1.9); do not Start
- **Rough steps:** Dialer → AMD On if present → abandon/AMD message select by label pattern → Overall Attempts safe values → Save → reopen
- **Assertions:** AMD/announcement/attempts persist
- **Mutating?** yes · **Cleanup?** suite
- **Status:** CANDIDATE
- **Maps to:** backlog **B.7**
- **Detailed plan:** [`predictive/campaign-administration.md`](./predictive/campaign-administration.md) Scenario **1.2**

#### Scenario G1.11 — Productivity Auto Wrap enable (disposable)

- **Priority:** P2 · **Tags:** @regression · **Surface:** Admin
- **Guide ref:** Auto Wrap — PDF ~p.37–38
- **Preconditions / env:** Disposable campaign; prefer not inventing new Outcomes — use existing lab outcome if required
- **Rough steps:** Productivity → enable Auto Wrap → set timeout / next status (Available|Pause|Logout) → Save → reopen → disable or leave and trash campaign
- **Assertions:** Auto Wrap checkbox/settings persist
- **Mutating?** yes · **Cleanup?** suite trash (do not delete shared Pause Reasons)
- **Status:** CANDIDATE
- **Maps to:** —
- **Detailed plan:** [`campaigns/campaign-manager-extras.md`](./campaigns/campaign-manager-extras.md) Scenario **1.1**

#### Scenario G1.12 — Call Back Time Addition default (disposable)

- **Priority:** P2 · **Tags:** @regression · **Surface:** Admin
- **Guide ref:** Call Back Time Addition — PDF ~p.39–41
- **Preconditions / env:** Disposable campaign
- **Rough steps:** Productivity → change Campaign Callback default from 7 days to a short lab-safe value → Save → reopen → restore or trash
- **Assertions:** Callback time addition value persists
- **Mutating?** yes · **Cleanup?** restore default or trash campaign; Interface Editor Outcome Group Display Call Back Dialog = separate CANDIDATE (high blast if shared)
- **Status:** CANDIDATE
- **Maps to:** —
- **Detailed plan:** [`campaigns/campaign-manager-extras.md`](./campaigns/campaign-manager-extras.md) Scenario **1.2**

#### Scenario G1.13 — CLI Rotation TAB entries

- **Priority:** P2 · **Tags:** @regression · **Surface:** Admin
- **Guide ref:** CLI Rotation TAB — PDF ~p.42–43
- **Preconditions / env:** Multiple Setup phones in env (today only `AXP_PREVIEW_PHONE_NUMBER` — need additional keys before automate)
- **Rough steps:** CLI Rotation → Add+ attempt→CLI map → Save → reopen
- **Assertions:** Rotation rows persist
- **Mutating?** yes · **Cleanup?** remove rotation rows / trash campaign
- **Status:** CANDIDATE (**deferred** unless product requires — Preview path uses General `#callerid` only)
- **Maps to:** backlog Explicitly defer CLI Rotation
- **Detailed plan:** [`campaigns/campaign-manager-extras.md`](./campaigns/campaign-manager-extras.md) Scenario **1.3** (Deferred)

#### Scenario G1.14 — Avaya Infinity associated queue

- **Priority:** P0 · **Tags:** @critical · **Surface:** Admin
- **Guide ref:** Avaya Infinity TAB — PDF ~p.44–45
- **Preconditions / env:** `AXP_PREVIEW_QUEUE1` (or predictive queue key)
- **Rough steps:** Avaya Infinity → Associated Infinity Queue = env label → Save
- **Assertions:** Selected option matches env queue label
- **Mutating?** yes · **Cleanup?** suite
- **Status:** COVERED (Preview QUEUE1)
- **Maps to:** Preview 1.4 / canonical

---

### G2 Activating and deactivating campaigns

**Guide:** Playing or pausing campaigns (p.46); Opening Hours (p.47); Playing or pausing datasets (p.48).  
**Shell:** Campaigns list Start/Pause; Campaign Manager Opening Hours; List Manager dataset Activate/Pause.

#### Scenario G2.1 — Play then Pause disposable campaign (owned Pause)

- **Priority:** P1 · **Tags:** @regression · **Surface:** Admin
- **Guide ref:** Playing or pausing campaigns — PDF ~p.46, ~p.134
- **Preconditions / env:** Disposable paused campaign with no live agent dependency; suite owns Pause
- **Rough steps:** Campaigns → Start on automation row → assert Status → Pause → assert Paused
- **Assertions:** Status header reflects Play then Pause; no non-prefix campaigns touched
- **Mutating?** yes · **Cleanup?** leave Paused; suite trash
- **Status:** CANDIDATE (**deferred** on shared lab without Pause ownership — see Explicitly defer)
- **Maps to:** backlog Explicitly defer Start/Play
- **Detailed plan:** [`campaigns/campaign-lifecycle.md`](./campaigns/campaign-lifecycle.md) Scenario **1.1** (Deferred)

#### Scenario G2.2 — Opening Hours as schedule control (config assert)

- **Priority:** P1 · **Tags:** @regression · **Surface:** Admin
- **Guide ref:** Opening Hours activate path — PDF ~p.47
- **Preconditions / env:** Disposable campaign; `AXP_PREVIEW_TIMEZONE`
- **Rough steps:** Opening Hours → configure days/times → Save (do not rely on clock-hit Start)
- **Assertions:** Hours/timezone persist (same surface as G1.3/G1.4)
- **Mutating?** yes · **Cleanup?** suite
- **Status:** PARTIAL — hours config COVERED; “activates only in window” live proof deferred
- **Maps to:** Preview Opening Hours scenarios
- **Detailed plan:** [`campaigns/campaign-lifecycle.md`](./campaigns/campaign-lifecycle.md) Scenario **1.2** (PARTIAL deepen)

#### Scenario G2.3 — Activate / Pause dataset via List Manager

- **Priority:** P0 · **Tags:** @regression @critical · **Surface:** Admin
- **Guide ref:** Playing or pausing datasets — PDF ~p.48, ~p.73, ~p.135–136
- **Preconditions / env:** Automation dataset on prefix/canonical campaign (`AXP_PREVIEW_DATASET_UPLOAD_NAME` / list name pattern)
- **Rough steps:** List Manager → Activate automation dataset → assert Active → optional Pause then re-Activate for ownership
- **Assertions:** Active column / Play-Pause state for automation row only
- **Mutating?** yes · **Cleanup?** Trash Dataset then campaign (suite); coordinate Preview ownership
- **Status:** COVERED (canonical Activate); Pause path PARTIAL/CANDIDATE if not asserted
- **Maps to:** Preview 2.4 / canonical; Import & Export Activate → **D.1.3**

---

### G3 Managing Campaigns (Campaigns Controls tools)

**Guide:** Copy (p.49); Trash (p.50); Field Manager (p.51–57); Health Checker (p.58); List Manager (p.59–61); Outstanding Callbacks (p.62–63); Recycle Helper (p.64–65); Assigned Records (p.66).  
**Shell:** Campaigns → Controls kebab (live: List Manager, Trash; Field Manager / Health Checker may be hidden DOM — discovery first).

#### Scenario G3.1 — Copy Campaign (disposable → disposable)

- **Priority:** P1 · **Tags:** @regression · **Surface:** Admin
- **Guide ref:** Copy Campaign — PDF ~p.49–50
- **Preconditions / env:** Source = automation prefix campaign; copy name also prefix-scoped
- **Rough steps:** Controls → Copy → new name from prefix → Create → assert both rows → trash both in suite
- **Assertions:** Copy appears; type/settings roughly inherited (spot-check Dialer Type)
- **Mutating?** yes · **Cleanup?** trash source + copy
- **Status:** CANDIDATE
- **Maps to:** —
- **Detailed plan:** [`campaigns/campaign-controls.md`](./campaigns/campaign-controls.md) Scenario **1.1**

#### Scenario G3.2 — Trash Campaign (automation prefix / exact name)

- **Priority:** P0 · **Tags:** @regression · **Surface:** Admin
- **Guide ref:** Trash Campaign — PDF ~p.50–51
- **Preconditions / env:** Only automation-named campaigns
- **Rough steps:** Controls → Trash Campaign → confirm → assert absent
- **Assertions:** Prefix/exact automation row gone; never trash unrelated
- **Mutating?** yes · **Cleanup?** is the action
- **Status:** COVERED (Preview / canonical suite cleanup)
- **Maps to:** Preview `afterAll` / canonical cleanup

#### Scenario G3.3 — Field Manager — add disposable field then remove

- **Priority:** P2 · **Tags:** @regression · **Surface:** Admin
- **Guide ref:** Field Manager — PDF ~p.51–57
- **Preconditions / env:** Disposable campaign; discovery of Controls → Field Manager entry (backlog B.18)
- **Rough steps:** Open Field Manager → Add+ Text (Short) named with prefix → Save → assert → delete/disable only that field if safe
- **Assertions:** Field listed; no change to default Phone Number fields used by dialer
- **Mutating?** yes · **Cleanup?** remove field or trash campaign
- **Status:** CANDIDATE (gated on entry discovery)
- **Maps to:** backlog **B.18**
- **Detailed plan:** [`campaigns/campaign-controls.md`](./campaigns/campaign-controls.md) Scenario **1.2**

#### Scenario G3.4 — Health Checker open and result chrome

- **Priority:** P2 · **Tags:** @regression · **Surface:** Admin
- **Guide ref:** Health Checker — PDF ~p.58
- **Preconditions / env:** Campaign with and without dataset (disposable)
- **Rough steps:** Controls → Health Checker → assert success or expected “no dataset” style message
- **Assertions:** Checker UI completes; message present; no mutate beyond open
- **Mutating?** no · **Cleanup?** none
- **Status:** CANDIDATE (gated on entry discovery)
- **Maps to:** backlog **B.18**
- **Detailed plan:** [`campaigns/campaign-controls.md`](./campaigns/campaign-controls.md) Scenario **1.3**

#### Scenario G3.5 — List Manager upload + grid columns

- **Priority:** P0 · **Tags:** @critical · **Surface:** Admin
- **Guide ref:** List Manager — PDF ~p.59–61, ~p.77–79
- **Preconditions / env:** `AXP_PREVIEW_DATASET_PATH`, dataset display name env
- **Rough steps:** List Manager → upload CSV → assert Total/Avail/Active chrome
- **Assertions:** Success banner; dataset row for automation name
- **Mutating?** yes · **Cleanup?** Trash Dataset suite
- **Status:** COVERED
- **Maps to:** Preview 2.4 / canonical

#### Scenario G3.6 — Outstanding Callbacks search (Campaigns Controls)

- **Priority:** P1 · **Tags:** @regression · **Surface:** Admin
- **Guide ref:** Outstanding Callbacks — PDF ~p.62–63, ~p.129–130
- **Preconditions / env:** Optional `AXP_PREVIEW_USER1` / campaign from env; empty results OK
- **Rough steps:** Controls → Outstanding Callbacks → Agent/Campaign/From–To → Search Callback
- **Assertions:** Search completes; results chrome; **no** reassign in v1
- **Mutating?** no (v1) · **Cleanup?** none
- **Status:** CANDIDATE
- **Maps to:** G9.1; Data Callback Manager **D.2.***; backlog **B.11**
- **Detailed plan:** [`campaigns/campaign-controls.md`](./campaigns/campaign-controls.md) Scenario **1.4**

#### Scenario G3.7 — Recycle Helper open (disposable only if mutate)

- **Priority:** P2 · **Tags:** @regression · **Surface:** Admin
- **Guide ref:** Recycle Helper — PDF ~p.64–65
- **Preconditions / env:** Disposable campaign; prefer read-only open first
- **Rough steps:** Controls → Recycle Helper → assert Recycle All / Selective chrome → **Cancel** without recycle on shared data
- **Assertions:** Helper UI visible; no recycle unless disposable + explicit
- **Mutating?** no (v1) · **Cleanup?** none
- **Status:** CANDIDATE
- **Maps to:** related **D.1.19**
- **Detailed plan:** [`campaigns/campaign-controls.md`](./campaigns/campaign-controls.md) Scenario **1.5**

#### Scenario G3.8 — Assigned Records awareness (read-only / export path)

- **Priority:** P2 · **Tags:** @regression · **Surface:** Admin
- **Guide ref:** Assigned Records — PDF ~p.66; Recycle Assigned tip p.95
- **Preconditions / env:** Prefer off-hours; disposable campaign
- **Rough steps:** Locate Assigned column via List Manager / export (**D.1.8** / Download all) — assert chrome; do not Recycle Assigned on shared lab
- **Assertions:** Assigned column observable when data present; empty OK
- **Mutating?** no · **Cleanup?** none
- **Status:** CANDIDATE
- **Maps to:** **D.1.19** (recycle deferred)
- **Detailed plan:** [`campaigns/campaign-controls.md`](./campaigns/campaign-controls.md) Scenario **1.6**

---

### G4 Loading & Monitoring Data (List Manager)

**Guide:** Loading a Data List (p.67–73); Existing Dataset (p.74–76); Managing lists (p.77–80+).  
**Shell:** Campaigns → List Manager. Detailed Data-menu peers in `data/data-management.md`.

| ID | Title | Status | Detail / maps to |
| --- | --- | --- | --- |
| **G4.1** | Get Upload Template from List Manager | PARTIAL / CANDIDATE | **Detailed plan:** [`data/list-manager-advanced.md`](./data/list-manager-advanced.md) **1.1** |
| **G4.2** | Upload new dataset (New Dataset) | COVERED | Preview 2.4 / canonical; guide p.61, 71–73 |
| **G4.3** | Load to Existing Dataset | CANDIDATE | **Detailed plan:** [`data/list-manager-advanced.md`](./data/list-manager-advanced.md) **1.2** |
| **G4.4** | List Manager column monitoring (Total, Avail, %Complete, Fresh, Today, Now) | PARTIAL | **Detailed plan:** [`data/list-manager-advanced.md`](./data/list-manager-advanced.md) **1.3** |
| **G4.5** | Dataset loads Inactive; Activate via Play | COVERED | Guide p.73; canonical Activate |
| **G4.6** | Bulk actions chrome (Bulk Hide) | CANDIDATE | **Detailed plan:** [`data/list-manager-advanced.md`](./data/list-manager-advanced.md) **1.4** (= G11.3) |

---

### G5 Pulling or Collating Raw Data (Data → Import & Export)

**Guide:** Data Export / Download all / Export templates (p.81–103 approx.).  
**Detail plan:** [`data/data-management.md`](./data/data-management.md) — do not re-author full steps here.

| Catalog ID | Title | Status | See Data plan / Detailed plan |
| --- | --- | --- | --- |
| **G5.1** | Import & Export search / status filters | CANDIDATE (planned) | [`data/data-management.md`](./data/data-management.md) **D.1.1**, **D.1.2** |
| **G5.2** | Data Export Standard Report | CANDIDATE | **D.1.8** |
| **G5.3** | Data Export All Attempts Report | CANDIDATE | **D.1.9** |
| **G5.4** | Export Data Template add / edit / delete | CANDIDATE | **D.1.10–D.1.12** |
| **G5.5** | Download all data (Dataset Only) | CANDIDATE | **D.1.13** |
| **G5.6** | Get Upload Template (Import & Export) | CANDIDATE | **D.1.14** |
| **G5.7** | Mass Uploader | CANDIDATE | **D.1.15** |

**Backlog:** **B.4** → G5.1 / D.1.1–D.1.3.

---

### G6 Filtering Data (Data → Filters / Scheduling)

**Guide:** Filters (p.104–114); Scheduling Filters (p.115–116).

| Catalog ID | Title | Status | See Data plan / Detailed plan |
| --- | --- | --- | --- |
| **G6.1** | Filters page chrome | CANDIDATE | [`data/data-management.md`](./data/data-management.md) **D.3.1** |
| **G6.2** | Add disposable filter + rules + Test Filter | CANDIDATE | **D.3.2**, **D.3.3** |
| **G6.3** | Edit / clone / activate-deactivate / delete filter | CANDIDATE | **D.3.4–D.3.8** |
| **G6.4** | Activate filter via Campaign Manager General | CANDIDATE | [`campaigns/campaign-manager-extras.md`](./campaigns/campaign-manager-extras.md) **1.4** (extends D.3.6) |
| **G6.5** | Activate filter via List Manager Select Any Filter | CANDIDATE | [`data/list-manager-advanced.md`](./data/list-manager-advanced.md) **1.5** |
| **G6.6** | Scheduling Filters add / edit / delete | CANDIDATE | **D.4.1–D.4.4** |

**Backlog:** **B.14** → G6.2 / G6.6 / D.3.* / D.4.*.

---

### G7 Internal DNC (Data → Internal DNC)

**Guide:** Internal DNC (p.117–125) — template, campaign ID, upload, add single, export, search.

| Catalog ID | Title | Status | See Data plan / Detailed plan |
| --- | --- | --- | --- |
| **G7.1** | Download DNC template | CANDIDATE | [`data/data-management.md`](./data/data-management.md) **D.5.1** |
| **G7.2** | Identify campaign ID (hover) for template Initiative Id | CANDIDATE | Guide p.120 — companion to **D.5.6** (same Data plan) |
| **G7.3** | Upload DNC worksheet | CANDIDATE | **D.5.6** |
| **G7.4** | Add single number (`AXP_DNC_TEST_NUMBER`) | CANDIDATE | **D.5.2** |
| **G7.5** | Search DNC | CANDIDATE | **D.5.3** |
| **G7.6** | Display all / Export all | CANDIDATE | **D.5.4**, **D.5.5** |
| **G7.7** | Delete disposable DNC entry | CANDIDATE | **D.5.7** |

**Backlog:** **B.6** → G7.1 / G7.4 / G7.5 / D.5.*.

---

### G8 System Queries (Data Load History + Audit Trail)

**Guide:** Data Load History (p.126); Audit Trail (p.127–128).  
**Shell:** Data → Data Load History; Setup → Audit Trail.

| Catalog ID | Title | Status | See / Detailed plan |
| --- | --- | --- | --- |
| **G8.1** | Data Load History chrome + search | CANDIDATE | [`data/data-management.md`](./data/data-management.md) **D.6.1** |
| **G8.2** | Assert load row after automation upload | CANDIDATE | **D.6.2**; backlog **B.10** |
| **G8.3** | Audit Trail filter by automation campaign | CANDIDATE | [`setup/audit-trail-and-display.md`](./setup/audit-trail-and-display.md) **1.1**; backlog **B.9** |

---

### G9 Agent Callbacks

**Guide:** Outstanding Callbacks (p.129–130); Callback Manager (p.131); Missing Callback Finder (p.132–133).

| Catalog ID | Title | Status | See / Detailed plan |
| --- | --- | --- | --- |
| **G9.1** | Outstanding Callbacks search (Campaigns) | CANDIDATE | Same as **G3.6** → [`campaigns/campaign-controls.md`](./campaigns/campaign-controls.md) **1.4** |
| **G9.2** | Callback Manager chrome / search | CANDIDATE | [`data/data-management.md`](./data/data-management.md) **D.2.1**, **D.2.2**; backlog **B.11** |
| **G9.3** | Export missing callbacks | CANDIDATE | **D.2.3** |
| **G9.4** | Reassign / change date / bulk set | CANDIDATE (deferred P2) | **D.2.4–D.2.6** — disposable callback data only (Deferred) |

---

### G10 Managing Campaigns (ops) — Activate/Pause via List Manager / Import & Export

**Guide:** Activating and Pausing Campaigns/Data (p.134–138). Overlaps G2; kept as ops index.

| Catalog ID | Title | Status | See / Detailed plan |
| --- | --- | --- | --- |
| **G10.1** | Campaign Play/Pause Status header | CANDIDATE (deferred) | **G2.1** → [`campaigns/campaign-lifecycle.md`](./campaigns/campaign-lifecycle.md) **1.1** (Deferred) |
| **G10.2** | Dataset Activate/Pause List Manager | COVERED / PARTIAL | **G2.3**; guide p.135–136 |
| **G10.3** | Dataset Activate/Pause Import & Export Controls | CANDIDATE | [`data/data-management.md`](./data/data-management.md) **D.1.3**, **D.1.4**; backlog **B.4** |

---

### G11 Managing your Desktop

**Guide:** Campaign display (p.139–140); Hiding datasets (p.141–142); Bulk hide (p.143–144); Security Groups (p.145–150).  
**Shell:** Setup → Campaign Settings; Data → Import & Export; Campaigns → List Manager; Users & Groups.

#### Scenario G11.1 — Campaign Display hide/restore automation campaign

- **Priority:** P1 · **Tags:** @regression · **Surface:** Admin
- **Guide ref:** Campaign display — PDF ~p.139–140
- **Preconditions / env:** Automation prefix campaign exists
- **Rough steps:** Setup → Campaign Settings → Campaign Display → move automation campaign Visible→Hidden → assert list hidden → restore Visible
- **Assertions:** Campaign absent from Campaigns list when hidden; restored after unhide; never hide non-prefix
- **Mutating?** yes · **Cleanup?** restore Visible
- **Status:** CANDIDATE
- **Maps to:** backlog **B.12**
- **Detailed plan:** [`setup/audit-trail-and-display.md`](./setup/audit-trail-and-display.md) Scenario **1.2**

#### Scenario G11.2 — Hide dataset via Import & Export Controls

- **Priority:** P1 · **Tags:** @regression · **Surface:** Admin
- **Guide ref:** Hiding Datasets — PDF ~p.141–142
- **Preconditions / env:** Automation dataset name from env
- **Rough steps:** Import & Export → Hide automation dataset → assert Hidden → unhide/Activate per ownership
- **Assertions:** Active/Hidden status for automation row only
- **Mutating?** yes · **Cleanup?** restore visibility
- **Status:** CANDIDATE
- **Maps to:** **D.1.5**; backlog B.4 sibling
- **Detailed plan:** [`data/data-management.md`](./data/data-management.md) Scenario **D.1.5**

#### Scenario G11.3 — Bulk Hide datasets in List Manager

- **Priority:** P2 · **Tags:** @regression · **Surface:** Admin
- **Guide ref:** Bulk Hiding Datasets — PDF ~p.143–144
- **Preconditions / env:** ≥1 automation dataset on disposable campaign
- **Rough steps:** List Manager → tick automation rows → Bulk Actions → Bulk Hide → confirm → assert Hidden → restore if needed
- **Assertions:** Only ticked automation datasets hidden
- **Mutating?** yes · **Cleanup?** unhide or Trash Dataset suite
- **Status:** CANDIDATE
- **Maps to:** G4.6
- **Detailed plan:** [`data/list-manager-advanced.md`](./data/list-manager-advanced.md) Scenario **1.4**

#### Scenario G11.4 — Security Groups chrome + env user (read-only)

- **Priority:** P1 · **Tags:** @regression · **Surface:** Admin
- **Guide ref:** Security Groups — PDF ~p.145–150
- **Preconditions / env:** `AXP_USERNAME` and/or `AXP_PREVIEW_USER1`
- **Rough steps:** Users & Groups → assert Security Groups section → search env user → **do not** Add/Save security group in v1
- **Assertions:** Sections visible; env user row found
- **Mutating?** no (v1) · **Cleanup?** none
- **Status:** CANDIDATE (chrome PARTIAL via embed 6.1)
- **Maps to:** backlog **B.13**
- **Detailed plan:** [`users/security-groups.md`](./users/security-groups.md) Scenario **1.1**

#### Scenario G11.5 — Create disposable Security Group then delete (gated)

- **Priority:** P2 · **Tags:** @regression · **Surface:** Admin
- **Guide ref:** Security Groups Add+ — PDF ~p.145–150
- **Preconditions / env:** Dedicated cleanup ownership; optional restricted test user env
- **Rough steps:** Add+ Security Group named with prefix → Visible/Hidden shuttle → Save → assign only if disposable user exists → delete group
- **Assertions:** Group created then removed; Default User Group not broken
- **Mutating?** yes · **Cleanup?** delete group; unassign user
- **Status:** CANDIDATE (**deferred** until restricted users in env)
- **Maps to:** backlog Explicitly defer Users & Groups create/delete
- **Detailed plan:** [`users/security-groups.md`](./users/security-groups.md) Scenario **1.2** (Deferred)

---

### G12 Reporting using Campaign Groups (Campaigns)

**Guide:** Manage Campaign Groups — PDF ~p.151–152.  
**Shell:** Campaigns → Manage Campaign Groups (confirm live entry; may be toolbar/link).

#### Scenario G12.1 — Create disposable Campaign Group then delete

- **Priority:** P2 · **Tags:** @regression · **Surface:** Admin
- **Guide ref:** Campaign Groups — PDF ~p.151–152
- **Preconditions / env:** Prefix name e.g. `PW-CampGroup-*`; optional membership of two automation campaigns
- **Rough steps:** Manage Campaign Groups → Add+ → name → Create → reopen list → delete/cleanup group only
- **Assertions:** Group row appears then removed; ignore Security Group on create per guide tip
- **Mutating?** yes · **Cleanup?** delete group
- **Status:** CANDIDATE
- **Maps to:** —
- **Detailed plan:** [`campaigns/campaign-groups.md`](./campaigns/campaign-groups.md) Scenario **1.1**

---

### G13 Scheduling Reports (Data → Import & Export + Setup Time Zone)

**Guide:** Schedule Email Reports (p.153–155); Export Templates (p.155); Time Zone (p.156–157).

| Catalog ID | Title | Status | See / Detailed plan |
| --- | --- | --- | --- |
| **G13.1** | Schedule Email Standard Report | CANDIDATE | [`reporting/schedule-and-run.md`](./reporting/schedule-and-run.md) **1.1** → **D.1.16**; needs `AXP_DATA_EXPORT_EMAIL` |
| **G13.2** | Schedule Email All Attempts | CANDIDATE | reporting **1.2** → **D.1.17** |
| **G13.3** | Delete scheduled data export | CANDIDATE | reporting **1.3** → **D.1.18** |
| **G13.4** | Export template used with Schedule Email | CANDIDATE | reporting **1.4** → Guide p.155 + **D.1.10** |
| **G13.5** | Setup account Time Zone chrome (read-only) | CANDIDATE | reporting **1.5** / [`setup/audit-trail-and-display.md`](./setup/audit-trail-and-display.md) **1.3** (mutate Deferred) |

**Related Reporting (not numbered in TOC G13 but high value):** Outbound Reporting run one report — backlog **B.5** (Agent Reporting / Ofcom). Track as ops adjacent, not a Data D.* ID.

#### Scenario G13.6 — Outbound Reporting run one report (chrome + run)

- **Priority:** P0 · **Tags:** @smoke @regression · **Surface:** Admin
- **Guide ref:** Scheduling Reports adjacent; Reporting menus (live inventory)
- **Preconditions / env:** Admin embed; empty results OK
- **Rough steps:** Reporting → Outbound Reporting → pick Ofcom or Dialer → Run → assert results chrome
- **Assertions:** Results region; no error; still authenticated
- **Mutating?** no · **Cleanup?** none
- **Status:** CANDIDATE
- **Maps to:** backlog **B.5**
- **Detailed plan:** [`reporting/schedule-and-run.md`](./reporting/schedule-and-run.md) Scenario **1.6** (Agent sibling **1.7**)

---

### G14 Monitoring — Dashboards (Dashboards → Outbound)

**Guide:** Agent Dashboards (p.158–160); Outbound Calls (p.160–163).  
**Shell:** Dashboards → Outbound (`cs-dashboards.html`). Ofcom Compliance dashboard is related live leaf (backlog B.15) — not TOC G14 title but catalogued here as adjacent.

#### Scenario G14.1 — Agent Dashboard expand + status legend chrome

- **Priority:** P1 · **Tags:** @regression · **Surface:** Admin
- **Guide ref:** Agent Dashboards — PDF ~p.158–160
- **Preconditions / env:** Dashboards → Outbound opens (embed smoke)
- **Rough steps:** Expand Agent Dashboard → assert status labels (Paused, Available, Previewing, Dialing, Talking, Wrapping) and table headers Name/Status/Time/Campaign
- **Assertions:** Chrome visible; empty agent rows OK if lab quiet
- **Mutating?** no · **Cleanup?** none
- **Status:** CANDIDATE (nav PARTIAL via embed 2.1)
- **Maps to:** backlog **B.20** sibling
- **Detailed plan:** [`dashboards/outbound-dashboards.md`](./dashboards/outbound-dashboards.md) Scenario **1.1**

#### Scenario G14.2 — Outbound Calls dashboard Expand + Auto Refresh On

- **Priority:** P1 · **Tags:** @regression · **Surface:** Admin
- **Guide ref:** Outbound Calls — PDF ~p.160–162
- **Preconditions / env:** Optional automation campaign name for row match
- **Rough steps:** Expand Outbound Calls → Auto Refresh On → assert columns Total/Available/%Available/%Complete/Today/Now/Fresh/Contacted/Completed/Callbacks
- **Assertions:** Column chrome; optional row for env campaign
- **Mutating?** no · **Cleanup?** none
- **Status:** CANDIDATE
- **Maps to:** backlog **B.20**
- **Detailed plan:** [`dashboards/outbound-dashboards.md`](./dashboards/outbound-dashboards.md) Scenario **1.2**

#### Scenario G14.3 — Custom dashboard builder open without Save All

- **Priority:** P2 · **Tags:** @regression · **Surface:** Admin
- **Guide ref:** Dashboards live builder (mutating Save All)
- **Preconditions / env:** Outbound dashboards
- **Rough steps:** Add New Dashboard UI → Cancel without Save All
- **Assertions:** Builder chrome; no persisted custom dashboard
- **Mutating?** no if Cancel · **Cleanup?** none
- **Status:** CANDIDATE
- **Maps to:** backlog **B.20**
- **Detailed plan:** [`dashboards/outbound-dashboards.md`](./dashboards/outbound-dashboards.md) Scenario **1.3**

#### Scenario G14.4 — Ofcom Compliance dashboard column chrome

- **Priority:** P1 · **Tags:** @regression · **Surface:** Admin
- **Guide ref:** Live Ofcom dashboard (compliance metrics; Predictive context)
- **Preconditions / env:** Optional Predictive campaign after G1.9
- **Rough steps:** Dashboards → Ofcom Compliance → assert columns; optional env campaign row
- **Assertions:** Heading/columns; read-only
- **Mutating?** no · **Cleanup?** none
- **Status:** CANDIDATE
- **Maps to:** backlog **B.15**
- **Detailed plan:** [`dashboards/outbound-dashboards.md`](./dashboards/outbound-dashboards.md) Scenario **1.4**

---

## Explicitly defer

- **Start/Play on shared lab** without Pause ownership and disposable-only scope (**G2.1** / **G10.1**)
- **Agent desktop / PSTN call proof** (preview offer, talk, wrap) — [`specs/agent/preview/`](../agent/preview/) (**E2E-PV-01**)
- **Subtenant 2** — Admin E2E stays on subtenant 1 (`AXP_USERNAME` party = QUEUE1)
- **Buy licenses / Call Credit / Stripe** — never automate
- **CLI Rotation** (**G1.13**) unless product requires — Preview uses General `#callerid` only
- **Interface Editor Publish / Outcome Groups** deep mutation on shared interfaces (backlog B.3 — high value but not TOC G1–G14 primary; keep in backlog)
- **Bulk callback reassign / Bulk Set** without disposable callback data (**G9.4** / D.2.4–D.2.6)
- **Security Group create/assign** without restricted cleanup users (**G11.5**)
- **Account Time Zone mutation** without restore ownership (**G13.5**)
- **Recycle All / Selective Recycle / Recycle Assigned** on non-disposable campaigns (**G3.7**, **G3.8**, D.1.19)
- **Field Manager / Health Checker functional CRUD** until Controls entry proven (**G3.3**, **G3.4**, B.18)
- **Email campaign Add Email** (outside voice dial-mode guide focus; backlog B.19)

---

## Recommended generation order (next 5)

1. **G1.9** — Predictive campaign Admin (disposable) → unlocks Ofcom/AMD paths (**B.1**)
2. **G1.7** — Timed Preview campaign Admin (disposable) (**B.2**)
3. **G5.1** / **D.1.1** — Import & Export search (read-only Data leaf) (**B.4** start)
4. **G13.6** — Outbound Reporting run one report (**B.5**)
5. **G7.1** / **D.5.1** — Internal DNC template download (**B.6** start)

**Close seconds after those:** **G1.10** (AMD), **G8.3** (Audit Trail), **G11.1** (Campaign Display), **G14.1–G14.2** (dashboard chrome).

---

## Counts

| Status | Count | IDs (primary) |
| --- | --- | --- |
| **COVERED** | **12** | G1.1–G1.5, G1.14, G2.3, G3.2, G3.5, G4.2, G4.5, G10.2 |
| **PARTIAL** | **2** | G2.2, G4.4 |
| **CANDIDATE** | **63** | All other `G*.*` (includes compact Data forwards G5–G9 / G13.1–G13.5 until `D.*` tests land) |
| **Total G IDs** | **77** | G1.1–G14.4 |

Shell SSO + ContactSPACE menu smoke are prerequisites (not separate `G.*` IDs). Deferred subset of CANDIDATE (~10): G1.13, G2.1/G10.1, G3.3–G3.4 CRUD until discovery, G3.7–G3.8 mutate, G9.4, G11.5, G13.5 account TZ mutate.

| Section | Scenario IDs | Count |
| --- | --- | --- |
| G1 Editing Campaigns | G1.1–G1.14 | 14 |
| G2 Activate/deactivate | G2.1–G2.3 | 3 |
| G3 Managing tools | G3.1–G3.8 | 8 |
| G4 Loading data | G4.1–G4.6 | 6 |
| G5 Raw data export | G5.1–G5.7 | 7 |
| G6 Filters | G6.1–G6.6 | 6 |
| G7 Internal DNC | G7.1–G7.7 | 7 |
| G8 System queries | G8.1–G8.3 | 3 |
| G9 Agent callbacks | G9.1–G9.4 | 4 |
| G10 Ops activate | G10.1–G10.3 | 3 |
| G11 Desktop | G11.1–G11.5 | 5 |
| G12 Campaign groups | G12.1 | 1 |
| G13 Scheduling reports | G13.1–G13.6 | 6 |
| G14 Dashboards | G14.1–G14.4 | 4 |
| **Total** | | **77** |

---

## Related docs

- Full extract: `_administering-outbound-full-extract.md`
- Ch.4 Data extract (legacy): `_administering-outbound-extract.md`
- Data detailed plan: [`data/data-management.md`](./data/data-management.md) (`D.*` — G5–G7 / G8.1–G8.2 / G9.2–G9.4 / G10.3 / G11.2 / G13.1–G13.4)
- List Manager advanced: [`data/list-manager-advanced.md`](./data/list-manager-advanced.md)
- Predictive / Timed Preview / Preview Recall: [`predictive/`](./predictive/), [`timed-preview/`](./timed-preview/), [`preview/dialer-recall-rules.md`](./preview/dialer-recall-rules.md)
- Campaigns tools / lifecycle / groups / extras: [`campaigns/`](./campaigns/)
- Setup / Users / Reporting / Dashboards: [`setup/`](./setup/), [`users/`](./users/), [`reporting/`](./reporting/), [`dashboards/`](./dashboards/)
- Compliance (non-TOC; backlog **B.8**): [`compliance/configuration.md`](./compliance/configuration.md) — Ofcom Configuration chrome + soft tabs; Mark deferred
- KPI Manager (non-TOC; backlog **B.17**): [`setup/kpi-manager.md`](./setup/kpi-manager.md) — chrome + disposable KPI set/clear
- Backlog index: [`contactspace-admin-backlog.md`](./contactspace-admin-backlog.md)
- Preview plans: [`preview/`](./preview/)
- Embed inventory: [`contactspace-outreach-admin.md`](./contactspace-outreach-admin.md)
- Admin plan index: [`README.md`](./README.md)
