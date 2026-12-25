# Test Plan: Predictive Campaign Administration (ContactSPACE)

**Target surface:** Admin (ContactSPACE / Outreach Admin **iframe** under Infinity Outbound Campaigns)  
**URLs:** from env (`AXP_ADMIN_URL`) — credentials `AXP_USERNAME` / `AXP_PASSWORD`  
**Seed:** tests/seed.spec.ts  
**Date:** 2026-12-23  
**Catalog:** G1.9, G1.10 · **Backlog:** B.1, B.7  
**Related:** `specs/admin/preview/campaign-administration.md` (Preview sibling — reuse create/edit/save/cleanup patterns), `specs/admin/administering-outbound-scenarios.md`, `specs/admin/contactspace-admin-backlog.md`  
**Guide:** Administering Avaya Infinity Outbound — Predictive Dialer (~p.29–36); Avaya Infinity TAB (~p.44–45)  
**Helpers:** `predictiveAssumptions()`, `uniquePredictiveCampaignName()`, `sanitizeCampaignName()` in `tests/helpers/axp-testdata.ts`

---

## Overview

Automate disposable **Predictive** Campaign Admin setup inside the Outbound embed: create a prefix-named campaign (`AXP_PREDICTIVE_CAMPAIGN_PREFIX`, default `PW Predictive`, plus stamp; sanitized `[A-Za-z0-9 ]+`), set **Dialer Type** to Predictive, map Associated Infinity Queue from env, optionally map General Caller ID, and deepen AMD / abandon announcement / Overall Attempts on Dialer without Starting the campaign. Reuse Preview POM patterns (`CampaignsPage`, `CampaignManagerFrame`, List Manager cleanup contract) with a generic dialer-type select by label. Queue env labels remain lab-specific; only campaign display-name prefix defaults changed.

## Preconditions

- Local `.env` from `.env.example`; seed Admin passes; Outbound embed reachable
- **Subtenant 1** only (`AXP_USERNAME` party matches queue env)
- Suggested env keys (names only — do not invent values):
  - `AXP_PREDICTIVE_CAMPAIGN_PREFIX` (default `PW Predictive` — spaces; helpers sanitize hyphens)
  - `AXP_PREDICTIVE_QUEUE1` — Associated Infinity Queue label (may reuse `AXP_PREVIEW_QUEUE1` only if lab documents they are the same queue)
  - `AXP_PREDICTIVE_PHONE_NUMBER` — optional; else reuse `AXP_PREVIEW_PHONE_NUMBER` when lab shares CLI pool
  - `AXP_PREDICTIVE_TIMEZONE` — optional; else reuse `AXP_PREVIEW_TIMEZONE`
- Do **not** Start/Play the campaign
- Non-production lab; only mutate automation-prefix rows

## UI map (Generator orientation)

| Area | Control / hint |
| --- | --- |
| Entry | Admin → Outbound Campaigns → Outreach iframe → Campaigns |
| Create | **Add** `#addInitiativeButton` → **New Campaign Name** → **Create** |
| Edit | Controls/Edit → Campaign Manager iframe `CreateInitiative.php` |
| Dialer | Tab **Dialer** `#dialersettings` → **Dialer Type** `#dialertype` → option label **`Predictive`** (live value often `3`) |
| Infinity | Tab **Avaya Infinity** → `#InfinityQueueId` = env queue label |
| General CLI | `#callerid` = env phone (optional for G1.9) |
| AMD / messages | Dialer advanced: AMD On (if licensed), Answer Machine / Dialer Abandoned message selects, Overall Attempts — confirm live labels |
| Persist | Campaign Manager **Save** then **Close** |
| List | **Campaign Type** / Dialer Type reflects Predictive |

## Cleanup strategy (NON-NEGOTIABLE) + Generator contract

- Disposable names from `AXP_PREDICTIVE_CAMPAIGN_PREFIX` / unique helper (`PW Predictive` + stamp; sanitized)
- **No in-scenario trash.** Suite `afterAll` only if all scenarios in this file passed (`suiteFailed` skip)
- **Before every automation campaign trash:** unmap General `#callerid` to `- None -` → **Save**, then trash (prevents ContactSPACE `trashcli` ghost `inuse` after the list row is gone)
- Order when cleanup runs: (1) Trash Dataset for automation-named lists **while campaign exists** (if any upload added later), (2) unmap `#callerid` → Save → trash prefix campaigns (include leftover sweep for this suite’s Predictive prefixes; prefer shared helper that also covers legacy Preview / Timed Preview when available), (3) **Setup phone delete** only if this suite owns a dedicated `AXP_PREDICTIVE_PHONE_NUMBER` (not a shared Preview CLI) and all tests passed — then phone delete is **last**. If shared Preview phone was mapped, **do not** delete it here (canonical / Preview owns that CLI)
- **Ghost `inuse`:** if owned-phone delete / `trashcli` names `PW*` campaigns: only act on automation prefixes; if row missing → recreate exact name → unmap → Save → trash → retry phone delete once. Never shared lab names
- Never trash non-`PW*` / non-prefix campaigns; never Start / Play
- On-demand leftovers: `tests/admin/lab-cleanup-automation-leftovers.spec.ts` (`AXP_LAB_CLEANUP_DELETE_PHONE=1` for optional phone delete)

