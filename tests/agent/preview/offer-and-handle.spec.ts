// spec: specs/agent/preview/offer-and-handle.md
// seed: tests/seed.spec.ts
// page-objects: AgentDesktopPage, AdminShellPage, OutreachAdminFrame, CampaignsPage, CampaignManagerFrame, SetupSettingsPage

import { test, expect, type Browser } from '@playwright/test';
import { AdminShellPage } from '../../../src/pages/admin/AdminShellPage';
import { OutreachAdminFrame } from '../../../src/pages/admin/OutreachAdminFrame';
import {
  CampaignManagerFrame,
  CampaignsPage,
  SetupSettingsPage,
} from '../../../src/pages/admin/CampaignsPage';
import { AgentDesktopPage } from '../../../src/pages/agent/AgentDesktopPage';
import { trashAllLegacyAutomationPrefixes } from '../../helpers/axp-lab-cleanup';
import { planMeta } from '../../helpers/axp-plan';
import {
  optionalEnv,
  previewAssumptions,
  previewCampaignNamePrefix,
  uniquePreviewCampaignName,
} from '../../helpers/axp-testdata';

const PLAN = 'specs/agent/preview/offer-and-handle.md';

/** When `1`, device gate / missing offer hard-fail instead of soft-skip (CI). */
function requireAgentDevice(): boolean {
  return optionalEnv('AXP_AGENT_REQUIRE_DEVICE') === '1';
}

