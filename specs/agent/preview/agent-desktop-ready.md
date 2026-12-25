# Test Plan: Agent desktop ready (Preview prerequisites)

**Target surface:** Agent  
**URLs:** from env (`AXP_AGENT_URL`) — credentials `AXP_USERNAME` / `AXP_PASSWORD`  
**Seed:** tests/seed.spec.ts  
**Date:** 2026-12-23  

**Page objects (orientation):** new under `src/pages/agent/` (e.g. `AgentDesktopPage` / presence + interactions shell). Auth via `loginToAxp(page, 'agent')` or `KeycloakLoginPage`.  

**Related:** [README.md](./README.md), [offer-and-handle.md](./offer-and-handle.md) (Scenarios **1.1** full path, **1.4** offer-focused + required wrap — both depend on this device gate), Admin Preview [`specs/admin/preview/`](../../admin/preview/)  
**Catalog:** smoke only (no E2E-PV ID) — prerequisite for **E2E-PV-01** (offer-and-handle **1.1** / **1.4**)

---

## Overview

Prove Infinity Agent desktop login and presence chrome for Preview work on subtenant 1. Seed already asserts Agent URL + title; this plan deepens observable **Available** / CX / phone status labels and documents the live **device gate** (presence combobox disabled until CX/phone connected). No campaign Start/Play. No PSTN dial.

## Preconditions

- Local `.env` configured from `.env.example` (never commit `.env`)
- Seed Agent login passes (`tests/seed.spec.ts`)
- Lab non-production only
- Subtenant 1: `AXP_USERNAME` is the Preview party (same as `AXP_PREVIEW_QUEUE1`). Prefer `AXP_USERNAME` ≡ `AXP_PREVIEW_USER1` for later offer scenarios
- Agent user has Preview Outbound capability (guide Step 2) — assumed; soft-skip if lab proves otherwise

## Cleanup

- None mutating. Do not Start campaigns. Do not change shared account settings beyond dismissing modals / reading presence options.
- If User Profile / Devices is opened, **Close** without destructive saves unless a scenario explicitly requires a lab-safe device bind (document in test comments).

## UI map (live explore 2026-12-23)

| Area | Observed control / locator hint |
| --- | --- |
| Landing | After Keycloak: URL matches `/app/agent/` (often `/app/agent/interactions`); title `/Avaya Infinity Desktop/i` (e.g. `Home – Avaya Infinity Desktop`) |
| Presence | Combobox `role="combobox"` `aria-label="Available"` `data-name="toggle-user-status-menu"` — primary “go ready” control (**label is Available, not Ready**) |
| Presence disabled | When `aria-label="CX Status - Logged Out"` and/or `Phone Status: Not connected — Call Quality: No active call`, presence combobox is **disabled** (`data-disabled="true"`) |
| User Profile | Modal heading **User Profile**; tabs **Devices**, **Preferences**; **Close Modal** / Close / Escape to dismiss. May appear on first load |
| Chrome | **Settings**, **Notification Center**, **Dial Pad**, **Toggle Home and Queues**, **Open agent metrics**, nav **Home** / **Queue** / **Team View** / **Analytics** / **Campaign Monitor** |
| Interactions grid | Columns observed in body text: Type, Subject, Customer, Queue, Route, Tags, User, Status, Age, Wait Time, AID, Action — empty state **No results found** OK without a Started campaign |

## Scenarios

### Scenario 1.1 — Agent login lands on Infinity Desktop

- **Priority:** P0
- **Tags:** @smoke @critical
- **Surface:** Agent
- **Catalog:** TBD (seed baseline extension)
- **Preconditions:** Env Agent URL + credentials set
- **Steps:**
  1. `loginToAxp(page, 'agent')` — expected: leave Keycloak realm URL
  2. Assert URL contains `/app/agent/` — expected: Agent app shell
  3. Assert title matches `/Avaya Infinity Desktop/i` — expected: desktop chrome loaded
  4. If **User Profile** modal is visible, dismiss via **Close Modal** / Close / Escape — expected: interactions home usable
