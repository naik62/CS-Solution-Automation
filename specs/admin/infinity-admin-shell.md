# Test Plan: Infinity Admin Shell

**Target surface:** Admin (Infinity Core Config)  
**URLs:** from env (`AXP_ADMIN_URL`)  
**Seed:** tests/seed.spec.ts  
**Date:** 2026-12-13  

**Page objects:** `src/pages/auth/KeycloakLoginPage.ts`, `src/pages/admin/AdminShellPage.ts`  
**AXP / design:** [AXP-11434](https://avaya.atlassian.net/browse/AXP-11434) SSO (Infinity side); Epic [AXP-23773](https://avaya.atlassian.net/browse/AXP-23773); [Design hub](https://avaya.atlassian.net/wiki/spaces/cpto/pages/2959180622/Outbound+Outreach+Feature+Design+Hub) §7  
**SUT:** ContactSPACE Outbound integrated with Infinity — this plan covers the **host shell** only (login + Voice / Queues / entry to Outbound).

---

## Overview

Validate Keycloak login into Infinity Admin and read-only navigation of outbound-related **Core Config** areas (Voice, Queues, Outbound Campaigns entry). Also verify **two SSO handoff entry points** into the ContactSPACE / Outreach Admin embed ([AXP-11434](https://avaya.atlassian.net/browse/AXP-11434), Design hub §7) without a second Keycloak login. Deep iframe menu inventory lives in `contactspace-outreach-admin.md` / `OutreachAdminFrame`.

## Preconditions

- Local `.env` configured; seed Admin test passes
- Non-destructive — do not New / Create / Edit / Delete / Save

## Scenarios

### Scenario 1.1 — Admin login via shared Keycloak SSO

- **Priority:** P0  
- **Tags:** @smoke @critical  
- **Surface:** Admin  
- **Page object:** `KeycloakLoginPage` / `AdminShellPage.loginAsAdmin()`  
- **Steps:**
  1. Open Admin from env and sign in with env credentials — expected: leave `/auth/realms/`; Core Config shell
- **Assertions:**
  - URL `/app/core-config-ui/`; title Infinity Admin; no Keycloak form stuck
- **Edge cases:** wrong password (out of scope); session expiry

### Scenario 1.2 — Shell shows outbound-related navigation

- **Priority:** P0  
- **Tags:** @smoke @critical  
- **Surface:** Admin  
- **Page object:** `AdminShellPage`  
- **Preconditions:** 1.1  
- **Steps:**
  1. Observe nav — expected: **Voice**, **Queues**, **Outbound Campaigns** (or Outbound)
  2. Expand Voice / Queues — expected: Numbers, Trunks, Outbound Routing, Dial Plan Profiles; Queues link
- **Assertions:** those controls visible; still authenticated

### Scenario 1.3 — Outbound Campaigns link — SSO integration verification

- **Priority:** P0  
- **Tags:** @smoke @critical  
- **Surface:** Admin  
- **Page object:** `AdminShellPage.openOutboundCampaignsViaTextLink()` + `OutreachAdminFrame`  
- **Refs:** [AXP-11434](https://avaya.atlassian.net/browse/AXP-11434); Design hub §7 SSO / Admin embedding  
- **Preconditions:** Admin signed in (1.1); non-destructive  
- **Observed control (live):** role `link`, accessible name **Outbound Campaigns** (visible text; `href` → `…/app-outbound`)  
- **Steps:**
  1. Locate the **Outbound Campaigns** text/nav link — expected: `getByRole('link', { name: /Outbound Campaigns/i })` visible
  2. Click **Outbound Campaigns** — expected: parent URL includes `/app/core-config-ui/app-outbound`; title remains Infinity Admin; no `/auth/realms/` redirect
  3. Observe ContactSPACE / Outreach embed — expected: iframe `title="Outbound"` (or `src` containing `outreach-admin`) visible; Campaigns / Infinity Outbound chrome appears; no Keycloak username/password fields in parent or iframe
- **Assertions:**
  - Parent stays on Admin shell (`/app/core-config-ui/app-outbound`); no second Keycloak login
  - Outreach Admin iframe present and authenticated (`OutreachAdminFrame.expectAuthenticatedCampaignsChrome()` / no `#username` / `#password` in frame)
- **Edge cases considered:**
  - Text link vs condensed rail are distinct controls — this scenario uses the expanded label only
  - Slow SSO interstitial before Campaigns chrome (wait for embed, not fixed sleep)
  - Lab without Outbound entitlement (link missing) — fail clearly; do not invent alternate paths

### Scenario 1.4 — Left-rail Outbound icon — SSO Admin access to ContactSPACE UI

- **Priority:** P0  
- **Tags:** @smoke @critical  
- **Surface:** Admin  
- **Page object:** `AdminShellPage.openOutboundCampaignsViaRailIcon()` + `OutreachAdminFrame`  
- **Refs:** [AXP-11434](https://avaya.atlassian.net/browse/AXP-11434); Design hub §7 SSO / Admin embedding  
- **Preconditions:** Admin signed in (1.1); preferably start from Admin home so the condensed left rail is the entry under test; non-destructive  
- **Observed control (live):** role `link`, accessible name **Outbound** (from `title="Outbound"`; empty link text; condensed left-rail icon — arrow + horizontal lines; same `href` → `…/app-outbound`)  
- **Steps:**
  1. If needed, open Admin home so the condensed left rail is visible — expected: shell home; still authenticated
  2. Locate the left-rail **Outbound** icon — expected: `getByRole('link', { name: /^Outbound$/i })` visible (do **not** match **Outbound Campaigns** or **Outbound Routing**)
  3. Click the rail **Outbound** link — expected: parent URL includes `/app/core-config-ui/app-outbound`; no Keycloak re-challenge
  4. Observe ContactSPACE / Outreach embed — expected: same SSO handoff as 1.3 — iframe `title="Outbound"` / `outreach-admin` present; Campaigns chrome; no login form in parent or iframe
- **Assertions:**
  - Rail control is the condensed **Outbound** link (not the text **Outbound Campaigns** label)
  - Parent stays authenticated on `app-outbound`; embed authenticated without second Keycloak login
- **Edge cases considered:**
  - Expanded nav label **Outbound Campaigns** must not be used as a substitute for this scenario
  - **Outbound Routing** (Voice child) is a different link — exclude via exact `/^Outbound$/i` name
  - Condensed rail may show `title` only when text is empty — rely on accessible name from title/aria

### Scenario 2.1 — Voice Numbers list readable

- **Priority:** P0 · **Tags:** @smoke @regression · **POM:** `openNumbers()`  
- Open Voice → Numbers — assert table chrome (e.g. Phone Number / Number Name); no New

### Scenario 2.2 — Voice Trunks list readable

- **Priority:** P1 · **Tags:** @regression · **POM:** `openTrunks()`  
- Open Voice → Trunks — assert inventory chrome; no Create Trunk

### Scenario 2.3 — Outbound Routing readable

- **Priority:** P0 · **Tags:** @smoke @regression · **POM:** `openOutboundRouting()`  
- Open Voice → Outbound Routing — assert rules chrome (Priority / Prefix); no mutate

### Scenario 2.4 — Dial Plan Profiles readable

- **Priority:** P1 · **Tags:** @regression · **POM:** `openDialPlanProfiles()`  
- Open Voice → Dial Plan Profiles — assert profiles chrome; no mutate

### Scenario 3.1 — Queues list readable

- **Priority:** P0 · **Tags:** @smoke @regression · **POM:** `openQueues()`  
- Open Queues — assert list chrome (Name / ID); no Create Queue

### Scenario 3.2 — Cross-navigate Voice → Queues → Outbound Campaigns

- **Priority:** P0 · **Tags:** @regression @critical  
- **POM:** `AdminShellPage` + handoff to `OutreachAdminFrame` (assert embed in ContactSPACE plan detail)  
- **Steps:** Outbound Routing → Queues → Outbound Campaigns — expected: stay in Admin; no re-login; outbound route `app-outbound`
- **Assertions:** URLs for each step; no Keycloak; parent still Infinity Admin

## Not covered

- ContactSPACE iframe menus / Excel mapping — `contactspace-outreach-admin.md`
- Agent / PSTN E2E — Agent surface plans later
