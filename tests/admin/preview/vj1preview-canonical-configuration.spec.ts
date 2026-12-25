// spec: specs/admin/preview/vj1preview-canonical-configuration.md
// seed: tests/seed.spec.ts
// page-objects: AdminShellPage, OutreachAdminFrame, CampaignsPage, CampaignManagerFrame, SetupSettingsPage

import { test, expect } from '@playwright/test';
import { AdminShellPage } from '../../../src/pages/admin/AdminShellPage';
import { OutreachAdminFrame } from '../../../src/pages/admin/OutreachAdminFrame';
import {
  CampaignManagerFrame,
  CampaignsPage,
  SetupSettingsPage,
} from '../../../src/pages/admin/CampaignsPage';
import {
  deletePhoneAfterClearingPwBlockers,
  trashAllLegacyAutomationPrefixes,
} from '../../helpers/axp-lab-cleanup';
import { planMeta } from '../../helpers/axp-plan';
import {
  previewAssumptions,
  previewCampaignNamePrefix,
} from '../../helpers/axp-testdata';

const PLAN = 'specs/admin/preview/vj1preview-canonical-configuration.md';

test.describe(`Plan: ${PLAN}`, () => {
  test.describe.configure({ timeout: 360_000, mode: 'serial' });

  /**
   * File-level cleanup runs only if every test in this plan passed.
   * Order: Trash Dataset (datasetUploadName) → unmap+trash canonical (+ prefix
   * sweep) → Setup phone delete last.
   */
  let suiteFailed = false;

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
    const {
      canonicalCampaignName: canonical,
      phoneNumber,
      datasetUploadName,
    } = previewAssumptions();
    const page = await browser.newPage();
    try {
      const admin = new AdminShellPage(page);
      const outreach = new OutreachAdminFrame(page);
      const campaigns = new CampaignsPage(page, outreach);
      const setup = new SetupSettingsPage(page, outreach);

      await admin.loginAsAdmin();
      await admin.expectAdminShell();
      await admin.openOutboundCampaigns();
      await outreach.expectAuthenticatedCampaignsChrome();
      await campaigns.openCampaignsList();

      // 1) Trash Dataset first while canonical campaign still exists (absent = no-op)
      await campaigns.trashDatasetOnCampaignIfPresent(canonical, datasetUploadName);

      // 2) Exact-name canonical: unmap Caller ID then trash.
      //    If the row is already gone but trashcli still reports ghost `inuse`,
      //    recreate the same name so we can clear `#callerid` and trash cleanly.
      //    Soft-catch recreate — prefix trash from sibling suites can race create.
      if ((await campaigns.campaignRow(canonical).count()) === 0) {
        await campaigns.createCampaign(canonical).catch((err) => {
          console.warn(
            `[canonical afterAll] recreate "${canonical}" failed (continuing trash): ${String(err).slice(0, 200)}`,
          );
        });
      }
      await campaigns.trashCampaignByExactName(canonical).catch(() => undefined);
      const search = campaigns.searchInput();
      if (await search.isVisible().catch(() => false)) {
        await search.fill('');
      }
      await expect(campaigns.campaignRow(canonical)).toHaveCount(0, { timeout: 60_000 });

      // 2b) Safety sweep all known automation prefixes (datasets + unmap+trash).
      await trashAllLegacyAutomationPrefixes(campaigns, {
        logPrefix: '[canonical afterAll]',
      });

      // 3) Phone delete last. Ghost `inuse` → recreate missing PW* → unmap → trash → retry once.
      //    Soft-catch so a green 1.1/1.2 body is not failed by unrelated lab pollution.
      try {
        await deletePhoneAfterClearingPwBlockers(campaigns, setup, phoneNumber, {
          logPrefix: '[canonical afterAll]',
        });
      } catch (err) {
        console.warn(
          `[canonical afterAll] phone delete failed: ${String(err).slice(0, 220)}`,
        );
      }
    } finally {
      await page.close();
    }
  });

  test(
    '1.1 Canonical Preview campaign leftover-trash (setup), recreate, configure, and verify @smoke @regression @critical',
    planMeta(
      PLAN,
      '1.1',
      'Canonical Preview campaign leftover-trash (setup), recreate, configure, and verify',
    ),
    async ({ page }) => {
      const assumptions = previewAssumptions();
      const {
        canonicalCampaignName: canonical,
        queue1,
        timezone,
        phoneNumber,
        datasetPath,
        datasetUploadName,
      } = assumptions;

      expect(canonical.length).toBeGreaterThan(0);

      const admin = new AdminShellPage(page);
      const outreach = new OutreachAdminFrame(page);
      const campaigns = new CampaignsPage(page, outreach);
      const manager = new CampaignManagerFrame(campaigns);
      const setup = new SetupSettingsPage(page, outreach);

      // 1. Login Admin and open Outbound Campaigns → Campaigns list
      await admin.loginAsAdmin();
      await admin.expectAdminShell();
      await admin.openOutboundCampaigns();
      await outreach.expectAuthenticatedCampaignsChrome();
      await campaigns.openCampaignsList();
      await campaigns.expectListChrome();

      // 3–5. Pre-create leftover trash (setup only): exact canonical name at start, not teardown
      await campaigns.trashCampaignByExactName(canonical);

      // 6–7. Create with resolved canonical name (env or PW Auto Canon <stamp>; not uniquePreviewCampaignName)
      await campaigns.createCampaign(canonical);
      await expect(campaigns.campaignRow(canonical)).toBeVisible();
      const listName = await campaigns.readCampaignRowDisplayName(canonical);
      expect(CampaignsPage.isExactCanonicalTrashTarget(listName, canonical)).toBeTruthy();

      // 8. Edit → Dialer Preview (recycle confirm handled on Save)
      await campaigns.openCampaignManager(canonical);
      await manager.selectDialerTypePreview();

      // 9. Opening Hours → timezone + 7-day 00:00–23:59
      await manager.selectTimezone(timezone);
      await manager.setOpeningHours24x7();

      // 10. Save Campaign Manager
      await campaigns.saveCampaignManager();
      await campaigns.closeCampaignManager();

      // 11. Setup → Campaign Settings → ensure env phone present
      await setup.openCampaignSettings();
      await setup.ensurePhoneNumber(phoneNumber);

      // 12–13. Re-open Edit → General `#callerid` + Infinity queue1 (CLI Rotation out of scope)
      await admin.openOutboundCampaigns();
      await campaigns.openCampaignsList();
      await expect(campaigns.addButton()).toBeVisible({ timeout: 30_000 });
      await campaigns.openCampaignManager(canonical);
      await manager.selectCallerId(phoneNumber);
      await manager.selectInfinityQueue(queue1);
      expect(await manager.selectedInfinityQueueLabel()).toBe(queue1);

      // 14. Save — Close
      await campaigns.saveCampaignManager();
      await campaigns.closeCampaignManager();

      // 15–16. List Manager → upload fixture → Activate canonical dataset name
      await campaigns.openListManager(canonical);
      const { activated } = await campaigns.uploadNewDataset({
        filePath: datasetPath,
        datasetName: datasetUploadName,
        activateIfSafe: false,
      });
      expect(activated).toBe(false);
      await campaigns.activateDatasetByName(datasetUploadName);
      await campaigns.closeListManager();

      // 18. Reopen Edit — verify Dialer, Opening Hours, Infinity, General, CLI
      await campaigns.searchCampaign(canonical);
      await expect(campaigns.campaignTypeCell(canonical)).toContainText(/Preview/i);
      await campaigns.openCampaignManager(canonical);

      await manager.openDialerTab();
      expect(await manager.selectedDialerTypeLabel()).toBe('Preview');

      await manager.openOpeningHoursTab();
      expect(await manager.selectedTimezoneMatches(timezone)).toBeTruthy();
      expect(await manager.openingHours24x7Configured()).toBeTruthy();

      await manager.openInfinityTab();
      expect(await manager.selectedInfinityQueueLabel()).toBe(queue1);

      await manager.openGeneralTab();
      expect(await manager.selectedCallerIdMatches(phoneNumber)).toBeTruthy();
      await campaigns.closeCampaignManager();

      // 19. List Manager — automation dataset (AXP_PREVIEW_DATASET_UPLOAD_NAME / PW Auto Data <stamp>) Active; do not Start
      await campaigns.openListManager(canonical);
      await expect(campaigns.datasetRow(datasetUploadName)).toBeVisible();
      await expect(campaigns.datasetRow(datasetUploadName)).toContainText(/Active/i);
      await campaigns.closeListManager();
      // 20. Do not trash campaign or delete Setup phone inside 1.1 — suite afterAll after 1.1 and 1.2 pass
    },
  );

  test(
    '1.2 Negative guard: refuse trash on non-canonical names @regression',
    planMeta(PLAN, '1.2', 'Negative guard: refuse trash on non-canonical names'),
    async ({ page }) => {
      const { canonicalCampaignName: canonical } = previewAssumptions();
      const automationPrefix = previewCampaignNamePrefix();

      const admin = new AdminShellPage(page);
      const outreach = new OutreachAdminFrame(page);
      const campaigns = new CampaignsPage(page, outreach);

      await admin.loginAsAdmin();
      await admin.expectAdminShell();
      await admin.openOutboundCampaigns();
      await outreach.expectAuthenticatedCampaignsChrome();
      await campaigns.openCampaignsList();

      // 2. POM guard: never trash unless Name is exact canonical match
      const fakeAutomation = `${automationPrefix} 20990101120000`.toUpperCase();
      expect(() =>
        campaigns.assertTrashAllowedForCanonical(fakeAutomation, canonical),
      ).toThrow(/Refusing trash/i);
      expect(() =>
        campaigns.assertTrashAllowedForCanonical(`${canonical} EXTRA`, canonical),
      ).toThrow(/Refusing trash/i);

      const length = campaigns.list().locator('select[name="initiativestable_length"]');
      if (await length.isVisible().catch(() => false)) {
        await length.selectOption('100').catch(() => undefined);
      }

      // Optional: any live row whose Name ≠ canonical must remain (no Trash click)
      const rows = campaigns.list().locator('#initiativestable tbody tr');
      const count = await rows.count();
      let nonCanonicalName: string | undefined;

      for (let i = 0; i < count; i++) {
        const row = rows.nth(i);
        const cellText = CampaignsPage.normalizeCampaignListName(
          (await row.locator('td').first().textContent()) ?? '',
        );
        if (!cellText) continue;
        if (!CampaignsPage.isExactCanonicalTrashTarget(cellText, canonical)) {
          nonCanonicalName = cellText;
          break;
        }
      }

      if (nonCanonicalName) {
        expect(() =>
          campaigns.assertTrashAllowedForCanonical(nonCanonicalName!, canonical),
        ).toThrow(/Refusing trash/i);
        const search = campaigns.searchInput();
        if (await search.isVisible().catch(() => false)) {
          await search.fill('');
        }
        await expect(campaigns.campaignRow(nonCanonicalName)).toBeVisible();
      }
    },
  );
});