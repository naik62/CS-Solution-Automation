# Test Plan: ContactSPACE Outreach Admin (iframe)

**Target surface:** Admin (ContactSPACE / Outreach Admin **iframe** inside Infinity Admin)  
**URLs:** from env (`AXP_ADMIN_URL`) — ContactSPACE is **not** standalone  
**Seed:** tests/seed.spec.ts  
**Date:** 2026-12-13  

**Page objects:** `src/pages/admin/OutreachAdminFrame.ts` (entry via `AdminShellPage.openOutboundCampaigns()`)  
**Architecture:** Parent `…/app/core-config-ui/app-outbound` → outer iframe `…/app/outreach-admin/cs-*.html` → (most menus) nested `…/app/outreach-admin/app/admin_nomenu/…`  

**Refs:**
- [Design hub §7](https://avaya.atlassian.net/wiki/spaces/cpto/pages/2959180622/Outbound+Outreach+Feature+Design+Hub) embedding / SSO  
- [C26.4 Zephyr Tracking](https://avaya.atlassian.net/wiki/spaces/cpto/pages/3006759285/C26.4+End-cycle+Feature+Zephyr+Tracking+DX-Vikings+Outreach)  
- Excel: `Preview_Predictive_Outbound_E2E_TestCases_Zephyr.xlsx` (see Appendix A)  
- Feature: [AXP-11434](https://avaya.atlassian.net/browse/AXP-11434)

---

## Overview

Prove unified SSO into the embedded ContactSPACE Admin, inventory Administration menus inside the iframe, and map high-value menu areas to Excel E2E / Zephyr Features. Host-shell Voice/Queues coverage stays in `infinity-admin-shell.md`.

## Preconditions

- `.env` + seed Admin pass; user can open Outbound Campaigns embed  
- Non-destructive — no create/edit/delete/save/upload  
- Frame-aware locators (parent → shell iframe → nested `admin_nomenu`)

## Menu inventory

| Parent group | Menu label | Shell path | Nested content | Nested? |
| --- | --- | --- | --- | --- |
| *(chrome)* | Infinity Outbound / Apps | shell | — | Shell |
| Dashboards | Outbound | `cs-dashboards.html` | `admin_nomenu/` | Yes |
| Dashboards | Ofcom Compliance | `cs-dashboard-ofcom.html` | `dashboards/ofcom.php` | Yes |
| *(top)* | Campaigns | `cs-campaigns.html` | `initiatives.php` | Yes |
| *(top)* | Compliance | `cs-compliance.html` | shell tabs | No |
| Data | Import & Export | `cs-data-import-export.html` | `dataimportexportmanager.php` | Yes |
| Data | Callback Manager | `cs-data-callback-manager.html` | `datacallbackmanager.php` | Yes |
| Data | Filters | `cs-data-filters.html` | `datatargetfilters.php` | Yes |
| Data | Scheduling | `cs-data-scheduling.html` | `datatargetfilterstime.php` | Yes |
| Data | Internal DNC | `cs-data-dnc.html` | `internaldncregister.php` | Yes |
| Data | Data Load History | `cs-data-data-load-history.html` | `dataloadhistory.php` | Yes |
| Reporting | Agent Reporting | `cs-reporting-agent.html` | `reportsagent2_new.php` | Yes |
| Reporting | Outbound Reporting | `cs-reporting-outbound.html` | `reportsoutbound.php` | Yes |
| Users & Groups | Users & Groups | `cs-users-users-groups.html` | `usersandgroups.php` | Yes |
| Setup | Campaign Settings | `cs-setup-settings.html` | `settings.php` | Yes |
| Setup | KPI Manager | `cs-setup-kpis.html` | `initiativekpis.php` | Yes |
| Setup | Audit Trail | `cs-setup-audit-trail.html` | `audittrail.php` | Yes |
| Setup | Interface Editor | `cs-interface-manager.html` | `interfaces.php` | Yes |

Sidebar expands: `#sidebarDashboards`, `#sidebarData`, `#sidebarReporting`, `#sidebarEmail`, `#sidebarSetup`.

## Scenarios

### Scenario 1.1 — Enter embed without re-authentication

- **Priority:** P0 · **Tags:** @smoke @critical  
- **POM:** `AdminShellPage` + `OutreachAdminFrame`  
- **E2E / Zephyr:** E2E-AL-01 (partial); AXP-11434  
- Login Admin → **Outbound Campaigns** → iframe `/app/outreach-admin/` with Campaigns chrome; no Keycloak in parent or frame

### Scenario 1.2 — Shared session leave-and-return

- **Priority:** P1 · **Tags:** @regression @critical  
- **POM:** `openHome()` then `openOutboundCampaigns()` + `expectAuthenticatedCampaignsChrome()`  
- Leave to Admin home, return to Outbound — no second login

### Scenario 1.3 — Sidebar Administration menu groups present

- **Priority:** P0 · **Tags:** @smoke @regression  
- **POM:** extend `OutreachAdminFrame` for sidebar expands  
- Expand Dashboards / Data / Reporting / Users & Groups / Setup; assert leaf labels from inventory; Campaigns + Compliance top-level

### Scenario 2.1 — Dashboards (Outbound + Ofcom)

- **Priority:** P0 · **Tags:** @smoke @critical  
- **E2E / Zephyr:** E2E-RPT-02; **AXP-87677** Ofcom folder  
- Open both dashboard leaves; assert shell + nested chrome; read-only

### Scenario 3.1 — Campaigns list chrome

- **Priority:** P0 · **Tags:** @smoke @critical  
- **E2E:** Preview/Predictive setup entry; CS Dialer lives under campaign (config later)  
- Open Campaigns; assert nested initiatives/list chrome; no mutate

### Scenario 3.2 — Compliance shell (no nested iframe)

- **Priority:** P1 · **Tags:** @regression  
- Open Compliance; assert shell-rendered tabs/chrome; **Gap** vs Excel (weak mapping)  
- **Deepen:** [`compliance/configuration.md`](./compliance/configuration.md) **1.1–1.3** (B.8); Mark compliant **1.4** Deferred

### Scenario 4.1 — Data menu area (all Data children)

- **Priority:** P0 · **Tags:** @smoke @regression  
- **E2E:** E2E-DS-*, E2E-DT-*, E2E-PR-CB-01, E2E-PR-DNC-*, E2E-PV-05, E2E-NEG-07/08/09  
- Visit each Data leaf; assert shell path + nested chrome; no write

### Scenario 5.1 — Reporting menu area

- **Priority:** P1 · **Tags:** @regression  
- **E2E / Zephyr:** E2E-RPT-01; AXP-87677 historical  
- Agent Reporting + Outbound Reporting chrome only

### Scenario 6.1 — Users & Groups

- **Priority:** P1 · **Tags:** @regression  
- **E2E:** E2E-AL-11 (needs restricted user for negative)  
- Open Users & Groups; assert chrome

### Scenario 7.1 — Setup menu area

- **Priority:** P1 · **Tags:** @regression  
- **E2E:** E2E-UI-01 (Interface Editor); KPI Manager / Audit Trail = **gaps**  
- Visit Campaign Settings, KPI Manager, Audit Trail, Interface Editor — chrome only  
- **Deepen:** KPI → [`setup/kpi-manager.md`](./setup/kpi-manager.md) (B.17); Audit Trail / Display → [`setup/audit-trail-and-display.md`](./setup/audit-trail-and-display.md)

### Scenario 8.1 — Unauthorized Outreach Admin (blocked)

- **Priority:** P2 · **Tags:** @regression  
- **Blocked** until restricted env user exists (`AXP_USERNAME_NO_OUTREACH` or similar)

## Not covered

- Infinity Voice / Queues shell — `infinity-admin-shell.md`  
- Pure Agent/PSTN Excel sheets (AMD runtime, abandon IVR, transfers, PM talkpath, etc.)  
- Mutating CS Dialer / campaign CRUD

---

## Appendix A — Excel / Zephyr traceability (summary)

**Sources:** manual E2E workbook `Preview_Predictive_Outbound_E2E_TestCases_Zephyr.xlsx`; **automation catalog** `AXP_Admin_Automation_TestCases.xlsx` (sheets **Summary** + **Automation** — Admin chrome `E2E-ADM-*` and Zephyr `TC-AC-AXP91541-*`). Confluence Zephyr tracking page (header). Prefer Feature **Test Folder Link** on AXP issues when present.

| Bucket | Count |
| --- | --- |
| Mapped Excel/Zephyr → Admin/CS menu or dialer touchpoint | ~28 |
| Menu with weak/no Excel ID | 5 (KPI Manager, Audit Trail, Compliance top, Filters, Data Load History) |
| Zephyr Feature with no CS sidebar leaf | 3 (e.g. MariaDB deploy Features, Ofcom eventing) |
| Agent/PSTN-only (out of this plan) | ~90+ |

**High-value Admin-automatable now (chrome / validation):** embed entry (E2E-AL-01 / AXP-11434), Ofcom dashboard (AXP-87677), Interface Editor (E2E-UI-01), Outcome Settings validation UI (E2E-CS-OUT-07 — careful, no persist), DNC/Callback/Import chrome (partial vs full E2E).

**CS Dialer AMD/abandon/outcome runtime** → Admin config chrome Partial; proof = Admin+Agent / PSTN — not this POM alone.
