# Test Plan: Timed Preview Campaign Administration (ContactSPACE)

**Target surface:** Admin  
**URLs:** from env (`AXP_ADMIN_URL`)  
**Seed:** tests/seed.spec.ts  
**Date:** 2026-12-23  
**Catalog:** G1.7, G1.8 · **Backlog:** B.2  
**Related:** `specs/admin/preview/campaign-administration.md`, `specs/admin/predictive/campaign-administration.md`, `specs/admin/administering-outbound-scenarios.md`  
**Guide:** Times Preview (~p.23); Timed Preview - Using Recall Rules (~p.24–28)  
**Helpers:** `timedPreviewAssumptions()`, `uniqueTimedPreviewCampaignName()`, `sanitizeCampaignName()` in `tests/helpers/axp-testdata.ts`

---

## Overview

Disposable **Timed Preview** and **Timed Preview - Using Dialer Recall Rules** Campaign Admin paths. Timed Preview auto-dials without agent click-to-dial; Dial Rate is fixed at 1. Map Infinity queue and timezone from env; do not Start. Disposable names use `AXP_TIMED_PREVIEW_CAMPAIGN_PREFIX` (default `PW TimedPreview`) plus stamp. Reuse Preview create/edit/save/`afterAll` cleanup patterns with dialer-type select by label. Queue env labels remain lab-specific.

## Preconditions

- Seed Admin; Outbound embed; subtenant 1
- Suggested env keys:
  - `AXP_TIMED_PREVIEW_CAMPAIGN_PREFIX` (default `PW TimedPreview` — spaces; helpers sanitize hyphens)
  - `AXP_TIMED_PREVIEW_QUEUE1` — or documented reuse of `AXP_PREVIEW_QUEUE1`
  - Optional: `AXP_TIMED_PREVIEW_TIMEZONE` / phone — else reuse `AXP_PREVIEW_TIMEZONE` / `AXP_PREVIEW_PHONE_NUMBER`
- Do not Start campaigns; non-production only

## UI map

| Area | Hint |
| --- | --- |
| Dialer Type | `#dialertype` options: **`Timed Preview`** (live ~`2`), **`Timed Preview - Using Dialer Recall Rules`** (live ~`9`) |
| Settings | Dial Rate fixed 1; Target Number; Overall Attempts; Completed Outcome (use existing lab outcomes — do not invent new Outcomes) |
| Recall Rules | Dialer Outcome Settings / Recall Rules chrome when Recall Rules variant selected |
| Infinity / Hours / CLI | Same as Preview: `#InfinityQueueId`, `#initiativetimezone`, `#callerid` |

## Cleanup strategy (NON-NEGOTIABLE) + Generator contract

- Prefix-scoped disposable names (`AXP_TIMED_PREVIEW_CAMPAIGN_PREFIX`, default `PW TimedPreview` + stamp); `afterAll` only if all passed (`suiteFailed` skip)
- **Before every automation campaign trash:** unmap General `#callerid` to `- None -` → **Save**, then trash (prevents ContactSPACE `trashcli` ghost `inuse` after the list row is gone)
- Order when cleanup runs: (1) Trash Dataset (if any) while campaign exists → (2) unmap caller ID → Save → trash campaign(s) for this suite’s Timed Preview prefixes (prefer shared multi-prefix helper covering legacy Preview / Predictive when available) → (3) **Setup phone delete** only if this suite owns a dedicated `AXP_TIMED_PREVIEW_PHONE_NUMBER` (not a shared Preview CLI) and all tests passed — phone delete **last**. If shared Preview phone was mapped, **do not** delete it here
- **Ghost `inuse`:** if owned-phone delete / `trashcli` names `PW*` campaigns: only act on automation prefixes; if row missing → recreate exact name → unmap → Save → trash → retry phone delete once. Never shared lab names
- Never trash non-`PW*` / non-prefix; never Start / Play
- On-demand leftovers: `tests/admin/lab-cleanup-automation-leftovers.spec.ts` (`AXP_LAB_CLEANUP_DELETE_PHONE=1` for optional phone delete)

## Scenarios

### Scenario 1.1 — Create Timed Preview campaign + queue (catalog G1.7)

- **Priority:** P0
- **Tags:** @regression @critical
- **Surface:** Admin
- **Catalog:** G1.7 · **Backlog:** B.2
- **Preconditions:** Env queue label available on Infinity tab
- **Steps:**
  1. Login Admin → Campaigns — expected: authenticated list
  2. **Add** → unique name from timed-preview prefix → Security Group → **Create** — expected: row visible
  3. Edit → **Dialer** → Dialer Type = **Timed Preview** — expected: Timed Preview selected; Dial Rate fixed/read-only as 1 if shown
  4. Set Target Number to default phone field if required; leave Overall Attempts / Completed Outcome at lab-safe existing values (do not create new Outcomes) — expected: settings accepted
  5. **Opening Hours** → timezone from env; **Avaya Infinity** → queue from env; optional General `#callerid` — expected: env values selected
  6. **Save** → Close → list — expected: Campaign Type reflects Timed Preview
  7. Reopen Dialer + Infinity — expected: type and queue persist
- **Assertions:**
  - Disposable campaign listed
  - Dialer Type Timed Preview persisted
  - Queue matches env label
  - No Start
- **Edge cases considered:**
  - Queue missing = env/sync failure
  - Do not enable Accelerated Dialing guides outside scope
- **Mutating?** yes
- **Cleanup / afterAll:** Trash Dataset (if any) → unmap `#callerid` → Save → trash prefix campaigns if all passed; phone delete last only if suite owns dedicated timed-preview phone; ghost-`inuse` → recreate missing `PW*` → unmap → trash → retry
- **Env keys:** `AXP_TIMED_PREVIEW_CAMPAIGN_PREFIX`, `AXP_TIMED_PREVIEW_QUEUE1`, optional TZ/phone reuse of Preview keys

### Scenario 1.2 — Timed Preview with Dialer Recall Rules (catalog G1.8)

- **Priority:** P2
- **Tags:** @regression
- **Surface:** Admin
- **Catalog:** G1.8 · **Backlog:** B.2 sibling
- **Preconditions:** Same env as 1.1; disposable campaign (create or reuse prefix)
- **Steps:**
  1. Open Campaign Manager → **Dialer** → Dialer Type = **Timed Preview - Using Dialer Recall Rules** — expected: Recall Rules / Dialer Outcome Settings section visible
  2. Optionally set Overall Attempts to a small lab-safe value; leave per-outcome recall delays at defaults unless env documents overrides — expected: values accepted
  3. Spot-check No Contact outcome recall chrome (No Answer / Busy / Answer Machine labels) — expected: rules UI present; do not invent outcome names
  4. Map Infinity queue from env if not already → **Save** → reopen — expected: Dialer Type Recall Rules variant + queue persist
- **Assertions:**
  - Dialer Type string/option matches Timed Preview Recall Rules variant
  - Recall Rules chrome visible when type selected
  - Queue from env persists
  - No Start; no mutation of shared Interface Editor outcomes
- **Edge cases considered:**
  - Confirm recycle dialog if Save warns about dialer change — accept only for disposable campaign
- **Mutating?** yes
- **Cleanup / afterAll:** same suite trash contract
- **Env keys:** same as 1.1

## Not covered (and why)

- Agent auto-dial / talk proof — Agent surface
- Start/Play Timed Preview
- Deep Recall Rules timing math with live clock — Admin config persist only