- **Assertions:**
  - URL and title match Agent desktop
  - No residual Keycloak `/auth/realms/` URL
- **Edge cases considered:**
  - First-login User Profile modal blocks clicks — dismiss before other asserts
  - Lab redirects to a nested Agent path (`/interactions`) — still `/app/agent/`
- **Mutating?** no
- **Cleanup / afterAll:** none
- **Env keys:** `AXP_AGENT_URL`, `AXP_USERNAME`, `AXP_PASSWORD`

### Scenario 1.2 — Presence chrome: Available control + CX / phone status

- **Priority:** P0
- **Tags:** @smoke @regression
- **Surface:** Agent
- **Catalog:** TBD (prerequisite for E2E-PV-01 “Available”)
- **Preconditions:** 1.1 path; User Profile dismissed if it blocked chrome
- **Steps:**
  1. Locate presence combobox via `getByRole('combobox', { name: /Available/i })` or `[data-name="toggle-user-status-menu"]` — expected: visible; `aria-label` reflects current status (often **Available**)
  2. Read CX / phone status via accessible names — expected: observe `CX Status - …` and `Phone Status: …` aria-labels (exact strings may vary by lab state)
  3. If presence is **enabled**, open the listbox and capture option labels (do not hardcode; document live options in test comments) — expected: listbox opens; close with Escape without changing status unless returning to Available
  4. If presence is **disabled**, assert disabled state and record CX Logged Out / Phone Not connected as the gate — expected: scenario **passes** as chrome discovery; do **not** fail the smoke solely because the lab has no station/device yet — soft-assert or annotate for Generator follow-up device bind
- **Assertions:**
  - Presence control visible with Available (or other status) aria-label
  - CX and/or Phone status chrome discoverable by accessible name
  - Enabled vs disabled gate documented (soft-assert device readiness; hard fail only if presence control missing entirely)
- **Edge cases considered:**
  - Live explore: presence **disabled** while CX Logged Out / Phone Not connected — Generator must treat device/station bind as a **lab precondition** for offer-and-handle, not as a silent hard-fail of this smoke
  - Do not invent “Ready” as the button name — product label is **Available**
  - Settings **Preview Ringtone** / **Preview Alert Tone** are audio preference previews, not Preview dial offers
- **Mutating?** no (read-only unless closing a modal)
- **Cleanup / afterAll:** none
- **Env keys:** `AXP_AGENT_URL`, `AXP_USERNAME`, `AXP_PASSWORD`; assumptions `AXP_PREVIEW_USER1` (document equality with username when true)

## Not covered (and why)

- Campaign Start/Play, Preview offer, Call/Accept, disposition — [offer-and-handle.md](./offer-and-handle.md) (**1.4** offer-first then required wrap; **1.1** full Call+wrap). Soft-skip there cites this device gate; optional `AXP_AGENT_REQUIRE_DEVICE=1` hard-fails gated labs in CI.
- Full Devices tab station bind / WebRTC media permission automation — lab-specific; document as Generator blocker if presence stays disabled (blocks offer-and-handle **1.4** / **1.1** until cleared)
- Multi-agent USER1+USER2 — deferred
- Predictive / Timed Preview Agent — deferred
- Admin shell — `specs/admin/`

## Appendix — Planner exploration notes (2026-12-23)

- Seed Agent login passed (~11s) against env lab.
- `AXP_USERNAME` **equals** `AXP_PREVIEW_USER1` on the explored lab (boolean check only — no secrets in plan).
- Presence: `Available` combobox disabled at idle with CX Logged Out + Phone Not connected — **blocker for going Available** until device path is completed in lab or by Generator helper.
- No Playwright MCP `planner_setup_page` in this session; explore used one-off Playwright + seed.
