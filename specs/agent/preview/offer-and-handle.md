# Test Plan: Preview offer and handle (Agent E2E)

**Target surface:** Agent (primary) + Admin (setup / Start / Pause / cleanup only)  
**URLs:** from env (`AXP_AGENT_URL`, `AXP_ADMIN_URL`) — credentials `AXP_USERNAME` / `AXP_PASSWORD`  
**Seed:** tests/seed.spec.ts  
**Date:** 2026-12-24  

**Page objects (orientation):** `src/pages/agent/` for desktop / interactions / presence; reuse Admin `CampaignsPage` / `CampaignManagerFrame` / List Manager / Outreach frame for configure + **Start** + **Pause** + trash. Auth: `loginToAxp(page, 'agent' | 'admin')`.  

**Related:** [README.md](./README.md), [agent-desktop-ready.md](./agent-desktop-ready.md) (device gate / CX + Phone), Admin [`campaign-administration.md`](../../admin/preview/campaign-administration.md)  
**Test data helpers:** `tests/helpers/axp-testdata.ts` — `previewAssumptions()`, `uniquePreviewCampaignName()`, `newAutomationNameStamp()`  
**Catalog:** **E2E-PV-01** (AXP-51023) — Scenario **1.1** full path; Scenario **1.4** offer-focused with **required wrap** after offer; negative / soft edges local to this plan  
**Guide / design:** [ContactSpace and Infinity Services Configuration Guide](https://avaya.atlassian.net/wiki/spaces/cpto/pages/736461180/ContactSpace+and+Infinity+Services+Configuration+Guide) §5.1 Start; [Outbound Preview Interaction Creation](https://avaya.atlassian.net/wiki/spaces/cpto/pages/890601810/Outbound+Preview+Interaction+Creation) (agent sees interaction → **Call** to dial; no auto-audio)

---

## Overview

Solution-level Preview Agent coverage on a **disposable** Preview campaign (subtenant 1): **Start/Play** from this suite, put the Preview agent **Available**, then either (1.1) run the full path offer → **Call**/Accept → wrap → Available → **Pause**, or (1.4) **hard-assert Preview offer**, engage (**Call**/Accept if required), then **required minimal wrap** → Available (or documented post-wrap status) → **Pause**. Never leave an open offer hanging. Negative: no offer while Paused (1.2). Soft-skip only with explicit device / dial-capacity reasons unless `AXP_AGENT_REQUIRE_DEVICE=1` forces hard-fail. **This suite owns Start/Play and Pause/Stop** on that disposable campaign only — never leave Started; never Start shared human campaigns.

## Preconditions

- Local `.env` from `.env.example`; seed Agent + Admin login pass
- Subtenant 1: `AXP_USERNAME` party matches `AXP_PREVIEW_QUEUE1` / Preview agents
- Preview assumptions set: `AXP_PREVIEW_USER1` (prefer login identity for Agent offer), `AXP_PREVIEW_QUEUE1`, `AXP_PREVIEW_PHONE_NUMBER`, dataset path (`AXP_PREVIEW_DATASET_PATH` / default fixture)
- Agent user: Preview Outbound ON, Predictive OFF (catalog E2E-PV-01); queue mapped (guide Step 2) — assumed
- Disposable campaign name from `uniquePreviewCampaignName()` (prefix `AXP_PREVIEW_CAMPAIGN_PREFIX` / default `PW Auto`) — **not** shared lab names, **not** canonical exact name unless a dedicated future plan owns Start there
- Campaign configured before Start: Dialer Type Preview, Infinity queue = `AXP_PREVIEW_QUEUE1`, timezone from env, General `#callerid` mapped to `AXP_PREVIEW_PHONE_NUMBER`, List Manager dataset uploaded + **Active**, Opening Hours allow dial now (24h preferred)
- Agent presence enabled (CX not Logged Out; Phone connected) — see [agent-desktop-ready.md](./agent-desktop-ready.md). If presence stays disabled after best-effort device steps, soft-skip offer scenarios
- Non-production lab only

## Cleanup strategy (NON-NEGOTIABLE) + Generator contract

- **Ownership:** This file owns **Start/Play** and **Pause/Stop** for the disposable campaign(s) it creates/starts. Admin Preview plans still must **not** Start.
- **Never leave Started.** Before suite exit: Pause/Stop the disposable campaign.
- Prefer **Pause even when `suiteFailed`** if the suite Started the campaign (stop dialing); full trash cleanup still follows Admin rule: trash only when all tests passed (or document Pause-always + trash-on-green).
- **File-level `afterAll` when green:**
  1. Confirm campaign **Paused** (Pause if still playing)
  2. **Trash Dataset** for automation-named rows (e.g. `` `${campaignName} LIST` ``) while campaign exists
  3. Unmap General `#callerid` → `- None -` → **Save**
  4. Trash Campaign (exact disposable name + optional `PW*` prefix sweep for names this suite created)
  5. Ghost `inuse`: recreate exact `PW*` name → unmap → trash → retry — never act on non-`PW*`
  6. **Do not** delete Setup phone in this file
- Do not Start/Play non-prefix / shared / human campaigns. Do not trash non-`PW*`.
- On-demand leftovers: `tests/admin/lab-cleanup-automation-leftovers.spec.ts`

## UI map (Agent — live 2026-12-23; Admin Start from Admin plans)

| Area | Observed / expected control |
| --- | --- |
| Agent landing | `/app/agent/interactions`; title Avaya Infinity Desktop |
| Presence | Combobox **Available** (`data-name="toggle-user-status-menu"`). Catalog says “Available” / “Ready” interchangeably — **assert live label Available** |
| Device gate | Presence disabled when CX Logged Out / Phone Not connected — clear gate before expecting offers |
| Interactions | Grid / list; empty **No results found** until offer; columns include Type, Subject, Customer, Queue, Status, Action |
| Preview offer | Catalog: offer with contact context. Design hub: interaction appears; agent clicks **Call** (manual dial; `isAudio=0`). Live Accept vs Call label: Generator must snapshot the offer chrome and prefer role/name matching **Call** / **Accept** / equivalent — document chosen label in test comments |
| Skip | Catalog E2E-PV-02 — deferred for v1 breadth |
| Wrap | Catalog: disposition and wrap-up; return Available — use minimal lab-safe disposition (do not invent production outcomes) |
| Admin Start / Pause | Campaigns list: green **Start** (play), blue **Pause** (Admin UI map). Only on disposable `PW*` row |

## Scenarios

### Scenario 1.1 — Preview E2E happy path (Start → Available → offer → Call → wrap → Available → Pause)

- **Priority:** P0
- **Tags:** @smoke @regression @critical
- **Surface:** Agent (+ Admin for configure/Start/Pause)
- **Catalog:** **E2E-PV-01** (AXP-51023) — full path
- **Split vs 1.4:** This scenario is the **full E2E** path (stronger Call + soft speech asserts). Use **1.4** when CI / lab must land **offer-first** hard asserts, then still **require wrap** (soft-assert PSTN/audio; do not leave the offer hanging).
- **Preconditions:** Disposable Preview campaign configured (reuse Admin POM / helpers as beforeAll); dataset Active; CLI mapped; Opening Hours allow now; Agent device/presence gate cleared or soft-skip documented (see [agent-desktop-ready.md](./agent-desktop-ready.md))
- **Steps:**
  1. **Admin:** ensure disposable campaign exists via `uniquePreviewCampaignName()` (or beforeAll helper mirroring Admin Preview create + queue + phone + Active dataset) — expected: list row present; Status not Playing yet
  2. **Admin:** click **Start** / Play on **that disposable row only** — expected: Status reflects active / playing
  3. **Agent:** `loginToAxp(page, 'agent')` (same env user; prefer identity ≡ `AXP_PREVIEW_USER1`) — expected: Infinity Desktop; dismiss User Profile if needed
  4. **Agent:** set presence to **Available** (enable control if gated) — expected: agent Available for Preview
  5. Wait for Preview offer / outbound interaction (web-first; no fixed `waitForTimeout` as sole sync) — expected: contact context visible (name/phone/queue as lab shows)
  6. Take Preview action: **Call** (design) or **Accept** if that is the live primary control — expected: dial attempt starts; document label used
  7. Minimal handle: if speech path connects, soft-assert talkpath indicators if present; if no-answer/busy/lab cannot dial, record disposition path without failing solely on PSTN quality — expected: agent not stuck mid-preview
  8. Complete wrap / disposition (minimal safe outcome) — expected: interaction closed; agent returns **Available**
  9. **Admin:** **Pause** the disposable campaign — expected: Status Paused; no further offers
- **Assertions:**
  - Disposable campaign was Started then Paused by this suite
  - Preview offer/interaction appeared while Available + campaign playing (or soft-skip with clear reason if device/dial lab blocked — prefer landing offer asserts in **1.4**)
  - After wrap, agent Available (or documented post-wrap status)
  - Campaign left **Paused** before trash cleanup
- **Edge cases considered:**
  - Presence disabled → soft-skip 1.1 with message pointing at [agent-desktop-ready.md](./agent-desktop-ready.md) device gate; if `AXP_AGENT_REQUIRE_DEVICE=1`, hard-fail instead of skip
  - Offer silent (design gap) → still assert interaction row / Action chrome; soft-assert alerting
  - Speech path / PSTN flaky → soft-assert audio; hard-assert offer + Call + wrap state machine (**1.4** same wrap rule after offer; softer on Call/PSTN)
  - Do not Start canonical / shared names
- **Mutating?** yes (Start/Pause campaign; Agent status; interaction wrap)
- **Cleanup / afterAll:** Pause if needed → Trash Dataset → unmap `#callerid` → trash disposable campaign; no phone delete
- **Env keys:** `AXP_AGENT_URL`, `AXP_ADMIN_URL`, `AXP_USERNAME`, `AXP_PASSWORD`, `AXP_PREVIEW_USER1`, `AXP_PREVIEW_QUEUE1`, `AXP_PREVIEW_PHONE_NUMBER`, `AXP_PREVIEW_CAMPAIGN_PREFIX`, `AXP_PREVIEW_DATASET_PATH`, `AXP_PREVIEW_TIMEZONE`; optional `AXP_AGENT_REQUIRE_DEVICE`

### Scenario 1.2 — No Preview offer while campaign Paused

- **Priority:** P1
- **Tags:** @regression
- **Surface:** Agent (+ Admin Pause/Start control)
- **Catalog:** TBD (negative; complements E2E-PV-01)
- **Preconditions:** Disposable Preview campaign exists and is **Paused** (or Pause it first); Agent Available; dataset may remain Active
- **Steps:**
  1. **Admin:** confirm disposable campaign Status is **Paused** (Pause if playing) — expected: not dialing
  2. **Agent:** Available — expected: ready chrome
  3. Observe interactions for a bounded web-first window — expected: **no new** Preview offer from that paused campaign
  4. Optional: Start then immediately Pause again only on the disposable row to prove control — expected: still Paused at end; never leave Started
- **Assertions:**
  - No Preview offer attributable to the paused disposable campaign while Paused
  - Campaign remains Paused at scenario end
- **Edge cases considered:**
  - Offers from unrelated lab campaigns — ignore / do not assert global empty queue
  - Soft-skip if Agent cannot go Available
- **Mutating?** yes (Pause only; optional brief Start+Pause on disposable)
- **Cleanup / afterAll:** same suite cleanup as 1.1 if this file created the campaign; ensure Paused
- **Env keys:** same as 1.1

### Scenario 1.3 — Soft path when lab cannot dial / device not connected

- **Priority:** P1
- **Tags:** @regression
- **Surface:** Agent
- **Catalog:** TBD (lab gate; protects Generator from false red)
- **Preconditions:** Agent login works; presence or dial may be blocked
- **Steps:**
  1. Login Agent — expected: desktop loads
  2. Inspect presence enabled + Phone connected — expected: boolean readiness (same gate as [agent-desktop-ready.md](./agent-desktop-ready.md) Scenario 1.2)
  3. If not ready: `test.skip` / soft-assert with explicit reason (device / CX Logged Out / Phone Not connected) — expected: scenario does not hard-fail the suite as a product defect **unless** `AXP_AGENT_REQUIRE_DEVICE=1`
  4. If ready but Start/offer unavailable: soft-skip with reason — expected: clear Generator signal
- **Assertions:**
  - Readiness probe reports a clear pass/skip reason
  - Never Starts a shared campaign as a workaround
- **Edge cases considered:**
  - Headless WebRTC / mic permission — document; do not force production numbers
  - `AXP_AGENT_REQUIRE_DEVICE=1` → treat gated presence as hard fail (CI must prove device + offer path via **1.4** / **1.1**)
- **Mutating?** no (probe only)
- **Cleanup / afterAll:** none beyond suite-level if other scenarios Started
- **Env keys:** `AXP_AGENT_URL`, `AXP_USERNAME`, `AXP_PASSWORD`; optional `AXP_AGENT_REQUIRE_DEVICE`

### Scenario 1.4 — Preview offer appears → engage → wrap → Available → Pause

- **Priority:** P0
- **Tags:** @smoke @regression @critical
- **Surface:** Agent (+ Admin for configure/Start/Pause)
- **Catalog:** **E2E-PV-01** (AXP-51023) — **offer-focused** (hard-assert offer first; **wrap required** after offer; soft-assert PSTN/audio)
- **Split vs 1.1:** Primary product assert is still **Preview offer / interaction chrome visible** while Active + Available. Unlike older 1.4, **do not leave the offer hanging**: after offer, engage (**Call**/Accept/Answer if required to open handle/wrap chrome), then **required minimal wrap/disposition**, return **Available** (or document live post-wrap status), then Admin **Pause**. Soft-assert talkpath/PSTN only — do **not** fail solely on audio quality. Prefer this over 1.1 when Generator wants offer-first landing with a safe close-out.
- **Preconditions:**
  - Disposable Preview campaign configured (same beforeAll / helpers as 1.1): Dialer Type Preview, queue `AXP_PREVIEW_QUEUE1`, CLI mapped, dataset **Active**, Opening Hours allow now
  - Campaign **Started** / playing (this suite owns Start on disposable `PW*` only)
  - Agent device gate cleared: CX **not** Logged Out; Phone **connected**; presence control **enabled** — see [agent-desktop-ready.md](./agent-desktop-ready.md)
  - Agent presence set to **Available** (live label; not “Ready”)
  - Prefer login identity ≡ `AXP_PREVIEW_USER1`
- **Steps:**
  1. **Admin:** ensure disposable `PW*` campaign exists and is configured (reuse 1.1 beforeAll) — expected: row present
  2. **Admin:** **Start** / Play on **that disposable row only** — expected: Status active / playing
  3. **Agent:** `loginToAxp(page, 'agent')`; dismiss User Profile if needed — expected: Infinity Desktop `/app/agent/`
  4. If presence is device-gated (CX Logged Out / Phone Not connected / combobox disabled): **Pause** the disposable campaign first, then soft-skip with an explicit reason citing agent-desktop-ready — **or** hard-fail if `AXP_AGENT_REQUIRE_DEVICE=1` — expected: never leave Started; clear skip/fail message
  5. **Agent:** set presence to **Available** — expected: Available chrome for Preview
  6. Wait (web-first; reuse `AgentDesktopPage.waitForPreviewOffer` / poll) for Preview offer chrome — expected: at least one of: interaction row (Preview / Outbound / Previewing), Action **Call** / **Accept** / **Answer**, or visible contact/queue context in the interactions grid
  7. **Assert offer visible** (hard assert) — expected: offer/interaction is the primary pass criterion for this scenario
  8. **Engage if required:** click **Call** (preferred / design) or **Accept** / **Answer** when that control is needed to progress past offer into handle/wrap chrome — expected: dial/engage attempt starts; document live label in test comments; soft-assert only on PSTN/audio connect (no hard-fail on talkpath quality)
  9. **Required wrap-up:** complete minimal lab-safe disposition / wrap (do not invent production outcomes) — expected: interaction **closed**; agent not left mid-preview / offer hanging
  10. Confirm agent returns **Available** (live label) **or** document the observed post-wrap status if lab chrome differs — expected: agent ready chrome restored or status explicitly recorded
  11. **Admin:** **Pause** the disposable campaign — expected: Status Paused; no further offers from this campaign
- **Assertions:**
  - While campaign playing + agent Available, Preview offer / interaction chrome is **visible** (row and/or Call/Accept action and/or contact/queue context) — **hard**
  - After offer: wrap/disposition **completed** and interaction closed — **hard** (never end with an open Preview offer)
  - After wrap: agent **Available** (or documented post-wrap status) — **hard** on close-out; soft only if lab documents a non-Available but idle post-wrap state
  - PSTN / audio / talkpath — **soft-assert** only (same lab policy as 1.1 speech path)
  - Soft-skip **only** with explicit reasons: device gate (CX Logged Out / Phone Not connected / presence disabled) **or** no dial capacity / no offer within bounded timeout (lab queue / list gate) — message must name the reason; **Pause before skip**
  - When `AXP_AGENT_REQUIRE_DEVICE=1`: device gate and (optionally) missing offer are **hard failures**, not skips — CI proves offer + wrap close-out
  - Disposable campaign Started then **Paused** by this suite before exit
- **Edge cases considered:**
  - Empty grid **No results found** until offer — poll until offer or timeout; do not treat empty as pass
  - Offers from unrelated lab campaigns — attribute to disposable campaign via queue/name/context when visible; ignore unrelated rows when asserting absence after Pause
  - Offer without audible alert — still pass on interaction/Action chrome (design: manual **Call**, `isAudio=0`)
  - Wrap chrome delayed until after Call/Accept — engage first, then wrap; do not skip wrap because PSTN failed
  - Do not Start non-`PW*` / shared / canonical names
  - Never Start/Play in Admin-only plans; never leave this scenario’s campaign Started
- **Mutating?** yes (Start/Pause disposable campaign; Agent presence; engage Call/Accept if needed; **required wrap**)
- **Cleanup / afterAll:** same suite contract as 1.1 — Pause if needed → Trash Dataset → unmap `#callerid` → trash disposable `PW*`; no Setup phone delete; no Start/Play in cleanup
- **Env keys:** same as 1.1; optional **`AXP_AGENT_REQUIRE_DEVICE=1`** (hard-fail device gate / required-offer CI)
- **Generator notes:**
  - Locators: `AgentDesktopPage.previewOfferAction()` (`Call`|`Accept`|`Answer`); interaction row filter `/Preview|Outbound|Previewing/i`; presence `getByRole('combobox', { name: /Available/i })` / `[data-name="toggle-user-status-menu"]`; reuse 1.1 wrap/disposition helpers for **minimal safe** close-out
  - Soft-skip: Pause campaign **before** `test.skip` so dialing stops; cite device gate vs no-offer timeout distinctly
  - Do not fold 1.4 into 1.1 — keep **offer-first** hard asserts, then **required wrap**; soft-assert PSTN independently of wrap pass/fail

## Not covered (and why)

- **E2E-PV-02** Skip offer — deferred (thin follow-up)
- **E2E-PV-03** no-answer / busy advance — deferred (needs controlled destinations)
- **E2E-PV-04** callback schedule/delivery — deferred
- **E2E-PV-05** DNC suppression — deferred (Admin DNC + Agent)
- **E2E-TPV-*** Timed Preview Agent — deferred (`specs/admin/timed-preview/` for Admin only today)
- Predictive Agent / AMD / PM talkpath — deferred (`specs/admin/predictive/` Admin; Agent later)
- Multi-agent `AXP_PREVIEW_USER1` + `USER2` race — deferred
- PSTN audio quality scoring / production numbers — deferred / lab policy
- Starting **canonical** `PW Auto Canon…` or shared human campaigns — out of scope
- Setup phone delete — Admin canonical / on-demand cleanup
- Subtenant 2 — later suite

## Appendix — Traceability

| Plan scenario | Catalog / source | Env keys |
| --- | --- | --- |
| 1.1 | E2E-PV-01 / AXP-51023 (full: offer+Call+wrap) | Agent + Admin + `AXP_PREVIEW_*`; optional `AXP_AGENT_REQUIRE_DEVICE` |
| 1.2 | TBD negative | same |
| 1.3 | Lab gate (device probe) | Agent auth; optional `AXP_AGENT_REQUIRE_DEVICE` |
| 1.4 | E2E-PV-01 / AXP-51023 (**offer-focused:** offer → engage → **required wrap** → Available → Pause; soft PSTN) | same as 1.1 |

## Appendix — Soft-skip vs hard-fail (Generator contract)

| Condition | Default lab | `AXP_AGENT_REQUIRE_DEVICE=1` |
| --- | --- | --- |
| Presence disabled / CX Logged Out / Phone Not connected | Soft-skip after **Pause** disposable; message → [agent-desktop-ready.md](./agent-desktop-ready.md) | Hard-fail (CI must clear device gate) |
| Available + campaign playing but no offer in timeout | Soft-skip after **Pause**; reason = dial/queue/list capacity | Prefer hard-fail for **1.4** (offer is the product under test); soft-skip only if lab documents no dial capacity |
| Call / wrap / PSTN flaky | Soft-assert PSTN/audio in **1.1** and **1.4**; **wrap remains hard** after offer in both (never leave offer hanging) | Same — soft PSTN; hard wrap close-out in **1.4** |

## Appendix — Planner exploration notes (2026-12-23; plan split 2026-12-24)

- Seed Agent login OK; title `Home – Avaya Infinity Desktop`; path `/app/agent/interactions`.
- Presence label **Available** (`toggle-user-status-menu`); disabled under CX Logged Out / Phone Not connected — **Generator blocker** until device bind helper or lab station; see [agent-desktop-ready.md](./agent-desktop-ready.md).
- `AXP_USERNAME` equals `AXP_PREVIEW_USER1` on explored lab → single-login Agent path is viable.
- Design: Preview interaction → agent **Call** (not auto-audio). Catalog wording uses Accept — reconcile against live offer chrome at Generator time.
- Did **not** Start any campaign during explore (safety).
- **1.4** remains offer-first (vs 1.1 full E2E), but after offer **must** engage if needed and **wrap** before Pause — do not leave Preview offers hanging.
- Playwright MCP planner tools unavailable this session; explore via seed + existing POM / generated specs.
