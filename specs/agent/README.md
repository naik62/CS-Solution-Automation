# Agent plans (POM-aligned)

Solution automation for **Infinity Agent desktop** (`AXP_AGENT_URL`) against ContactSPACE Outbound + Avaya Infinity. Plans and tests follow **page objects**, not one-off Planner dumps.

**Cross-UI solution backlog:** [`../solution-automation-backlog.md`](../solution-automation-backlog.md) (`S.*`) — Preview Start→offer→wrap is journey **S2** (PARTIAL until device ready); Predictive/Timed Preview Agent still MISSING/DEFERRED.

| Plan area | Focus | Tests (after Generator) |
| --- | --- | --- |
| [preview/](./preview/) | Preview dial-mode **offer → handle** on Agent (Start/Play ownership on disposable campaigns) | `tests/agent/preview/` |
| [preview/agent-desktop-ready.md](./preview/agent-desktop-ready.md) | Login, presence chrome, device / Available gate (smoke) | `tests/agent/preview/` |
| [preview/offer-and-handle.md](./preview/offer-and-handle.md) | E2E Preview happy path + Pause negative + soft dial edges | `tests/agent/preview/` |

**Sibling Admin (configuration only — no Agent call proof):** [../admin/preview/](../admin/preview/) — Campaign create, queue, phone, dataset Activate. Admin Preview **does not** own Start/Play.

**Auth:** `loginToAxp(page, 'agent')` from `tests/helpers/axp-auth.ts`. Same Keycloak credentials as Admin (`AXP_USERNAME` / `AXP_PASSWORD`). Preview agent assumptions: `AXP_PREVIEW_USER1` / `AXP_PREVIEW_USER2`.

**Subtenant:** Preview Agent E2E runs on **subtenant 1 first** (same party as Admin Preview / `AXP_PREVIEW_QUEUE1`). Do not mix sub2 login with sub1 queues.

**POM orientation (Generator):** `src/pages/agent/` (new) — e.g. Agent shell / interactions / presence — plus reuse Admin Campaign POMs only for Start/Pause/cleanup preconditions.

**Safety:** Lab / non-production only. Never Start shared human campaigns. Prefer disposable `PW Auto…` names from `uniquePreviewCampaignName()` / `previewAssumptions()`. Never leave a campaign **Started**.