## Scenarios

### Scenario 1.1 — Create Predictive campaign + Infinity queue (catalog G1.9)

- **Priority:** P0
- **Tags:** @smoke @regression @critical
- **Surface:** Admin
- **Catalog:** G1.9 · **Backlog:** B.1
- **Preconditions:** Admin embed; `AXP_PREDICTIVE_QUEUE1` (or documented reuse of Preview queue key) present in `#InfinityQueueId`
- **Steps:**
  1. Login Admin → Outbound Campaigns → ContactSPACE Campaigns — expected: authenticated Campaigns list with **Add**
  2. **Add** → name from predictive prefix (unique) → select any available Security Group → **Create** — expected: modal closes; row appears in list
  3. Open Edit / Campaign Manager → **Dialer** → set **Dialer Type** = **Predictive** — expected: Predictive selected (Dial Rate editable vs Preview fixed-1)
  4. **Avaya Infinity** → Associated Infinity Queue = env queue label → optional **Opening Hours** timezone from env → optional **General** `#callerid` from env phone — expected: controls accept env values
  5. **Save** → **Close** → find campaign in list — expected: **Campaign Type** / type column reflects Predictive
  6. Reopen Campaign Manager → Dialer + Infinity — expected: Predictive and queue persist
- **Assertions:**
  - Campaign row visible with disposable name
  - `#dialertype` / list type = Predictive
  - `#InfinityQueueId` selected option matches env queue label
  - No Start clicked; still authenticated
- **Edge cases considered:**
  - Queue label missing → fail as env/sync mismatch (never hardcode queue string)
  - AMD licenses absent — still pass if Predictive + queue persist (AMD covered in 1.2)
- **Mutating?** yes
- **Cleanup / afterAll:** Trash Dataset (if any) → unmap `#callerid` → Save → trash prefix campaigns only if all passed; phone delete last only if suite owns dedicated predictive phone; ghost-`inuse` → recreate missing `PW*` → unmap → trash → retry
- **Env keys:** `AXP_PREDICTIVE_CAMPAIGN_PREFIX`, `AXP_PREDICTIVE_QUEUE1`, optional `AXP_PREDICTIVE_PHONE_NUMBER`, `AXP_PREDICTIVE_TIMEZONE`

### Scenario 1.2 — Predictive AMD / abandon announcement + Overall Attempts (catalog G1.10)

- **Priority:** P1
- **Tags:** @regression
- **Surface:** Admin
- **Catalog:** G1.10 · **Backlog:** B.7
- **Preconditions:** Disposable Predictive campaign from 1.1 (or create inline); AMD UI may require licenses — skip soft-assert if controls absent after discovery
- **Steps:**
  1. Open Campaign Manager → **Dialer** for automation Predictive campaign — expected: Predictive dialer settings visible
  2. If AMD / Answer Machine Detection controls present: enable AMD On (or equivalent) — expected: advanced AMD fields or message playback section appears
  3. Set **Overall Attempts** to a lab-safe small integer (document chosen value in test; do not invent product defaults as hard asserts beyond persistence) — expected: value accepted
  4. If message selects exist: choose **Answer Machine Reached** and/or **Dialer Abandoned** announcement by visible label pattern (lab-provisioned messages only — never invent message text) — expected: option selected
  5. Optionally open advanced AMD analysis fields if visible (Total Analysis Time, Max Abandon %, etc.) — expected: read/write without error; prefer leave defaults unless env documents safe overrides
  6. **Save** → reopen Dialer — expected: attempts / AMD / message selections persist
- **Assertions:**
  - Overall Attempts value persists on reopen
  - AMD enable and/or announcement selections persist when controls were available
  - If AMD chrome absent: assert Predictive still selected and document skip reason (license) without failing the suite falsely — prefer `testInfo.skip` only when product confirms licenses missing
  - Campaign not Started
- **Edge cases considered:**
  - Lab without AMD licenses — chrome-only assert or gated skip
  - Do not change shared Interface Editor Outcomes / Pause Reasons
- **Mutating?** yes
- **Cleanup / afterAll:** same as 1.1 (suite owns disposable campaign)
- **Env keys:** same as 1.1; optional future `AXP_PREDICTIVE_AMD_MESSAGE` label if labs differ

## Not covered (and why)

- Start/Play Predictive / live abandon rate / Agent AMD proof — Agent surface + deferred Start
- CLI Rotation — deferred (G1.13)
- Subtenant 2 Predictive queues
- Ofcom live metrics under load — see `dashboards/outbound-dashboards.md` G14.4 (read-only)
