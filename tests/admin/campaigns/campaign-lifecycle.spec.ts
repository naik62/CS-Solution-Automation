// spec: specs/admin/campaigns/campaign-lifecycle.md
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

const PLAN = 'specs/admin/campaigns/campaign-lifecycle.md';

/** Documented partial-week window for G2.2 deepen (not the canonical 24×7 path). */
const PARTIAL_WEEK = {
  enabledDays: ['monday', 'wednesday', 'friday'] as const,
  start: '09:00',
  end: '17:00',
};

test.describe(`Plan: ${PLAN}`, () => {
  // serial so suiteFailed is reliable in one worker (afterAll skips trash if any failed).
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

  // Trash disposable campaigns if suite passed: LIST dataset (if any) → unmap #callerid
  // (via trashCampaignIfPrefix) → trash. Never delete Setup phone (canonical owns phone).
  test.afterAll(async ({ browser }) => {
    test.setTimeout(360_000);
    if (suiteFailed) {
      return;
    }
    if (createdCampaignNames.length === 0) return;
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

      for (const name of createdCampaignNames) {
        await campaigns
          .trashDatasetOnCampaignIfPresent(
            name,
            CampaignsPage.automationListDatasetName(name),
          )
          .catch(() => undefined);
        await campaigns.trashCampaignIfPrefix(name, prefix).catch(() => undefined);
      }
    } finally {
      await page.close();
    }
  });

  test(
    '1.1 Play then Pause disposable campaign — DEFERRED @regression',
    planMeta(PLAN, '1.1', 'Play then Pause disposable campaign'),
    async () => {
      test.skip(
        true,
        'Deferred (catalog G2.1 / G10.1): Start/Play without Pause ownership on shared lab',
      );
    },
  );

  test(
    '1.2 Opening Hours activation window config deepen @regression',
    planMeta(PLAN, '1.2', 'Opening Hours activation window config deepen'),
    async ({ page }) => {
      const { timezone } = previewAssumptions();
      const admin = new AdminShellPage(page);
      const outreach = new OutreachAdminFrame(page);
      const campaigns = new CampaignsPage(page, outreach);
      const manager = new CampaignManagerFrame(campaigns);
      const name = uniquePreviewCampaignName();
      createdCampaignNames.push(name);

      // 1. Login Admin → create disposable → Edit → Opening Hours
      await admin.loginAsAdmin();
      await admin.expectAdminShell();
      await admin.openOutboundCampaigns();
      await outreach.expectAuthenticatedCampaignsChrome();
      await campaigns.openCampaignsList();

      await campaigns.createCampaign(name);
      await campaigns.openCampaignManager(name);
      await manager.selectDialerTypePreview();
      await campaigns.saveCampaignManager();
      await campaigns.closeCampaignManager();

      await campaigns.openCampaignManager(name);
      await manager.openOpeningHoursTab();
      await expect(manager.timezoneSelect()).toBeVisible();

      // 2. Set Timezone = AXP_PREVIEW_TIMEZONE (#initiativetimezone)
      await manager.selectTimezone(timezone);
      expect(await manager.selectedTimezoneMatches(timezone)).toBeTruthy();

      // 3. Partial-week window: Mon/Wed/Fri 09:00–17:00; other days unticked
      //    (not the full 24h canonical path — G2.2 deepen)
      await manager.setOpeningHoursPartialWeek(PARTIAL_WEEK);
      expect(
        await manager.openingHoursPartialWeekConfigured(PARTIAL_WEEK),
      ).toBeTruthy();

      // 4. Save → reopen Opening Hours — timezone + day ticks + times persist
      await campaigns.saveCampaignManager();
      await campaigns.closeCampaignManager();

      await campaigns.openCampaignManager(name);
      await manager.openOpeningHoursTab();
      expect(await manager.selectedTimezoneMatches(timezone)).toBeTruthy();
      expect(
        await manager.openingHoursPartialWeekConfigured(PARTIAL_WEEK),
      ).toBeTruthy();
      await campaigns.closeCampaignManager();

      // 5. Do not Start/Play — config-only scenario (live clock-hit Start deferred)
    },
  );
});
