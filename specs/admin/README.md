# Admin plans (POM-aligned)

Solution automation for **ContactSPACE Outbound + Infinity Admin**. Plans and tests follow **page objects**, not one-off Planner/Excel dump files.

**Cross-UI solution backlog:** [`../solution-automation-backlog.md`](../solution-automation-backlog.md) (`S.*`) — Auth/SSO, Preview→Agent, Predictive/Timed Preview, data, reporting/compliance; distinguishes Admin chrome COVERED vs solution E2E still MISSING/PARTIAL.

**Master guide catalog:** [administering-outbound-scenarios.md](./administering-outbound-scenarios.md) — full *Administering Avaya Infinity Outbound* TOC mapped to ContactSPACE menus (`G1`–`G14`), with COVERED / PARTIAL / CANDIDATE vs existing Preview + shell automation. Use it to pick next Generator work; Data depth stays in `data/data-management.md` (`D.*`). Every CANDIDATE points at a **Detailed plan** scenario.

| Plan | Page objects | Tests |
| --- | --- | --- |
| [administering-outbound-scenarios.md](./administering-outbound-scenarios.md) | Index / catalog only (points at POMs per section) | — |
| [infinity-admin-shell.md](./infinity-admin-shell.md) | `KeycloakLoginPage`, `AdminShellPage` | `tests/admin/infinity-admin-shell.spec.ts` |
| [contactspace-outreach-admin.md](./contactspace-outreach-admin.md) | `OutreachAdminFrame` (+ shell for entry) | `tests/admin/contactspace-outreach-admin.spec.ts` |
| [preview/](./preview/) | Campaign Admin POMs (under `src/pages/admin/`). **Agent call proof / Start+Pause:** [`../agent/preview/`](../agent/preview/) | `tests/admin/preview/` |
| [preview/dialer-recall-rules.md](./preview/dialer-recall-rules.md) | Dialer Type Recall Rules delta on Preview | after Generator |
| [predictive/campaign-administration.md](./predictive/campaign-administration.md) | Predictive dial-mode (G1.9–G1.10) | `tests/admin/predictive/campaign-administration.spec.ts` |
| [timed-preview/campaign-administration.md](./timed-preview/campaign-administration.md) | Timed Preview + Recall Rules (G1.7–G1.8) | `tests/admin/timed-preview/campaign-administration.spec.ts` |
| [campaigns/campaign-manager-extras.md](./campaigns/campaign-manager-extras.md) | Productivity Auto Wrap / Callback time / CLI Rotation deferred / G6.4 filter | after Generator |
| [campaigns/campaign-controls.md](./campaigns/campaign-controls.md) | Controls: Copy, Field Manager, Health Checker, Callbacks, Recycle, Assigned | after Generator |
| [campaigns/campaign-lifecycle.md](./campaigns/campaign-lifecycle.md) | Play/Pause deferred; Opening Hours deepen | after Generator |
| [campaigns/campaign-groups.md](./campaigns/campaign-groups.md) | Manage Campaign Groups (G12.1) | after Generator |
| [data/data-management.md](./data/data-management.md) | Data leaf POMs (Import & Export, Callback Manager, Filters, Scheduling, Internal DNC, Data Load History) | `tests/admin/data/data-management.spec.ts` (D.1.1, D.1.3, D.2.2, D.5.1, D.6.1 first batch) |
| [data/list-manager-advanced.md](./data/list-manager-advanced.md) | List Manager Existing Dataset, columns, Bulk Hide, filter apply | after Generator |
| [setup/audit-trail-and-display.md](./setup/audit-trail-and-display.md) | Audit Trail; Campaign Display; account TZ chrome | after Generator |
| [setup/kpi-manager.md](./setup/kpi-manager.md) | KPI Manager chrome + disposable campaign KPI set/clear (B.17) | after Generator |
| [compliance/configuration.md](./compliance/configuration.md) | Compliance Configuration Ofcom chrome + soft tabs (B.8); Mark deferred | after Generator |
| [users/security-groups.md](./users/security-groups.md) | Security Groups read-only + deferred create | after Generator |
| [reporting/schedule-and-run.md](./reporting/schedule-and-run.md) | Schedule Email index → D.*; Outbound/Agent Reporting run | after Generator |
| [dashboards/outbound-dashboards.md](./dashboards/outbound-dashboards.md) | Agent / Outbound Calls / Ofcom / builder Cancel | after Generator |
| [contactspace-admin-backlog.md](./contactspace-admin-backlog.md) | Prioritized `B.*` candidates (cross-linked to `G.*`) | — |

**Architecture:** ContactSPACE Admin is an **iframe** under Infinity **Outbound Campaigns** (`…/app-outbound` → `…/app/outreach-admin/`), often with nested `admin_nomenu` frames.

**External refs (both plans may cite):**
- Design hub §7: [Outbound Outreach — Feature Design Hub](https://avaya.atlassian.net/wiki/spaces/cpto/pages/2959180622/Outbound+Outreach+Feature+Design+Hub)
- Zephyr tracking: [C26.4 Feature Zephyr Tracking](https://avaya.atlassian.net/wiki/spaces/cpto/pages/3006759285/C26.4+End-cycle+Feature+Zephyr+Tracking+DX-Vikings+Outreach)
- Excel E2E catalog (repo root): `Preview_Predictive_Outbound_E2E_TestCases_Zephyr.xlsx` — mapped in the ContactSPACE plan appendix

**POM root:** `src/pages/` (`BasePage`, `auth/`, `admin/`). Agent desktop POMs: `src/pages/agent/` (see [`../agent/`](../agent/)).
