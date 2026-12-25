# Project rules for AI agents

You are working in a Playwright TypeScript **solution automation** project for the **AXP** Jira project (Avaya Experience Platform).

## System under test

- **SUT:** ContactSPACE (Outreach) Outbound integrated with **Avaya Infinity**
- **Goal:** Solution-level scenarios across Infinity Admin, Infinity Agent, and ContactSPACE / Outreach Admin — not isolated unit UI of a single microservice
- **Jira:** All work items live under project **AXP**
- **Design reference hub:** [Outbound Outreach — Feature Design Hub](https://avaya.atlassian.net/wiki/spaces/cpto/pages/2959180622/Outbound+Outreach+Feature+Design+Hub) (Preview, Predictive, SSO/Admin embedding, Notification Service, MariaDB, subtenancy, etc.)
- Prefer Feature ACs + Zephyr folders on AXP issues, design-hub docs, and approved E2E catalogs over inventing flows

## Stack

- Playwright (`@playwright/test`) with TypeScript
- MCP server: `playwright-test` via `npx playwright run-test-mcp-server`
- Agents: Planner → Generator → Healer
- Prefer a **light Page Object Model** under `src/pages/` as features are automated (locators on pages; assertions in specs)

## Environment is fluid (NON-NEGOTIABLE)

Labs and subtenants differ per engineer and per rollout. **Never hardcode** hostnames, usernames, passwords, account IDs, or lab names in agent prompts, specs, plans, or helpers.

| Variable | Purpose |
| --- | --- |
| `AXP_BASE_URL` | Lab host (Playwright `baseURL`) |
| `AXP_ADMIN_URL` | Admin / configuration UI |
| `AXP_AGENT_URL` | Agent desktop (call / interaction scenarios) |
| `AXP_USERNAME` | Login user (same for Admin and Agent) |
| `AXP_PASSWORD` | Login password (same for Admin and Agent) |
| `AXP_PREVIEW_USER1` / `AXP_PREVIEW_USER2` | Preview agent users (assumptions for Preview scenarios) |
| `AXP_PREVIEW_QUEUE1` / `AXP_PREVIEW_QUEUE2` | Preview queues mapped in Infinity / CS campaign |
| `AXP_PREVIEW_CAMPAIGN_PREFIX` | Optional name prefix for disposable campaigns (default `PW Auto`) |
| `AXP_RUN_STAMP` | Optional pin for auto names (`YYYYMMDD HHMMSS`); else generated once per process |
| `AXP_PREVIEW_CAMPAIGN_NAME` | Canonical campaign; empty → `PW Auto Canon <run stamp>` (avoid shared lab names) |
| `AXP_PREVIEW_DATASET_UPLOAD_NAME` | Dataset display name; empty → `PW Auto Data <run stamp>` (avoid shared `autodata`) |
| `AXP_PREVIEW_TIMEZONE` | Campaign timezone (default `Asia/Kolkata`) |
| `AXP_PREVIEW_PHONE_NUMBER` | Phone / CLI to add in Setup → Campaign Settings and map on the campaign |
| `AXP_PREVIEW_DATASET_PATH` | CSV for List Manager upload (default `testdata/fixtures/DS_WithoutTZ.csv`) |

- Copy `.env.example` → `.env` locally. Never commit `.env`.
- Resolve targets from env / `playwright.config.ts` / `tests/helpers/axp-auth.ts` / `tests/helpers/axp-testdata.ts`.
- In plans, refer to surfaces as **Admin** or **Agent** and to URLs as “from env (`AXP_*`)”, not a fixed lab host.
- Do not paste credentials into chat prompts, `specs/*.md`, or committed files.
- Preview dial-mode **Admin** plans live under `specs/admin/preview/`; tests under `tests/admin/preview/`.
- Preview dial-mode **Agent** plans live under `specs/agent/preview/`; tests under `tests/agent/preview/` (Start/Play + offer/handle ownership).
- **Preview Admin E2E runs on subtenant 1 first.** `AXP_USERNAME` must be that subtenant (same party as `AXP_PREVIEW_QUEUE1` / `AXP_PREVIEW_CAMPAIGN_NAME`). Subtenant 2 coverage is a later suite — do not mix a sub2 login with sub1 queues.

## Surfaces

- **Admin** (`AXP_ADMIN_URL`) — Infinity Core Config UI; Outreach / ContactSPACE Admin is often embedded here (SSO / iframe per design hub §7)
- **Agent** (`AXP_AGENT_URL`) — Infinity Agent desktop for preview / predictive / call scenarios
- Same credentials apply to Admin and Agent. Use `loginToAxp(page, 'admin' | 'agent')` from `tests/helpers/axp-auth.ts` (or Keycloak page objects once introduced).
- Plans must label **Surface:** Admin | Agent and cite AXP Feature keys / E2E IDs when known.

## Seed

- Baseline: `tests/seed.spec.ts`
- Auth helper: `tests/helpers/axp-auth.ts`
- Agents must read the seed before exploring or generating tests.
- If the seed fails, stop and fix the environment/seed before generating more coverage.

## Folder structure

Organize **by page object / surface**, not by one-off Planner run or Excel dump:

| Layer | Layout |
| --- | --- |
| POM | `src/pages/` — `BasePage`, `auth/KeycloakLoginPage`, `admin/AdminShellPage`, `admin/OutreachAdminFrame`, `agent/` (Agent desktop / presence / interactions), … |
| Plans | `specs/admin/` — shell/chrome + `specs/admin/preview/` for Preview Campaign Admin; `specs/agent/` + `specs/agent/preview/` for Agent Preview offer/handle |
| Tests | `tests/admin/*.spec.ts`, `tests/admin/preview/*.spec.ts`, `tests/agent/*.spec.ts`, `tests/agent/preview/*.spec.ts` — one file per plan / POM area |
| Helpers | `tests/helpers/` — shared auth until fully on page objects |
| Agents | `.cursor/agents/` |
| Env | `.env` / `.env.example` |

- ContactSPACE Admin = **iframe** under Infinity Outbound Campaigns — use `OutreachAdminFrame`, not a standalone base URL
- Excel / Zephyr / design-hub links live in plan headers or appendices — do not create parallel “excel-only” plan trees
- Prefer extending existing POM-aligned plans over adding fragmented `*-excel-*` / duplicate SSO files

## Coding conventions

- Prefer `getByRole` / `getByLabel` / `getByTestId` over CSS or XPath
- Web-first assertions only (`expect(locator).toBeVisible()`, etc.)
- Never use `page.waitForTimeout` for synchronization
- Reuse `loginToAxp` instead of re-implementing Keycloak login
- Tag meaningful tests with `@smoke`, `@regression`, or `@critical` when useful

## Safety

- Lab / non-production only — whatever the local `.env` points at. Do not target production.
- Do not click destructive controls (delete tenant, cancel service, submit payment) unless the plan explicitly requires it and the user confirmed.
- Do not invent or hardcode secrets.
- Do not skip or soften tests to force a green run without human approval.
- **Campaign trash / Setup phone:** always unmap General `#callerid` → Save before trash; never Start/Play in cleanup. Ghost `trashcli` `inuse` on a missing `PW*` name → recreate exact name → unmap → trash → retry phone delete. Canonical owns env phone delete last. Details: `specs/admin/preview/README.md`. On-demand: `tests/admin/lab-cleanup-automation-leftovers.spec.ts`.

## Authority order

1. The user’s current prompt
2. `AGENTS.md` (this file)
3. The active agent definition (Planner / Generator / Healer)
4. Playwright MCP defaults
