// spec: specs/admin/setup/kpi-manager.md
// seed: tests/seed.spec.ts
// page-objects: AdminShellPage, OutreachAdminFrame, KpiManagerPage, CampaignsPage

import { test, expect } from '@playwright/test';
import { AdminShellPage } from '../../../src/pages/admin/AdminShellPage';
import { OutreachAdminFrame } from '../../../src/pages/admin/OutreachAdminFrame';
import { KpiManagerPage } from '../../../src/pages/admin/KpiManagerPage';
import { CampaignsPage } from '../../../src/pages/admin/CampaignsPage';
import { planMeta } from '../../helpers/axp-plan';
import {
  previewCampaignNamePrefix,
  uniquePreviewCampaignName,
} from '../../helpers/axp-testdata';

const PLAN = 'specs/admin/setup/kpi-manager.md';

/** Disposable automation placeholders — not production targets. */
const DISPOSABLE_KPIS = {
  contactsPerHour: '11.11',
  completesPerHour: '22.22',
  conversionsPerHour: '33.33',
  conversionsPercent: '44.44',
};

test.describe(`Plan: ${PLAN}`, () => {
  test.describe.configure({ timeout: 240_000, mode: 'serial' });

  let suiteFailed = false;
  /** Disposable campaign created in 1.2 — trash in afterAll when suite passed. */
  let createdCampaignName: string | undefined;
  /** Set after 1.2 Save so afterAll can clear leftover KPI values. */
  let kpisNeedClear = false;

  test.afterEach(({}, testInfo) => {
    if (testInfo.status !== 'passed' && testInfo.status !== 'skipped') {
      suiteFailed = true;
    }
  });

  test.afterAll(async ({ browser }) => {
    test.setTimeout(360_000);
    if (suiteFailed) {
      return;
    }
    if (!createdCampaignName && !kpisNeedClear) {
      return;
    }

    const prefix = previewCampaignNamePrefix();
    const page = await browser.newPage();
    try {
      const admin = new AdminShellPage(page);
      const outreach = new OutreachAdminFrame(page);
      const kpis = new KpiManagerPage(page, outreach);
      const campaigns = new CampaignsPage(page, outreach);

      await admin.loginAsAdmin();
      await admin.expectAdminShell();
      await admin.openOutboundCampaigns();
      await outreach.expectAuthenticatedCampaignsChrome();

      if (kpisNeedClear && createdCampaignName) {
        await kpis.open();
        await kpis.searchCampaign(createdCampaignName);
        await kpis.clearAndSave(createdCampaignName).catch(() => undefined);
      }

      // Trash disposable campaign if created: unmap #callerid via trashCampaignIfPrefix
      // (CLI may have been mapped during KPI work). No Setup phone delete here.
      if (createdCampaignName) {
        await campaigns.openCampaignsList();
        await campaigns.expectListChrome();
        await campaigns
          .trashDatasetOnCampaignIfPresent(
            createdCampaignName,
            CampaignsPage.automationListDatasetName(createdCampaignName),
          )
          .catch(() => undefined);
        await campaigns
          .trashCampaignIfPrefix(createdCampaignName, prefix)
          .catch(() => undefined);
      }
    } finally {
      await page.close();
    }
  });

  test(
    '1.1 KPI Manager chrome (read-only) @regression',
    planMeta(PLAN, '1.1', 'KPI Manager chrome (read-only)'),
    async ({ page }) => {
      const admin = new AdminShellPage(page);
      const outreach = new OutreachAdminFrame(page);
      const kpis = new KpiManagerPage(page, outreach);

      // 1. Login Admin → Outbound embed → Setup → KPI Manager
      await admin.loginAsAdmin();
      await admin.expectAdminShell();
      await admin.openOutboundCampaigns();
      await outreach.expectAuthenticatedCampaignsChrome();
      await kpis.open();
      await expect(kpis.heading()).toBeVisible();

      // 2. Assert campaign list / KPI value fields chrome visible
      await expect(kpis.table()).toBeVisible();
      await expect(kpis.searchInput()).toBeVisible();
      await expect(kpis.columnHeader(/Campaign Name/i)).toBeVisible();
      await expect(kpis.columnHeader(/Contacts Per Hour/i)).toBeVisible();
      await expect(kpis.columnHeader(/Completes Per Hour/i)).toBeVisible();
      await expect(kpis.columnHeader(/Conversions Per Hour/i)).toBeVisible();
      await expect(kpis.columnHeader(/Conversions %/i)).toBeVisible();
      await expect(kpis.content().locator('input[type="number"]').first()).toBeVisible();

      // 3. Assert Save Campaign KPIs control present
      await expect(kpis.saveCampaignKpisButton().first()).toBeVisible();

      // 4. Assert Delete Campaign KPIs exists if present but do not click
      await expect(kpis.deleteCampaignKpisButton().first()).toBeVisible();

      // 5. Cancel / leave without Save — open Campaigns (no persistence change)
      await campaignsLeaveWithoutSave(outreach);

      await outreach.expectNoLoginInEmbed();
      await admin.expectNoKeycloakChallenge();
    },
  );

  test(
    '1.2 Set disposable campaign KPI values then clear/reset @regression',
    planMeta(PLAN, '1.2', 'Set disposable campaign KPI values then clear/reset'),
    async ({ page }) => {
      const admin = new AdminShellPage(page);
      const outreach = new OutreachAdminFrame(page);
      const kpis = new KpiManagerPage(page, outreach);
      const campaigns = new CampaignsPage(page, outreach);
      const name = uniquePreviewCampaignName();
      createdCampaignName = name;

      // 1. Login → create disposable campaign → Setup → KPI Manager → locate only that campaign
      await admin.loginAsAdmin();
      await admin.expectAdminShell();
      await admin.openOutboundCampaigns();
      await outreach.expectAuthenticatedCampaignsChrome();
      await campaigns.openCampaignsList();
      await campaigns.createCampaign(name);

      await kpis.open();
      await kpis.searchCampaign(name);
      await expect(kpis.campaignRow(name).first()).toBeVisible();
      await expect(kpis.rowSaveButton(name)).toBeVisible();
      await expect(kpis.rowDeleteButton(name)).toBeVisible();

      // Record prior values before edit
      const prior = await kpis.readKpis(name);

      // 2. Enter distinct disposable KPI values
      await kpis.fillKpis(name, DISPOSABLE_KPIS);

      // 3. Save Campaign KPIs (never Delete)
      await kpis.saveRow(name);
      kpisNeedClear = true;

      // 4. Leave and reopen KPI Manager → reselect same disposable campaign
      await campaigns.openCampaignsList();
      await campaigns.expectListChrome();
      await kpis.open();
      await kpis.searchCampaign(name);
      const persisted = await kpis.readKpis(name);
      expect(persisted).toEqual(DISPOSABLE_KPIS);

      // 5. Clear / reset same disposable campaign KPI fields → Save again
      // Prefer blank+savekpis over Delete. For new disposable campaigns prior is empty;
      // fill('') on type=number does not clear — clearAndSave uses DOM blanking.
      if (
        !prior.contactsPerHour &&
        !prior.completesPerHour &&
        !prior.conversionsPerHour &&
        !prior.conversionsPercent
      ) {
        await kpis.clearAndSave(name);
      } else {
        await kpis.fillKpis(name, prior);
        await kpis.saveRow(name);
      }

      await kpis.open();
      await kpis.searchCampaign(name);
      const cleared = await kpis.readKpis(name);
      expect(cleared).toEqual({
        contactsPerHour: prior.contactsPerHour,
        completesPerHour: prior.completesPerHour,
        conversionsPerHour: prior.conversionsPerHour,
        conversionsPercent: prior.conversionsPercent,
      });
      kpisNeedClear = false;

      // 6. Do not click Delete Campaign KPIs — assert control still present only
      await expect(kpis.rowDeleteButton(name)).toBeVisible();

      await outreach.expectNoLoginInEmbed();
      await admin.expectNoKeycloakChallenge();
    },
  );
});

async function campaignsLeaveWithoutSave(outreach: OutreachAdminFrame) {
  await outreach.openMenuLeaf({
    hrefPart: 'cs-campaigns.html',
  });
  await expect(outreach.shellTitleText(/Campaigns/i)).toBeVisible({ timeout: 30_000 });
}
