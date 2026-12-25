// spec: specs/admin/predictive/campaign-administration.md
// seed: tests/seed.spec.ts
// page-objects: AdminShellPage, OutreachAdminFrame, CampaignsPage, CampaignManagerFrame

import { test, expect } from '@playwright/test';
import { AdminShellPage } from '../../../src/pages/admin/AdminShellPage';
import { OutreachAdminFrame } from '../../../src/pages/admin/OutreachAdminFrame';
import {
  CampaignManagerFrame,
  CampaignsPage,
} from '../../../src/pages/admin/CampaignsPage';
import { trashAllLegacyAutomationPrefixes } from '../../helpers/axp-lab-cleanup';
import { planMeta } from '../../helpers/axp-plan';
import {
  predictiveAssumptions,
  predictiveCampaignNamePrefix,
  uniquePredictiveCampaignName,
} from '../../helpers/axp-testdata';

const PLAN = 'specs/admin/predictive/campaign-administration.md';

/** Lab-safe Overall Attempts value for G1.10 (documented in plan scenario 1.2). */
const LAB_SAFE_OVERALL_ATTEMPTS = 3;

test.describe(`Plan: ${PLAN}`, () => {
  // Embed + create/edit iframe flows need more than the default 30s.
  // serial so suiteFailed is reliable in one worker (afterAll skips trash if any test failed).
  test.describe.configure({ timeout: 240_000, mode: 'serial' });

  /** Set in afterEach when a test failed or was interrupted — afterAll then no-ops. */
  let suiteFailed = false;
  /** Unique names created in this file for prefix trash. */
  const createdCampaignNames: string[] = [];
  /** Campaign from 1.1 reused by 1.2 when present. */
  let sharedPredictiveCampaignName: string | undefined;

  test.afterEach(({}, testInfo) => {
    if (testInfo.status !== 'passed' && testInfo.status !== 'skipped') {
      suiteFailed = true;
    }
  });

  // Dataset purge then prefix-trash; never delete Setup phone (shared Preview CLI pool).
  test.afterAll(async ({ browser }) => {
    test.setTimeout(360_000);
    if (suiteFailed) {
      return;
    }
    const prefix = predictiveCampaignNamePrefix();
    const page = await browser.newPage();
    try {
      const admin = new AdminShellPage(page);
      const outreach = new OutreachAdminFrame(page);
      const campaigns = new CampaignsPage(page, outreach);

      await admin.loginAsAdmin();
      await admin.expectAdminShell();
      await admin.openOutboundCampaigns();
      await outreach.expectAuthenticatedCampaignsChrome();
      await campaigns.openCampaignsList();
      await campaigns.expectListChrome();

      // 1) Soft per-name trash for campaigns created in this file (unmap first).
      //    Do NOT delete Setup phone — suite shares Preview CLI when predictive phone unset.
      for (const name of createdCampaignNames) {
        await campaigns
          .trashDatasetOnCampaignIfPresent(
            name,
            CampaignsPage.automationListDatasetName(name),
          )
          .catch(() => undefined);
        await campaigns.trashCampaignIfPrefix(name, prefix);
      }

      // 2) Legacy + current PW* prefix sweep (datasets then unmap+trash; deduped).
      await trashAllLegacyAutomationPrefixes(campaigns, {
        logPrefix: '[predictive campaign-admin afterAll]',
      });
    } finally {
      await page.close();
    }
  });

  test(
    '1.1 Create Predictive campaign + Infinity queue (G1.9) @smoke @regression @critical',
    planMeta(PLAN, '1.1', 'Create Predictive campaign + Infinity queue (G1.9)'),
    async ({ page }) => {
      const { queue1, phoneNumber, timezone } = predictiveAssumptions();
      const admin = new AdminShellPage(page);
      const outreach = new OutreachAdminFrame(page);
      const campaigns = new CampaignsPage(page, outreach);
      const manager = new CampaignManagerFrame(campaigns);
      const name = uniquePredictiveCampaignName();
      createdCampaignNames.push(name);
      sharedPredictiveCampaignName = name;

      // 1. Login Admin → Outbound Campaigns → ContactSPACE Campaigns
      await admin.loginAsAdmin();
      await admin.expectAdminShell();
      await admin.openOutboundCampaigns();
      await outreach.expectAuthenticatedCampaignsChrome();
      await campaigns.openCampaignsList();
      await campaigns.expectListChrome();

      // 2. Add → unique predictive prefix name → security group → Create
      await campaigns.createCampaign(name);
      await expect(campaigns.campaignRow(name)).toBeVisible();

      // 3. Edit → Dialer → Dialer Type = Predictive
      await campaigns.openCampaignManager(name);
      await manager.selectDialerTypePredictive();
      expect(await manager.selectedDialerTypeLabel()).toBe('Predictive');

      // 4. Avaya Infinity queue + optional Opening Hours timezone + optional General caller ID
      await manager.selectInfinityQueue(queue1);
      expect(await manager.selectedInfinityQueueLabel()).toBe(queue1);

      if (timezone) {
        await manager.selectTimezone(timezone);
        expect(await manager.selectedTimezoneMatches(timezone)).toBeTruthy();
      }

      if (phoneNumber) {
        await manager.selectCallerId(phoneNumber);
        expect(await manager.selectedCallerIdMatches(phoneNumber)).toBeTruthy();
      }

      // 5. Save → Close → list Campaign Type reflects Predictive
      await campaigns.saveCampaignManager();
      await campaigns.closeCampaignManager();

      await campaigns.searchCampaign(name);
      await expect(campaigns.campaignRow(name)).toBeVisible();
      await expect(campaigns.campaignTypeCell(name)).toContainText(/Predictive/i);

      // 6. Reopen → Dialer + Infinity persist (no Start)
      await campaigns.openCampaignManager(name);
      await manager.openDialerTab();
      expect(await manager.selectedDialerTypeLabel()).toBe('Predictive');
      await manager.openInfinityTab();
      expect(await manager.selectedInfinityQueueLabel()).toBe(queue1);
      await campaigns.closeCampaignManager();
    },
  );

  test(
    '1.2 Predictive AMD / abandon announcement + Overall Attempts (G1.10) @regression',
    planMeta(
      PLAN,
      '1.2',
      'Predictive AMD / abandon announcement + Overall Attempts (G1.10)',
    ),
    async ({ page }, testInfo) => {
      const { queue1 } = predictiveAssumptions();
      const admin = new AdminShellPage(page);
      const outreach = new OutreachAdminFrame(page);
      const campaigns = new CampaignsPage(page, outreach);
      const manager = new CampaignManagerFrame(campaigns);

      await admin.loginAsAdmin();
      await admin.expectAdminShell();
      await admin.openOutboundCampaigns();
      await outreach.expectAuthenticatedCampaignsChrome();
      await campaigns.openCampaignsList();
      await campaigns.expectListChrome();

      // Preconditions: reuse 1.1 campaign when still listed; otherwise create inline
      let name = sharedPredictiveCampaignName;
      let reused = false;
      if (name) {
        const search = campaigns.searchInput();
        if (await search.isVisible().catch(() => false)) {
          await search.fill('');
          await search.fill(name);
        }
        reused = (await campaigns.campaignRow(name).count()) > 0;
        if (await search.isVisible().catch(() => false)) {
          await search.fill('');
        }
      }

      if (!name || !reused) {
        name = uniquePredictiveCampaignName();
        createdCampaignNames.push(name);
        sharedPredictiveCampaignName = name;
        await campaigns.createCampaign(name);
        await campaigns.openCampaignManager(name);
        await manager.selectDialerTypePredictive();
        await manager.selectInfinityQueue(queue1);
        await campaigns.saveCampaignManager();
        await campaigns.closeCampaignManager();
      }

      // 1. Open Campaign Manager → Dialer for automation Predictive campaign
      await campaigns.openCampaignManager(name);
      await manager.openDialerTab();
      expect(await manager.selectedDialerTypeLabel()).toBe('Predictive');

      const amdPresent = await manager.isAmdChromeVisible();
      const attemptsPresent = await manager.isOverallAttemptsVisible();

      // Soft path when AMD chrome absent (license) — still require Predictive selected
      if (!amdPresent && !attemptsPresent) {
        testInfo.annotations.push({
          type: 'note',
          description:
            'AMD / Overall Attempts chrome not visible — likely missing AMD licenses. ' +
            'Asserted Predictive dialer only (plan G1.10 soft-pass).',
        });
        expect(await manager.selectedDialerTypeLabel()).toBe('Predictive');
        await campaigns.closeCampaignManager();
        return;
      }

      let attemptsWritten: string | undefined;
      let amMessage: string | undefined;
      let abandonedMessage: string | undefined;

      // 2. If AMD controls present: enable AMD On (or equivalent)
      if (amdPresent) {
        await manager.enableAmdIfPresent();
      }

      // 3. Set Overall Attempts to lab-safe small integer when control exists
      if (attemptsPresent) {
        attemptsWritten = await manager.setOverallAttempts(LAB_SAFE_OVERALL_ATTEMPTS);
      }

      // 4. Message selects — first lab-provisioned option by pattern (never invent text)
      if (amdPresent) {
        amMessage = await manager.selectFirstProvisionedMessage('answerMachine');
        abandonedMessage = await manager.selectFirstProvisionedMessage('dialerAbandoned');
      }

      // 5. Advanced AMD analysis fields — leave defaults (read-only presence optional)
      // 6. Save → reopen Dialer — persistence
      await campaigns.saveCampaignManager();
      await campaigns.closeCampaignManager();

      await campaigns.openCampaignManager(name);
      await manager.openDialerTab();
      expect(await manager.selectedDialerTypeLabel()).toBe('Predictive');

      if (attemptsWritten !== undefined) {
        const persisted = await manager.readOverallAttempts();
        expect(persisted).toBe(attemptsWritten);
      }

      if (amMessage) {
        expect(await manager.selectedMessageLabel('answerMachine')).toBe(amMessage);
      }
      if (abandonedMessage) {
        expect(await manager.selectedMessageLabel('dialerAbandoned')).toBe(
          abandonedMessage,
        );
      }

      if (!amdPresent) {
        testInfo.annotations.push({
          type: 'note',
          description:
            'AMD chrome absent; Overall Attempts persistence asserted only (license soft-pass).',
        });
      }

      // Campaign not Started
      await campaigns.closeCampaignManager();
    },
  );
});
