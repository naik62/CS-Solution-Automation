// spec: specs/admin/preview/dialer-recall-rules.md
// seed: tests/seed.spec.ts
// page-objects: AdminShellPage, OutreachAdminFrame, CampaignsPage, CampaignManagerFrame

import { test, expect } from '@playwright/test';
import { AdminShellPage } from '../../../src/pages/admin/AdminShellPage';
import { OutreachAdminFrame } from '../../../src/pages/admin/OutreachAdminFrame';
import {
  CampaignManagerFrame,
  CampaignsPage,
} from '../../../src/pages/admin/CampaignsPage';
import { planMeta } from '../../helpers/axp-plan';
import {
  previewAssumptions,
  previewCampaignNamePrefix,
  uniquePreviewCampaignName,
} from '../../helpers/axp-testdata';

const PLAN = 'specs/admin/preview/dialer-recall-rules.md';

/** Lab-safe Overall Attempts value for G1.6 Recall Rules (plan scenario 1.1). */
const LAB_SAFE_OVERALL_ATTEMPTS = 3;

const DIALER_PREVIEW_RECALL = 'Preview - Using Dialer Recall Rules';

test.describe(`Plan: ${PLAN}`, () => {
  // Embed + create/edit iframe flows need more than the default 30s.
  // serial so suiteFailed is reliable in one worker (afterAll skips trash if any test failed).
  test.describe.configure({ timeout: 240_000, mode: 'serial' });

  /** Set in afterEach when a test failed or was interrupted — afterAll then no-ops. */
  let suiteFailed = false;
  /** Unique names created in this file for prefix trash. */
  const createdCampaignNames: string[] = [];

  test.afterEach(({}, testInfo) => {
    if (testInfo.status !== 'passed' && testInfo.status !== 'skipped') {
      suiteFailed = true;
    }
  });

  // Dataset purge then prefix-trash; never delete Setup phone (Preview canonical owns phone).
  test.afterAll(async ({ browser }) => {
    test.setTimeout(360_000);
    if (suiteFailed) {
      return;
    }
    const prefix = previewCampaignNamePrefix();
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

      // 1) Trash automation-named datasets while prefix campaigns still exist
      await campaigns.trashAutomationListDatasetsForPrefixCampaigns(prefix, {
        extraCampaignNames: createdCampaignNames,
      });

      // 2) Soft per-name trash, then sweep leftover prefix rows.
      //    Do NOT delete Setup phone — this thin delta does not own CLI cleanup.
      for (const name of createdCampaignNames) {
        await campaigns.trashCampaignIfPrefix(name, prefix);
      }
      await campaigns.trashAllCampaignsWithPrefix(prefix);
    } finally {
      await page.close();
    }
  });

  test(
    '1.1 Preview Dialer Type with Recall Rules (G1.6) @regression',
    planMeta(PLAN, '1.1', 'Preview Dialer Type with Recall Rules'),
    async ({ page }) => {
      const { queue1, timezone } = previewAssumptions();
      const admin = new AdminShellPage(page);
      const outreach = new OutreachAdminFrame(page);
      const campaigns = new CampaignsPage(page, outreach);
      const manager = new CampaignManagerFrame(campaigns);
      const name = uniquePreviewCampaignName();
      createdCampaignNames.push(name);

      // 1. Login Admin → Campaigns → Add disposable name → Create — expected: row visible
      await admin.loginAsAdmin();
      await admin.expectAdminShell();
      await admin.openOutboundCampaigns();
      await outreach.expectAuthenticatedCampaignsChrome();
      await campaigns.openCampaignsList();
      await campaigns.expectListChrome();

      await campaigns.createCampaign(name);
      await expect(campaigns.campaignRow(name)).toBeVisible();

      // 2. Edit → Dialer → Dialer Type = Preview - Using Dialer Recall Rules
      await campaigns.openCampaignManager(name);
      await manager.selectDialerTypePreviewRecallRules();
      expect(await manager.selectedDialerTypeLabel()).toBe(DIALER_PREVIEW_RECALL);

      // Dial Rate fixed 1 when shown; Recall Rules / Dialer Outcome Settings chrome visible
      if (await manager.isDialRateVisible()) {
        const rate = await manager.readDialRate();
        expect(rate).toMatch(/^1(\.0+)?$/);
      }
      expect(await manager.isRecallRulesChromeVisible()).toBeTruthy();

      // 3. Optionally set Overall Attempts to a small lab-safe value
      let attemptsWritten: string | undefined;
      if (await manager.isOverallAttemptsVisible()) {
        attemptsWritten = await manager.setOverallAttempts(LAB_SAFE_OVERALL_ATTEMPTS);
      }

      // 4. Spot-check recall rule rows for No Contact outcomes (labels as live)
      expect(await manager.isRecallNoContactChromeVisible()).toBeTruthy();

      // Optional Opening Hours timezone (plan env key)
      if (timezone) {
        await manager.selectTimezone(timezone);
        expect(await manager.selectedTimezoneMatches(timezone)).toBeTruthy();
      }

      // 5. Avaya Infinity → queue = AXP_PREVIEW_QUEUE1 → Save → Close
      //    (accept recycle confirm if shown for disposable — handled in saveCampaignManager)
      await manager.selectInfinityQueue(queue1);
      expect(await manager.selectedInfinityQueueLabel()).toBe(queue1);

      await campaigns.saveCampaignManager();
      await campaigns.closeCampaignManager();

      // 6. List + reopen Dialer — Campaign Type / Dialer Type + queue persist; no Start
      await campaigns.searchCampaign(name);
      await expect(campaigns.campaignRow(name)).toBeVisible();
      await expect(campaigns.campaignTypeCell(name)).toContainText(/Preview/i);
      await expect(campaigns.campaignTypeCell(name)).toContainText(/Recall/i);

      await campaigns.openCampaignManager(name);
      await manager.openDialerTab();
      expect(await manager.selectedDialerTypeLabel()).toBe(DIALER_PREVIEW_RECALL);
      expect(await manager.isRecallRulesChromeVisible()).toBeTruthy();

      if (attemptsWritten !== undefined) {
        const persisted = await manager.readOverallAttempts();
        expect(persisted).toBe(attemptsWritten);
      }

      await manager.openInfinityTab();
      expect(await manager.selectedInfinityQueueLabel()).toBe(queue1);

      await campaigns.closeCampaignManager();
    },
  );
});