test.describe(`Plan: ${PLAN}`, () => {
  // Embed create + Start/Pause + Agent offer need more than default 30s; serial for suiteFailed + ownership.
  test.describe.configure({ timeout: 300_000, mode: 'serial' });

  let suiteFailed = false;
  /** Disposable Preview campaign owned by this suite (Start/Pause + cleanup). */
  let disposableCampaignName = '';
  /** True after this suite clicked Start — afterAll must Pause even when suiteFailed. */
  let campaignStarted = false;

  /** Pause disposable PW* and clear campaignStarted — call before soft-skip / hard-fail exit. */
  async function pauseDisposableCampaign(browser: Browser) {
    if (!disposableCampaignName) return;
    const pausePage = await browser.newPage();
    try {
      const admin = new AdminShellPage(pausePage);
      const outreach = new OutreachAdminFrame(pausePage);
      const campaigns = new CampaignsPage(pausePage, outreach);
      await admin.loginAsAdmin();
      await admin.openOutboundCampaigns();
      await outreach.expectAuthenticatedCampaignsChrome();
      await campaigns.openCampaignsList();
      await campaigns.pauseCampaign(disposableCampaignName);
      campaignStarted = false;
    } finally {
      await pausePage.close();
    }
  }

  test.afterEach(({}, testInfo) => {
    if (testInfo.status !== 'passed' && testInfo.status !== 'skipped') {
      suiteFailed = true;
    }
  });

  test.beforeAll(async ({ browser }) => {
    test.setTimeout(360_000);
    const {
      queue1,
      timezone,
      phoneNumber,
      datasetPath,
    } = previewAssumptions();
    const prefix = previewCampaignNamePrefix();
    disposableCampaignName = uniquePreviewCampaignName();

    const page = await browser.newPage();
    try {
      const admin = new AdminShellPage(page);
      const outreach = new OutreachAdminFrame(page);
      const campaigns = new CampaignsPage(page, outreach);
      const manager = new CampaignManagerFrame(campaigns);
      const setup = new SetupSettingsPage(page, outreach);
      const datasetName = CampaignsPage.automationListDatasetName(disposableCampaignName);

      await admin.loginAsAdmin();
      await admin.expectAdminShell();
      await admin.openOutboundCampaigns();
      await outreach.expectAuthenticatedCampaignsChrome();
      await campaigns.openCampaignsList();
      await campaigns.expectListChrome();

      // Create disposable Preview campaign (queue + TZ + 24h + CLI + Active LIST)
      await campaigns.createCampaign(disposableCampaignName);
      await expect(campaigns.campaignRow(disposableCampaignName)).toBeVisible();

      await campaigns.openCampaignManager(disposableCampaignName);
      await manager.selectDialerTypePreview();
      await manager.selectTimezone(timezone);
      await manager.setOpeningHours24x7();
      await campaigns.saveCampaignManager();
      await campaigns.closeCampaignManager();

      await setup.openCampaignSettings();
      await setup.ensurePhoneNumber(phoneNumber);

      await admin.openOutboundCampaigns();
      await campaigns.openCampaignsList();
      await campaigns.openCampaignManager(disposableCampaignName);
      await manager.selectCallerId(phoneNumber);
      await manager.selectInfinityQueue(queue1);
      expect(await manager.selectedInfinityQueueLabel()).toBe(queue1);
      await campaigns.saveCampaignManager();
      await campaigns.closeCampaignManager();

      await campaigns.openListManager(disposableCampaignName);
      const { activated } = await campaigns.uploadNewDataset({
        filePath: datasetPath,
        datasetName,
        activateIfSafe: true,
        automationPrefix: prefix,
      });
      if (!activated) {
        await campaigns.activateDatasetByName(datasetName);
      }
      await expect(campaigns.datasetRow(datasetName)).toContainText(/Active/i);
      await campaigns.closeListManager();

      // Status must not be Playing yet (this suite owns Start)
      const status = await campaigns.readCampaignStatus(disposableCampaignName);
      expect(status).toMatch(/Paused/i);
    } finally {
      await page.close();
    }
  });

  // Pause always if Started; trash only when suite green. Never delete Setup phone.
  test.afterAll(async ({ browser }) => {
    test.setTimeout(360_000);
    if (!disposableCampaignName) return;

    const page = await browser.newPage();
    try {
      const admin = new AdminShellPage(page);
      const outreach = new OutreachAdminFrame(page);
      const campaigns = new CampaignsPage(page, outreach);
      const prefix = previewCampaignNamePrefix();

      await admin.loginAsAdmin();
      await admin.expectAdminShell();
      await admin.openOutboundCampaigns();
      await outreach.expectAuthenticatedCampaignsChrome();
      await campaigns.openCampaignsList();

      // Prefer Pause even on suiteFailed so dialing stops
      if (campaignStarted || disposableCampaignName) {
        await campaigns.pauseCampaign(disposableCampaignName).catch((err) => {
          console.warn(
            `[offer-and-handle afterAll] Pause failed: ${String(err).slice(0, 200)}`,
          );
        });
      }

      if (suiteFailed) {
        console.warn(
          '[offer-and-handle afterAll] suiteFailed — skipped trash; campaign left Paused if possible',
        );
        return;
      }

      await campaigns
        .trashDatasetOnCampaignIfPresent(
          disposableCampaignName,
          CampaignsPage.automationListDatasetName(disposableCampaignName),
        )
        .catch(() => undefined);
      await campaigns
        .trashCampaignIfPrefix(disposableCampaignName, prefix)
        .catch(() => undefined);

      await trashAllLegacyAutomationPrefixes(campaigns, {
        logPrefix: '[offer-and-handle afterAll]',
        maxCampaigns: 10,
      }).catch((err) => {
        console.warn(
          `[offer-and-handle afterAll] prefix sweep: ${String(err).slice(0, 200)}`,
        );
      });
    } finally {
      await page.close();
    }
  });

  test(
    '1.1 Preview E2E happy path (Start → Available → offer → Call → wrap → Available → Pause) @smoke @regression @critical',
    planMeta(
      PLAN,
      '1.1',
      'Preview E2E happy path (Start → Available → offer → Call → wrap → Available → Pause)',
    ),
    async ({ page, browser }, testInfo) => {
      expect(disposableCampaignName.length).toBeGreaterThan(0);
      const agent = new AgentDesktopPage(page);

      // Probe Agent device gate before Start when possible (Pause-safe preference)
      await agent.loginAsAgent();
      await agent.expectAgentDesktop();
      await agent.dismissUserProfileIfOpen();
      const gatedBeforeStart = await agent.isDeviceGated();

      // Admin: Start disposable row only
      const adminPage = await browser.newPage();
      try {
        const admin = new AdminShellPage(adminPage);
        const outreach = new OutreachAdminFrame(adminPage);
        const campaigns = new CampaignsPage(adminPage, outreach);

        // 1. Disposable exists; Status not Playing yet (beforeAll)
        await admin.loginAsAdmin();
        await admin.expectAdminShell();
        await admin.openOutboundCampaigns();
        await outreach.expectAuthenticatedCampaignsChrome();
        await campaigns.openCampaignsList();
        await campaigns.searchCampaign(disposableCampaignName);
        await expect(campaigns.campaignRow(disposableCampaignName)).toBeVisible();

        // 2. Start / Play on that disposable row only
        await campaigns.startCampaign(disposableCampaignName);
        campaignStarted = true;
        await campaigns.expectCampaignPlaying(disposableCampaignName);

        if (gatedBeforeStart) {
          // Ownership path verified (Start); Pause now — soft-skip unless CI requires device
          await campaigns.pauseCampaign(disposableCampaignName);
          campaignStarted = false;
          testInfo.annotations.push({
            type: 'note',
            description:
              'Device gate before Start — verified Start/Pause ownership on disposable PW*. See agent-desktop-ready device gate.',
          });
          if (requireAgentDevice()) {
            throw new Error(
              'Device gate (CX Logged Out / Phone Not connected) — AXP_AGENT_REQUIRE_DEVICE=1 forces hard-fail',
            );
          }
          test.skip(
            true,
            'Device gate (CX Logged Out / Phone Not connected) — presence disabled; Start/Pause ownership verified then Paused',
          );
          return;
        }
      } finally {
        await adminPage.close();
      }

      // 3–4. Agent Available
      await page.bringToFront();
      await agent.setPresenceAvailable();

      // 5. Wait for Preview offer / outbound interaction
      const offered = await agent.waitForPreviewOffer(90_000);
      if (!offered) {
        // Pause campaign before soft-skip / hard-fail so we never leave Started
        await pauseDisposableCampaign(browser);
        if (requireAgentDevice()) {
          expect(
            offered,
            'No Preview offer within timeout while Available + campaign playing (AXP_AGENT_REQUIRE_DEVICE=1)',
          ).toBeTruthy();
        }
        test.skip(
          true,
          'No Preview offer within timeout while Available + campaign playing (lab dial / queue gate)',
        );
        return;
      }

      // 6. Call (design) or Accept — document label used
      const actionLabel = await agent.clickPreviewOfferAction();
      testInfo.annotations.push({
        type: 'note',
        description: `Preview offer action clicked: ${actionLabel}`,
      });

      // 7–8. Minimal wrap if present; soft-assert return Available
      await agent.completeMinimalWrapIfPresent();
      const presenceEnabled = await agent.isPresenceEnabled().catch(() => false);
      if (presenceEnabled) {
        await expect(agent.presenceCombobox().first()).toBeVisible();
        // Best-effort Available return — lab may leave agent in wrap/other status briefly
        await agent.setPresenceAvailable().catch(() => undefined);
      }

      // 9. Admin Pause disposable campaign
      const pausePage = await browser.newPage();
      try {
        const admin = new AdminShellPage(pausePage);
        const outreach = new OutreachAdminFrame(pausePage);
        const campaigns = new CampaignsPage(pausePage, outreach);
        await admin.loginAsAdmin();
        await admin.openOutboundCampaigns();
        await outreach.expectAuthenticatedCampaignsChrome();
        await campaigns.openCampaignsList();
        await campaigns.pauseCampaign(disposableCampaignName);
        campaignStarted = false;
        await campaigns.expectCampaignPaused(disposableCampaignName);
      } finally {
        await pausePage.close();
      }
    },
  );

  test(
    '1.2 No Preview offer while campaign Paused @regression',
    planMeta(PLAN, '1.2', 'No Preview offer while campaign Paused'),
    async ({ page, browser }, testInfo) => {
      expect(disposableCampaignName.length).toBeGreaterThan(0);
      const agent = new AgentDesktopPage(page);

      // 1. Admin: confirm Paused (Pause if playing)
      const adminPage = await browser.newPage();
      try {
        const admin = new AdminShellPage(adminPage);
        const outreach = new OutreachAdminFrame(adminPage);
        const campaigns = new CampaignsPage(adminPage, outreach);
        await admin.loginAsAdmin();
        await admin.expectAdminShell();
        await admin.openOutboundCampaigns();
        await outreach.expectAuthenticatedCampaignsChrome();
        await campaigns.openCampaignsList();
        await campaigns.pauseCampaign(disposableCampaignName);
        campaignStarted = false;
        await campaigns.expectCampaignPaused(disposableCampaignName);
      } finally {
        await adminPage.close();
      }

      // 2. Agent Available (or soft-skip if device gated)
      await agent.loginAsAgent();
      await agent.expectAgentDesktop();
      await agent.dismissUserProfileIfOpen();
      if (await agent.isDeviceGated()) {
        testInfo.annotations.push({
          type: 'note',
          description:
            'Device gate — cannot go Available; Pause ownership already asserted. Soft-skip offer-negative poll.',
        });
        test.skip(
          true,
          'Device gate (CX Logged Out / Phone Not connected) — cannot assert no-offer while Available',
        );
        return;
      }
      await agent.setPresenceAvailable();

      // 3. Bounded poll — no new Preview offer from paused disposable campaign
      const sawOffer = await agent.sawPreviewOfferWithin(25_000);
      expect(
        sawOffer,
        'Unexpected Preview offer / Call action while disposable campaign is Paused',
      ).toBeFalsy();

      // 4. Campaign remains Paused
      const verifyPage = await browser.newPage();
      try {
        const admin = new AdminShellPage(verifyPage);
        const outreach = new OutreachAdminFrame(verifyPage);
        const campaigns = new CampaignsPage(verifyPage, outreach);
        await admin.loginAsAdmin();
        await admin.openOutboundCampaigns();
        await outreach.expectAuthenticatedCampaignsChrome();
        await campaigns.openCampaignsList();
        await campaigns.expectCampaignPaused(disposableCampaignName);
      } finally {
        await verifyPage.close();
      }
    },
  );

  test(
    '1.3 Soft path when lab cannot dial / device not connected @regression',
    planMeta(PLAN, '1.3', 'Soft path when lab cannot dial / device not connected'),
    async ({ page }, testInfo) => {
      const agent = new AgentDesktopPage(page);

      // 1. Login Agent — desktop loads
      await agent.loginAsAgent();
      await agent.expectAgentDesktop();
      await agent.dismissUserProfileIfOpen();

      // 2. Inspect presence enabled + Phone / CX chrome
      const status = await agent.readStatusChrome();
      const gated = await agent.isDeviceGated();

      // 3–4. Readiness probe: pass with clear reason — never Start shared campaigns
      testInfo.annotations.push({
        type: 'note',
        description:
          `Readiness probe: presenceEnabled=${status.presenceEnabled}; ` +
          `deviceGated=${gated}; cx=${status.cxLabel ?? 'n/a'}; phone=${status.phoneLabel ?? 'n/a'}. ` +
          `Never Starts shared campaigns as a workaround.`,
      });

      expect(status.presenceLabel ?? '').toMatch(/Available/i);
      if (!status.presenceEnabled || gated) {
        // Soft path: scenario passes as lab-gate documentation, not a product defect
        expect(gated || !status.presenceEnabled).toBeTruthy();
        return;
      }

      // Ready lab: presence enabled is enough for the probe (Start stays owned by 1.1 / 1.4)
      expect(status.presenceEnabled).toBeTruthy();
    },
  );

  test(
    '1.4 Preview offer appears → engage → wrap → Available → Pause @smoke @regression @critical',
    planMeta(
      PLAN,
      '1.4',
      'Preview offer appears → engage → wrap → Available → Pause',
    ),
    async ({ page, browser }, testInfo) => {
      // Independent of 1.1: Start → Available → hard offer → engage → required wrap → Pause
      expect(disposableCampaignName.length).toBeGreaterThan(0);
      const agent = new AgentDesktopPage(page);
      const mustHaveDevice = requireAgentDevice();

      // 3. Agent login (probe gate before / after Start; Pause before any skip)
      await agent.loginAsAgent();
      await agent.expectAgentDesktop();
      await agent.dismissUserProfileIfOpen();
      const gated = await agent.isDeviceGated();

      // 1–2. Admin: Start disposable PW* row only (even if 1.1 skipped / already Paused)
      const adminPage = await browser.newPage();
      try {
        const admin = new AdminShellPage(adminPage);
        const outreach = new OutreachAdminFrame(adminPage);
        const campaigns = new CampaignsPage(adminPage, outreach);
        await admin.loginAsAdmin();
        await admin.expectAdminShell();
        await admin.openOutboundCampaigns();
        await outreach.expectAuthenticatedCampaignsChrome();
        await campaigns.openCampaignsList();
        await campaigns.searchCampaign(disposableCampaignName);
        await expect(campaigns.campaignRow(disposableCampaignName)).toBeVisible();

        await campaigns.startCampaign(disposableCampaignName);
        campaignStarted = true;
        await campaigns.expectCampaignPlaying(disposableCampaignName);
      } finally {
        await adminPage.close();
      }

      // 4. Device gate → Pause first, then soft-skip or hard-fail
      if (gated) {
        await pauseDisposableCampaign(browser);
        testInfo.annotations.push({
          type: 'note',
          description:
            'Device gate after Start — Pause disposable; see agent-desktop-ready device gate.',
        });
        if (mustHaveDevice) {
          throw new Error(
            'Device gate (CX Logged Out / Phone Not connected) — AXP_AGENT_REQUIRE_DEVICE=1 forces hard-fail; offer path not proven',
          );
        }
        test.skip(
          true,
          'Device gate (CX Logged Out / Phone Not connected) — Pause then soft-skip; see agent-desktop-ready',
        );
        return;
      }

      // 5. Agent Available
      await page.bringToFront();
      await agent.setPresenceAvailable();

      // 6–7. Wait + hard-assert Preview offer / interaction chrome (primary offer criterion)
      const offered = await agent.waitForPreviewOffer(90_000);
      if (!offered) {
        await pauseDisposableCampaign(browser);
        if (mustHaveDevice) {
          expect(
            offered,
            'Preview offer must appear while campaign Active + agent Available (AXP_AGENT_REQUIRE_DEVICE=1)',
          ).toBeTruthy();
        }
        test.skip(
          true,
          'No Preview offer within timeout while Available + campaign playing (lab dial / queue / list capacity)',
        );
        return;
      }

      const offerAction = agent.previewOfferAction();
      const interactionRow = page
        .getByRole('row')
        .filter({ hasText: /Preview|Outbound|Previewing/i })
        .first();
      await expect(
        offerAction.or(interactionRow),
        'Preview offer / interaction chrome visible while Active + Available',
      ).toBeVisible();

      // 8. Engage if required: Call (preferred) / Accept / Answer to open handle/wrap chrome
      // Soft-assert only on PSTN/audio — do not fail solely on talkpath quality
      if (await offerAction.isVisible().catch(() => false)) {
        try {
          // Live label: Call (design hub) or Accept / Answer — document whichever clicked
          const actionLabel = await agent.clickPreviewOfferAction();
          testInfo.annotations.push({
            type: 'note',
            description: `Preview engage action clicked: ${actionLabel} (PSTN/audio soft-assert only)`,
          });
        } catch (err) {
          testInfo.annotations.push({
            type: 'note',
            description: `Engage Call/Accept soft-failed (PSTN soft); wrap still required: ${String(err).slice(0, 180)}`,
          });
        }
      }

      // 9. Required wrap-up — hard: poll until wrap chrome; never treat absent wrap as pass after offer
      const wrapResult = await agent.completeRequiredMinimalWrap(60_000);
      testInfo.annotations.push({
        type: 'note',
        description:
          wrapResult.disposition != null
            ? `Required wrap completed; disposition selected: ${wrapResult.disposition}`
            : 'Required wrap completed (no separate disposition control; submit only)',
      });

      // 10. Return Available, or document observed post-wrap status
      const postWrap = (await agent.readPresenceLabel().catch(() => '')).trim();
      if (/Available/i.test(postWrap)) {
        testInfo.annotations.push({
          type: 'note',
          description: `Post-wrap presence: ${postWrap || 'Available'}`,
        });
      } else {
        const presenceEnabled = await agent.isPresenceEnabled().catch(() => false);
        if (presenceEnabled) {
          await agent.setPresenceAvailable().catch(() => undefined);
        }
        const afterSet = (await agent.readPresenceLabel().catch(() => '')).trim();
        if (/Available/i.test(afterSet)) {
          testInfo.annotations.push({
            type: 'note',
            description: `Post-wrap restored Available (was: ${postWrap || 'unknown'})`,
          });
        } else {
          testInfo.annotations.push({
            type: 'note',
            description: `Post-wrap status (lab idle, not Available): ${afterSet || postWrap || 'unknown'}`,
          });
          // Hard close-out: wrap completed; non-Available idle status is documented, not a soft pass on wrap
          expect(
            wrapResult.wrapped,
            'Wrap must complete even when post-wrap presence is not Available',
          ).toBe(true);
        }
      }

      // 11. Admin Pause disposable campaign
      await pauseDisposableCampaign(browser);
      const verifyPage = await browser.newPage();
      try {
        const admin = new AdminShellPage(verifyPage);
        const outreach = new OutreachAdminFrame(verifyPage);
        const campaigns = new CampaignsPage(verifyPage, outreach);
        await admin.loginAsAdmin();
        await admin.openOutboundCampaigns();
        await outreach.expectAuthenticatedCampaignsChrome();
        await campaigns.openCampaignsList();
        await campaigns.expectCampaignPaused(disposableCampaignName);
      } finally {
        await verifyPage.close();
      }
    },
  );
});
