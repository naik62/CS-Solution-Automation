# Preview scenarios (Infinity Agent)

Plans and tests for **Preview** dial-mode on the **Agent** surface (`AXP_AGENT_URL`). Admin already covers campaign configuration under [`specs/admin/preview/`](../../admin/preview/). This folder owns **Start/Play**, Agent offer handling, and mandatory **Pause/Stop** before cleanup.

| Plan | Focus | Tests |
| --- | --- | --- |
| [agent-desktop-ready.md](./agent-desktop-ready.md) | Agent login smoke + presence / Available chrome (device gate: CX Logged Out / Phone Not connected). No campaign Start | `tests/agent/preview/` (after Generator) |
| [offer-and-handle.md](./offer-and-handle.md) | Disposable Preview Start → Available → **1.4** offer → engage → **required wrap** → Available → Pause (offer-focused); **1.1** full Call/wrap; Pause negative; soft dial skip; optional `AXP_AGENT_REQUIRE_DEVICE` | `tests/agent/preview/` (after Generator) |

**Catalog (Excel / Zephyr):** `Preview_Predictive_Outbound_E2E_TestCases_Zephyr.xlsx` → sheet *Preview & Timed Preview*

| Catalog ID | Maps AXP | v1 plan coverage |
| --- | --- | --- |
| **E2E-PV-01** | AXP-51023 | [offer-and-handle.md](./offer-and-handle.md) **1.1** full happy path (offer+Call+wrap; soft-assert speech if lab cannot dial); **1.4** offer-focused — offer visible → engage if needed → **required wrap** → Available → Pause (soft-assert PSTN) |
| **E2E-PV-02** | — | Deferred / thin optional in offer-and-handle **Not covered** (Skip) |
| **E2E-PV-03** | — | Deferred (no-answer / busy advance) |
| **E2E-PV-04** | — | Deferred (callback) |
| **E2E-PV-05** | — | Deferred (DNC) |
| **E2E-TPV-*** | Timed Preview Agent | Deferred — Timed Preview Admin stays under `specs/admin/timed-preview/` |

**Scenario table (offer-and-handle):**

| ID | Title | Focus |
| --- | --- | --- |
| **1.1** | Preview E2E happy path | Start → Available → offer → Call → wrap → Available → Pause |
| **1.2** | No Preview offer while Paused | Negative |
| **1.3** | Soft path when lab cannot dial / device not connected | Device / dial probe |
| **1.4** | Preview offer → engage → wrap → Available → Pause | **Offer-focused** hard assert on offer; **required wrap** after offer (soft PSTN); soft-skip only device gate / no dial capacity (or hard-fail with `AXP_AGENT_REQUIRE_DEVICE=1`) |

**Assumptions (env / helpers — never hardcode):** `AXP_PREVIEW_USER1/2`, `AXP_PREVIEW_QUEUE1`, disposable prefix `AXP_PREVIEW_CAMPAIGN_PREFIX` (default `PW Auto`), `AXP_PREVIEW_PHONE_NUMBER`, dataset path/name via `previewAssumptions()` / `uniquePreviewCampaignName()` — see `.env.example` and `tests/helpers/axp-testdata.ts`.

**Subtenant:** **Subtenant 1 first.** Login user must be that party (same as Admin Preview / `AXP_PREVIEW_QUEUE1`). Live explore (2026-12-23): this lab’s `AXP_USERNAME` equals `AXP_PREVIEW_USER1` — prefer that for offer receipt. If a lab uses a distinct admin login without Preview Outbound, document dual-login or soft-skip offer scenarios.

**Admin vs Agent ownership**

| Concern | Owner |
| --- | --- |
| Create Preview campaign, queue map, Setup phone, CLI `#callerid`, List Manager upload / Activate | Admin Preview plans / POM helpers (precondition) |
| **Start / Play** disposable `PW*` campaign | **This folder** (`offer-and-handle`) |
| **Pause / Stop** before exit | **This folder** (scenario end + `afterAll`) |
| Agent Available / offer / Call / wrap | **This folder** (**1.4** offer-first + required wrap; **1.1** full Call+wrap E2E) |
| Unmap `#callerid` → Trash Dataset → Trash Campaign | **This folder `afterAll`** on the disposable campaign it Started (reuse Admin cleanup contract) |
| Setup phone **delete** | **Not** this folder — canonical Admin Preview / on-demand lab cleanup |
| Shared / human / non-`PW*` campaigns | Never Start; never trash |

**Cleanup contract (Generator — offer-and-handle):**

1. Track the disposable campaign name created/started in the suite.
2. **Never leave Started.** On scenario end and in `afterAll`: **Pause** (or Stop) the disposable campaign first.
3. File-level `afterAll` only if every scenario passed (`suiteFailed` skip entire cleanup on fail/interrupt — still attempt Pause if campaign was Started when feasible; prefer Pause even on fail so dialing stops).
4. After Pause: **Trash Dataset** for automation-named rows **while campaign exists** → unmap General `#callerid` to `- None -` → **Save** → Trash Campaign. Ghost `inuse`: recreate exact `PW*` name → unmap → trash → retry (same as Admin).
5. Do **not** delete Setup phone here. Do **not** Start/Play shared or canonical lab names unless a future plan explicitly owns them with Pause.

**On-demand engineer cleanup:** `tests/admin/lab-cleanup-automation-leftovers.spec.ts` (optional phone delete when `AXP_LAB_CLEANUP_DELETE_PHONE=1`).

**Device gate (cross-link):** [agent-desktop-ready.md](./agent-desktop-ready.md) documents presence disabled until CX/phone connected. Offer scenarios (**1.1**, **1.4**) soft-skip with that reason after **Pause**, unless optional env **`AXP_AGENT_REQUIRE_DEVICE=1`** forces hard-fail so CI must prove offer.

**Live UI notes (Planner 2026-12-23 / 1.4 split 2026-12-24 — subtenant 1 lab):** see appendices in the plan files. Presence control label is **Available** (`data-name="toggle-user-status-menu"`), not “Ready”. Presence may stay **disabled** while `CX Status - Logged Out` / `Phone Status: Not connected`. Preview offer Action often **Call**; interactions grid until offer may show **No results found**.
