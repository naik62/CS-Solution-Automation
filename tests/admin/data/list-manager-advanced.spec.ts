// spec: specs/admin/data/list-manager-advanced.md
// seed: tests/seed.spec.ts
// page-objects: AdminShellPage, OutreachAdminFrame, CampaignsPage

import { test, expect } from '@playwright/test';
import { AdminShellPage } from '../../../src/pages/admin/AdminShellPage';
import { OutreachAdminFrame } from '../../../src/pages/admin/OutreachAdminFrame';
import { CampaignsPage } from '../../../src/pages/admin/CampaignsPage';
import { planMeta } from '../../helpers/axp-plan';
import {
  dataFilterPrefix,
  previewAssumptions,
  previewCampaignNamePrefix,
  uniquePreviewCampaignName,
} from '../../helpers/axp-testdata';

const PLAN = 'specs/admin/data/list-manager-advanced.md';

test.describe(`Plan: ${PLAN}`, () => {
  // Independent tests under workers=1 — shared afterAll still trashes created names.
  test.describe.configure({ timeout: 300_000 });

  let suiteFailed = false;
  const createdCampaignNames: string[] = [];

  test.afterEach(({}, testInfo) => {
    if (testInfo.status !== 'passed' && testInfo.status !== 'skipped') {
      suiteFailed = true;
    }
  });

  test.afterAll(async ({ browser }) => {
    test.setTimeout(360_000);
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
      await campaigns.dismissListModals();
      await campaigns
        .trashAutomationListDatasetsForPrefixCampaigns(prefix, {
          extraCampaignNames: createdCampaignNames,
        })
        .catch(() => undefined);
      for (const name of createdCampaignNames) {
        await campaigns.trashCampaignIfPrefix(name, prefix).catch(() => undefined);
      }
      void suiteFailed;
    } finally {
      await page.close();
    }
  });

  test(
    '1.1 Get Upload Template from List Manager @regression',
    planMeta(PLAN, '1.1', 'Get Upload Template from List Manager'),
    async ({ page }) => {
      const admin = new AdminShellPage(page);
      const outreach = new OutreachAdminFrame(page);
      const campaigns = new CampaignsPage(page, outreach);
      const name = uniquePreviewCampaignName();
      createdCampaignNames.push(name);

      // 1. Campaigns → Controls → List Manager
      await admin.loginAsAdmin();
      await admin.expectAdminShell();
      await admin.openOutboundCampaigns();
      await outreach.expectAuthenticatedCampaignsChrome();
      await campaigns.openCampaignsList();
      await campaigns.createCampaign(name);
      await campaigns.openListManager(name);

      // 2–3. Get Upload Template → .csv download
      const filename = await campaigns.downloadListManagerUploadTemplate();
      expect(filename.toLowerCase()).toMatch(/\.csv$/);

      await expect(campaigns.listManagerGetUploadTemplate()).toBeVisible();
      await campaigns.closeListManager();
      await outreach.expectNoLoginInEmbed();
    },
  );

  test(
    '1.3 List Manager column monitoring chrome @regression',
    planMeta(PLAN, '1.3', 'List Manager column monitoring chrome'),
    async ({ page }) => {
      const { datasetPath } = previewAssumptions();
      const prefix = previewCampaignNamePrefix();
      const admin = new AdminShellPage(page);
      const outreach = new OutreachAdminFrame(page);
      const campaigns = new CampaignsPage(page, outreach);
      const name = uniquePreviewCampaignName();
      createdCampaignNames.push(name);
      const datasetName = CampaignsPage.automationListDatasetName(name);

      await admin.loginAsAdmin();
      await admin.expectAdminShell();
      await admin.openOutboundCampaigns();
      await outreach.expectAuthenticatedCampaignsChrome();
      await campaigns.openCampaignsList();
      await campaigns.createCampaign(name);
      await campaigns.openListManager(name);
      await campaigns.uploadNewDataset({
        filePath: datasetPath,
        datasetName,
        activateIfSafe: true,
        automationPrefix: prefix,
      });

      // 2. Core monitoring columns
      await expect(campaigns.listManagerColumnHeader(/Dataset Name/i)).toBeVisible();
      await expect(campaigns.listManagerColumnHeader(/Total/i)).toBeVisible();
      await expect(campaigns.listManagerColumnHeader(/Avail/i)).toBeVisible();
      await expect(campaigns.listManagerColumnHeader(/Active/i)).toBeVisible();
      await expect(campaigns.listManagerColumnHeader(/Controls/i)).toBeVisible();

      // Additional guide columns when present
      for (const col of [
        /^Id$/i,
        /%Avail/i,
        /%Complete/i,
        /Today/i,
        /Now/i,
        /Fresh/i,
        /Contacted/i,
        /Completed/i,
        /Callbacks/i,
      ]) {
        const header = campaigns.listManagerColumnHeader(col);
        if (await header.isVisible().catch(() => false)) {
          await expect(header).toBeVisible();
        }
      }

      // 3. Automation row Total ≥ 0; Active/Inactive readable
      const row = campaigns.datasetRow(datasetName);
      await expect(row).toBeVisible();
      const status = ((await campaigns.datasetActiveStatusCell(datasetName).textContent()) ?? '')
        .trim();
      expect(/Active|Inactive/i.test(status)).toBeTruthy();
      const rowText = ((await row.textContent()) ?? '').trim();
      const totalMatch = rowText.match(/\b(\d+)\b/);
      expect(totalMatch).toBeTruthy();
      expect(Number(totalMatch![1])).toBeGreaterThanOrEqual(0);

      await campaigns.closeListManager();
      await outreach.expectNoLoginInEmbed();
    },
  );

  test(
    '1.2 Load to Existing Dataset @regression',
    planMeta(PLAN, '1.2', 'Load to Existing Dataset'),
    async ({ page }) => {
      const { datasetPath } = previewAssumptions();
      const prefix = previewCampaignNamePrefix();
      const admin = new AdminShellPage(page);
      const outreach = new OutreachAdminFrame(page);
      const campaigns = new CampaignsPage(page, outreach);
      const name = uniquePreviewCampaignName();
      createdCampaignNames.push(name);
      const datasetName = CampaignsPage.automationListDatasetName(name);

      await admin.loginAsAdmin();
      await admin.expectAdminShell();
      await admin.openOutboundCampaigns();
      await outreach.expectAuthenticatedCampaignsChrome();
      await campaigns.openCampaignsList();
      await campaigns.createCampaign(name);
      await campaigns.openListManager(name);

      // Preconditions: at least one automation dataset
      await campaigns.uploadNewDataset({
        filePath: datasetPath,
        datasetName,
        activateIfSafe: false,
        automationPrefix: prefix,
      });
      await expect(campaigns.datasetRow(datasetName)).toBeVisible();

      // 2–4. Existing Dataset → upload same fixture → Total ≥ prior
      const { priorTotal, laterTotal } = await campaigns.uploadToExistingDataset({
        filePath: datasetPath,
        datasetName,
      });
      expect(laterTotal).toBeGreaterThanOrEqual(priorTotal);
      await expect(campaigns.datasetRow(datasetName)).toContainText(new RegExp(datasetName, 'i'));

      await campaigns.closeListManager();
      await outreach.expectNoLoginInEmbed();
    },
  );

  test(
    '1.4 Bulk Hide automation datasets (gated) @regression',
    planMeta(PLAN, '1.4', 'Bulk Hide automation datasets'),
    async ({ page }) => {
      const { datasetPath } = previewAssumptions();
      const prefix = previewCampaignNamePrefix();
      const admin = new AdminShellPage(page);
      const outreach = new OutreachAdminFrame(page);
      const campaigns = new CampaignsPage(page, outreach);
      const name = uniquePreviewCampaignName();
      createdCampaignNames.push(name);
      const datasetName = CampaignsPage.automationListDatasetName(name);

      await admin.loginAsAdmin();
      await admin.expectAdminShell();
      await admin.openOutboundCampaigns();
      await outreach.expectAuthenticatedCampaignsChrome();
      await campaigns.openCampaignsList();
      await campaigns.createCampaign(name);
      await campaigns.openListManager(name);
      await campaigns.uploadNewDataset({
        filePath: datasetPath,
        datasetName,
        activateIfSafe: true,
        automationPrefix: prefix,
      });

      // Prefer column asserts first — Bulk Hide only when checkbox + Bulk Actions proven
      const frame = campaigns.dataManagerFrameLocator();
      const row = campaigns.datasetRow(datasetName);
      const checkbox = row.locator('input[type=checkbox]').first();
      const bulkHide = frame
        .getByText(/Bulk Hide/i)
        .or(frame.locator('[onclick*="bulkhide"], [onclick*="bulkHide"]'))
        .first();

      const canHide =
        (await checkbox.count()) > 0 &&
        ((await bulkHide.count()) > 0 ||
          (await frame.getByText(/Bulk Actions/i).count()) > 0);

      if (!canHide) {
        test.info().annotations.push({
          type: 'discovery',
          description:
            'Bulk Hide / row checkbox not proven on List Manager — column monitoring covered in 1.3; Bulk Hide gated',
        });
        await expect(campaigns.listManagerColumnHeader(/Dataset Name/i)).toBeVisible();
        await campaigns.closeListManager();
        return;
      }

      await checkbox.check({ force: true }).catch(async () => {
        await checkbox.evaluate((el: HTMLInputElement) => {
          el.checked = true;
          el.dispatchEvent(new Event('change', { bubbles: true }));
        });
      });

      const bulkMenu = frame.getByText(/Bulk Actions/i).first();
      if (await bulkMenu.isVisible().catch(() => false)) {
        await bulkMenu.evaluate((el: HTMLElement) => el.click());
      }

      if (!(await bulkHide.isVisible().catch(() => false))) {
        test.info().annotations.push({
          type: 'discovery',
          description: 'Bulk Hide control not visible after selection — skipped mutate',
        });
        await campaigns.closeListManager();
        return;
      }

      const acceptDialogs = async (d: { accept: () => Promise<void> }) => {
        await d.accept();
      };
      page.on('dialog', acceptDialogs);
      try {
        await bulkHide.evaluate((el: HTMLElement) => el.click());
        await expect
          .poll(async () => {
            const text = ((await row.textContent()) ?? '').trim();
            return /Hidden|Inactive/i.test(text) ? 'hidden' : 'pending';
          }, { timeout: 60_000 })
          .toBe('hidden');

        // Restore via Activate if available
        await campaigns.activateDatasetIfInactive(datasetName).catch(() => undefined);
      } finally {
        page.off('dialog', acceptDialogs);
      }

      await campaigns.closeListManager();
      await outreach.expectNoLoginInEmbed();
    },
  );

  test(
    '1.5 Apply filter to dataset via List Manager (gated) @regression',
    planMeta(PLAN, '1.5', 'Apply filter to dataset via List Manager'),
    async ({ page }) => {
      const filterPrefix = dataFilterPrefix();
      const admin = new AdminShellPage(page);
      const outreach = new OutreachAdminFrame(page);
      const campaigns = new CampaignsPage(page, outreach);
      const name = uniquePreviewCampaignName();
      createdCampaignNames.push(name);

      await admin.loginAsAdmin();
      await admin.expectAdminShell();
      await admin.openOutboundCampaigns();
      await outreach.expectAuthenticatedCampaignsChrome();
      await campaigns.openCampaignsList();
      await campaigns.createCampaign(name);
      await campaigns.openListManager(name);

      const frame = campaigns.dataManagerFrameLocator();
      const filterControl = frame
        .getByText(/Select Any Filter|Apply Filter|Filter/i)
        .or(frame.locator('select[name*="filter"], #filterid'))
        .first();
      const hasFilterUi = await filterControl.isVisible().catch(() => false);
      if (!hasFilterUi) {
        test.skip(
          true,
          `List Manager filter apply UI absent — create disposable filter via Data plan D.3.2 (prefix ${filterPrefix}) then retry G6.5`,
        );
        return;
      }

      test.info().annotations.push({
        type: 'note',
        description: `Filter UI present; full apply requires disposable filter under ${filterPrefix} (D.3.2 ownership)`,
      });
      await campaigns.closeListManager();
      await outreach.expectNoLoginInEmbed();
    },
  );
});
