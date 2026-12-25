// spec: specs/admin/timed-preview/campaign-administration.md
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
  timedPreviewAssumptions,
  timedPreviewCampaignNamePrefix,
  uniqueTimedPreviewCampaignName,
} from '../../helpers/axp-testdata';

const PLAN = 'specs/admin/timed-preview/campaign-administration.md';

/** Lab-safe Overall Attempts value for G1.8 Recall Rules (plan scenario 1.2). */
const LAB_SAFE_OVERALL_ATTEMPTS = 3;

const DIALER_TIMED_PREVIEW = 'Timed Preview';
const DIALER_TIMED_PREVIEW_RECALL =
  'Timed Preview - Using Dialer Recall Rules';

test.describe(`Plan: ${PLAN}`, () => {
  // Embed + create/edit iframe flows need more than the default 30s.
  // serial so suiteFailed is reliable in one worker (afterAll skips trash if any test failed).
  test.describe.configure({ timeout: 240_000, mode: 'serial' });

  /** Set in afterEach when a test failed or was interrupted — afterAll then no-ops. */
  let suiteFailed = false;
  /** Unique names created in this file for prefix trash. */
  const createdCampaignNames: string[] = [];
  /** Campaign from 1.1 reused by 1.2 when present. */
  let sharedTimedPreviewCampaignName: string | undefined;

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
    const prefix = timedPreviewCampaignNamePrefix();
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
      //    Do NOT delete Setup phone — suite shares Preview CLI when timed-preview phone unset.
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
        logPrefix: '[timed-preview campaign-admin afterAll]',
      });
    } finally {
      await page.close();
    }
  });

  test(
    '1.1 Create Timed Preview campaign + queue (G1.7) @regression @critical',
    planMeta(PLAN, '1.1', 'Create Timed Preview campaign + queue (G1.7)'),
    async ({ page }) => {
      const { queue1, phoneNumber, timezone } = timedPreviewAssumptions();
      const admin = new AdminShellPage(page);
      const outreach = new OutreachAdminFrame(page);
      const campaigns = new CampaignsPage(page, outreach);
      const manager = new CampaignManagerFrame(campaigns);
      const name = uniqueTimedPreviewCampaignName();
      createdCampaignNames.push(name);
      sharedTimedPreviewCampaignName = name;

      // 1. Login Admin → Campaigns — expected: authenticated list
      await admin.loginAsAdmin();
      await admin.expectAdminShell();
      await admin.openOutboundCampaigns();
      await outreach.expectAuthenticatedCampaignsChrome();
      await campaigns.openCampaignsList();
      await campaigns.expectListChrome();

      // 2. Add → unique name from timed-preview prefix → Security Group → Create
      await campaigns.createCampaign(name);
      await expect(campaigns.campaignRow(name)).toBeVisible();

      // 3. Edit → Dialer → Dialer Type = Timed Preview; Dial Rate fixed/read-only as 1 if shown
      await campaigns.openCampaignManager(name);
      await manager.selectDialerTypeTimedPreview();
      expect(await manager.selectedDialerTypeLabel()).toBe(DIALER_TIMED_PREVIEW);

      if (await manager.isDialRateVisible()) {
        const rate = await manager.readDialRate();
        expect(rate).toMatch(/^1(\.0+)?$/);
      }

      // 4. Target Number / Overall Attempts / Completed Outcome — leave lab-safe defaults
      //    (do not create new Outcomes). Soft-check Target Number presence only.
      const targetVisible = await manager
        .targetNumberControl()
        .isVisible({ timeout: 3_000 })
        .catch(() => false);
      if (targetVisible) {
        await expect(manager.targetNumberControl()).toBeVisible();
      }

      // 5. Opening Hours timezone + Avaya Infinity queue + optional General caller ID
      if (timezone) {
        await manager.selectTimezone(timezone);
        expect(await manager.selectedTimezoneMatches(timezone)).toBeTruthy();
      }

      await manager.selectInfinityQueue(queue1);
      expect(await manager.selectedInfinityQueueLabel()).toBe(queue1);

      if (phoneNumber) {
        await manager.selectCallerId(phoneNumber);
        expect(await manager.selectedCallerIdMatches(phoneNumber)).toBeTruthy();
      }

      // 6. Save → Close → list Campaign Type reflects Timed Preview
      await campaigns.saveCampaignManager();
      await campaigns.closeCampaignManager();

      await campaigns.searchCampaign(name);
      await expect(campaigns.campaignRow(name)).toBeVisible();
      await expect(campaigns.campaignTypeCell(name)).toContainText(/Timed Preview/i);

      // 7. Reopen Dialer + Infinity — type and queue persist (no Start)
      await campaigns.openCampaignManager(name);
      await manager.openDialerTab();
      expect(await manager.selectedDialerTypeLabel()).toBe(DIALER_TIMED_PREVIEW);
      await manager.openInfinityTab();
      expect(await manager.selectedInfinityQueueLabel()).toBe(queue1);
      await campaigns.closeCampaignManager();
    },
  );

  test(
    '1.2 Timed Preview with Dialer Recall Rules (G1.8) @regression',
    planMeta(PLAN, '1.2', 'Timed Preview with Dialer Recall Rules (G1.8)'),
    async ({ page }) => {
      const { queue1 } = timedPreviewAssumptions();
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
      let name = sharedTimedPreviewCampaignName;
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
        name = uniqueTimedPreviewCampaignName();
        createdCampaignNames.push(name);
        sharedTimedPreviewCampaignName = name;
        await campaigns.createCampaign(name);
        await campaigns.openCampaignManager(name);
        await manager.selectDialerTypeTimedPreview();
        await manager.selectInfinityQueue(queue1);
        await campaigns.saveCampaignManager();
        await campaigns.closeCampaignManager();
      }

      // 1. Open Campaign Manager → Dialer → Timed Preview - Using Dialer Recall Rules
      await campaigns.openCampaignManager(name);
      await manager.selectDialerTypeTimedPreviewRecallRules();
      expect(await manager.selectedDialerTypeLabel()).toBe(DIALER_TIMED_PREVIEW_RECALL);

      // Recall Rules / Dialer Outcome Settings section visible
      expect(await manager.isRecallRulesChromeVisible()).toBeTruthy();

      // 2. Optionally set Overall Attempts to a small lab-safe value
      let attemptsWritten: string | undefined;
      if (await manager.isOverallAttemptsVisible()) {
        attemptsWritten = await manager.setOverallAttempts(LAB_SAFE_OVERALL_ATTEMPTS);
      }

      // 3. Spot-check No Contact outcome recall chrome (No Answer / Busy / Answer Machine)
      expect(await manager.isRecallNoContactChromeVisible()).toBeTruthy();

      // 4. Map Infinity queue from env if not already → Save → reopen
      await manager.selectInfinityQueue(queue1);
      expect(await manager.selectedInfinityQueueLabel()).toBe(queue1);

      await campaigns.saveCampaignManager();
      await campaigns.closeCampaignManager();

      await campaigns.openCampaignManager(name);
      await manager.openDialerTab();
      expect(await manager.selectedDialerTypeLabel()).toBe(DIALER_TIMED_PREVIEW_RECALL);
      expect(await manager.isRecallRulesChromeVisible()).toBeTruthy();

      if (attemptsWritten !== undefined) {
        const persisted = await manager.readOverallAttempts();
        expect(persisted).toBe(attemptsWritten);
      }

      await manager.openInfinityTab();
      expect(await manager.selectedInfinityQueueLabel()).toBe(queue1);

      // Campaign not Started
      await campaigns.closeCampaignManager();
    },
  );
});
