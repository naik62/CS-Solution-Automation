// spec: specs/admin/preview/campaign-administration.md
// seed: tests/seed.spec.ts
// page-objects: AdminShellPage, OutreachAdminFrame, CampaignsPage, CampaignManagerFrame, SetupSettingsPage

import { test, expect } from '@playwright/test';
import { AdminShellPage } from '../../../src/pages/admin/AdminShellPage';
import { OutreachAdminFrame } from '../../../src/pages/admin/OutreachAdminFrame';
import {
  CampaignManagerFrame,
  CampaignsPage,
  SetupSettingsPage,
  phoneDigits,
} from '../../../src/pages/admin/CampaignsPage';
import { trashAllLegacyAutomationPrefixes } from '../../helpers/axp-lab-cleanup';
import { planMeta } from '../../helpers/axp-plan';
import {
  previewAssumptions,
  previewCampaignNamePrefix,
  uniquePreviewCampaignName,
} from '../../helpers/axp-testdata';

const PLAN = 'specs/admin/preview/campaign-administration.md';

test.describe(`Plan: ${PLAN}`, () => {
  // Embed + create/edit iframe flows need more than the default 30s.
  // serial so suiteFailed is reliable in one worker (afterAll skips trash if any test failed).
  test.describe.configure({ timeout: 240_000, mode: 'serial' });

  /** Set in afterEach when a test failed or was interrupted — afterAll then no-ops. */
  let suiteFailed = false;
  /** Unique names created in this file (1.2, 1.3, 1.4, 2.1, 2.3, 2.4) for prefix trash. */
  const createdCampaignNames: string[] = [];

  test.afterEach(({}, testInfo) => {
    if (testInfo.status !== 'passed' && testInfo.status !== 'skipped') {
      suiteFailed = true;
    }
  });

  // Dataset purge then prefix-trash; never delete Setup phone here (canonical owns phone).
  test.afterAll(async ({ browser }) => {
    // Prefix sweep of leftovers can take several minutes on a polluted lab list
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

      // 1) Soft per-name trash for campaigns created in this file (unmap first).
      //    Phone delete is intentionally not here — canonical afterAll owns it last.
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
        logPrefix: '[preview campaign-admin afterAll]',
      });
    } finally {
      await page.close();
    }
  });

  test(
    '1.1 Open Campaigns in ContactSPACE Admin (embed) @smoke @critical',
    planMeta(PLAN, '1.1', 'Open Campaigns in ContactSPACE Admin (embed)'),
    async ({ page }) => {
      const admin = new AdminShellPage(page);
      const outreach = new OutreachAdminFrame(page);
      const campaigns = new CampaignsPage(page, outreach);

      // 1. Login Admin — expected: Core Config shell, no Keycloak realm URL
      await admin.loginAsAdmin();
      await admin.expectAdminShell();

      // 2. Open Outbound Campaigns — expected: parent URL contains app-outbound; Outreach iframe present
      await admin.openOutboundCampaigns();
      await expect(page).toHaveURL(/\/app\/core-config-ui\/app-outbound/);

      // 3. Assert authenticated Campaigns chrome — expected: no login fields in embed
      await outreach.expectAuthenticatedCampaignsChrome();

      // 4. Ensure Campaigns list — expected: Add + table headers Name / Campaign Type / Status / Controls
      await campaigns.openCampaignsList();
      await campaigns.expectListChrome();
      await outreach.expectNoLoginInEmbed();
    },
  );

  test(
    '1.2 Create Preview campaign (name, security group, Dialer Type) @smoke @regression @critical',
    planMeta(PLAN, '1.2', 'Create Preview campaign (name, security group, Dialer Type)'),
    async ({ page }) => {
      const admin = new AdminShellPage(page);
      const outreach = new OutreachAdminFrame(page);
      const campaigns = new CampaignsPage(page, outreach);
      const manager = new CampaignManagerFrame(campaigns);
      const name = uniquePreviewCampaignName();
      createdCampaignNames.push(name);

      await admin.loginAsAdmin();
      await admin.expectAdminShell();
      await admin.openOutboundCampaigns();
      await outreach.expectAuthenticatedCampaignsChrome();
      await campaigns.openCampaignsList();

      // 1–4. Add → unique name → security group → Create — expected: row with Name appears
      await campaigns.createCampaign(name);
      await expect(campaigns.campaignRow(name)).toBeVisible();

      // 5. Edit → Campaign Manager iframe
      await campaigns.openCampaignManager(name);

      // 6–7. Dialer tab → Dialer Type = Preview (plain Preview, not Recall Rules)
      await manager.selectDialerTypePreview();

      // 8. Save Campaign Manager — expected: completes without treating Close-without-Save as success
      await campaigns.saveCampaignManager();
      await campaigns.closeCampaignManager();

      // List Campaign Type is a Preview variant (may still say Recall Rules until list refresh);
      // authoritative check: reopen Dialer → still plain Preview
      await campaigns.searchCampaign(name);
      await expect(campaigns.campaignTypeCell(name)).toContainText(/Preview/i);
      await expect(campaigns.campaignTypeCell(name)).not.toContainText(/Predictive/i);
      await campaigns.openCampaignManager(name);
      await manager.openDialerTab();
      expect(await manager.selectedDialerTypeLabel()).toBe('Preview');
      await campaigns.closeCampaignManager();
    },
  );

  test(
    '1.3 Avaya Infinity integration — associate AXP_PREVIEW_QUEUE1 @smoke @regression @critical',
    planMeta(PLAN, '1.3', 'Avaya Infinity integration — associate AXP_PREVIEW_QUEUE1'),
    async ({ page }) => {
      const { queue1 } = previewAssumptions();
      const admin = new AdminShellPage(page);
      const outreach = new OutreachAdminFrame(page);
      const campaigns = new CampaignsPage(page, outreach);
      const manager = new CampaignManagerFrame(campaigns);
      const name = uniquePreviewCampaignName();
      createdCampaignNames.push(name);

      await admin.loginAsAdmin();
      await admin.expectAdminShell();
      await admin.openOutboundCampaigns();
      await outreach.expectAuthenticatedCampaignsChrome();
      await campaigns.openCampaignsList();

      // Preconditions: dedicated unique Preview campaign for this run
      await campaigns.createCampaign(name);
      await campaigns.openCampaignManager(name);
      await manager.selectDialerTypePreview();
      await campaigns.saveCampaignManager();
      await campaigns.closeCampaignManager();

      // 1–2. Locate row → Edit → Campaign Manager
      await campaigns.openCampaignManager(name);

      // 3–4. Avaya Infinity → #InfinityQueueId = AXP_PREVIEW_QUEUE1 (not queue2)
      await manager.selectInfinityQueue(queue1);
      expect(await manager.selectedInfinityQueueLabel()).toBe(queue1);

      // 5. Save
      await campaigns.saveCampaignManager();
      await campaigns.closeCampaignManager();

      // 6. Re-open Edit → Avaya Infinity — expected: still queue1
      await campaigns.openCampaignManager(name);
      await manager.openInfinityTab();
      expect(await manager.selectedInfinityQueueLabel()).toBe(queue1);
      await campaigns.closeCampaignManager();
    },
  );

  test(
    '1.4 Persist, list presence, and reopen Preview configuration @regression @critical',
    planMeta(PLAN, '1.4', 'Persist, list presence, and reopen Preview configuration'),
    async ({ page }) => {
      const { queue1 } = previewAssumptions();
      const admin = new AdminShellPage(page);
      const outreach = new OutreachAdminFrame(page);
      const campaigns = new CampaignsPage(page, outreach);
      const manager = new CampaignManagerFrame(campaigns);
      const name = uniquePreviewCampaignName();
      createdCampaignNames.push(name);

      await admin.loginAsAdmin();
      await admin.expectAdminShell();
      await admin.openOutboundCampaigns();
      await outreach.expectAuthenticatedCampaignsChrome();
      await campaigns.openCampaignsList();

      // 1. Create + Dialer Preview + Infinity queue1 + Save
      await campaigns.createCampaign(name);
      await campaigns.openCampaignManager(name);
      await manager.selectDialerTypePreview();
      await manager.selectInfinityQueue(queue1);
      await campaigns.saveCampaignManager();
      await campaigns.closeCampaignManager();

      // 2. List: unique name present; Campaign Type reflects Preview
      await campaigns.searchCampaign(name);
      await expect(campaigns.campaignRow(name)).toBeVisible();
      await expect(campaigns.campaignTypeCell(name)).toContainText(/Preview/i);

      // 3–5. Reopen Edit → Dialer Preview + Infinity queue1 still set
      await campaigns.openCampaignManager(name);
      await manager.openDialerTab();
      expect(await manager.selectedDialerTypeLabel()).toBe('Preview');
      await manager.openInfinityTab();
      expect(await manager.selectedInfinityQueueLabel()).toBe(queue1);
      await campaigns.closeCampaignManager();

      // 6. Persist/reopen only — do not trash campaign or delete Setup phone in 1.4
    },
  );

  test(
    '2.1 Set campaign Timezone from AXP_PREVIEW_TIMEZONE @smoke @regression @critical',
    planMeta(PLAN, '2.1', 'Set campaign Timezone from AXP_PREVIEW_TIMEZONE'),
    async ({ page }) => {
      const { timezone } = previewAssumptions();
      const admin = new AdminShellPage(page);
      const outreach = new OutreachAdminFrame(page);
      const campaigns = new CampaignsPage(page, outreach);
      const manager = new CampaignManagerFrame(campaigns);
      const name = uniquePreviewCampaignName();
      createdCampaignNames.push(name);

      await admin.loginAsAdmin();
      await admin.expectAdminShell();
      await admin.openOutboundCampaigns();
      await outreach.expectAuthenticatedCampaignsChrome();
      await campaigns.openCampaignsList();

      // Preconditions: unique Preview campaign (create + Dialer Preview as in 1.2)
      await campaigns.createCampaign(name);
      await campaigns.openCampaignManager(name);
      await manager.selectDialerTypePreview();
      await campaigns.saveCampaignManager();
      await campaigns.closeCampaignManager();

      // 1–2. Edit → Opening Hours — Timezone #initiativetimezone (NOT Setup #seltimezone)
      await campaigns.openCampaignManager(name);
      await manager.openOpeningHoursTab();
      await expect(manager.timezoneSelect()).toBeVisible();

      // 3. Select AXP_PREVIEW_TIMEZONE
      await manager.selectTimezone(timezone);
      expect(await manager.selectedTimezoneMatches(timezone)).toBeTruthy();

      // 4. Save Campaign Manager
      await campaigns.saveCampaignManager();
      await campaigns.closeCampaignManager();

      // 5. Re-open Edit → Opening Hours — still matches timezone
      await campaigns.openCampaignManager(name);
      await manager.openOpeningHoursTab();
      expect(await manager.selectedTimezoneMatches(timezone)).toBeTruthy();
      await campaigns.closeCampaignManager();
      // 6. Do not trash this unique campaign mid-test — file afterAll prefix-trashes if all passed
    },
  );

  test(
    '2.2 Add phone number under Setup → Campaign Settings @smoke @regression @critical',
    planMeta(PLAN, '2.2', 'Add phone number under Setup → Campaign Settings'),
    async ({ page }) => {
      const { phoneNumber } = previewAssumptions();
      const admin = new AdminShellPage(page);
      const outreach = new OutreachAdminFrame(page);
      const setup = new SetupSettingsPage(page, outreach);

      await admin.loginAsAdmin();
      await admin.expectAdminShell();
      await admin.openOutboundCampaigns();
      await outreach.expectAuthenticatedCampaignsChrome();

      // 1. Setup → Campaign Settings (cs-setup-settings.html / settings.php)
      await setup.openCampaignSettings();

      // 2–6. Phone Numbers → reuse if present, else Add from AXP_PREVIEW_PHONE_NUMBER
      await setup.ensurePhoneNumber(phoneNumber);

      // Assert table contains a row matching the env phone
      const row = await setup.findPhoneRow(phoneNumber);
      expect(row, `Phone Numbers table missing ${phoneNumber}`).toBeTruthy();
      await expect(row!).toBeVisible();
      const rowText = (await row!.textContent()) ?? '';
      expect(
        rowText.includes(phoneNumber) ||
          phoneDigits(rowText).includes(phoneDigits(phoneNumber)),
      ).toBeTruthy();
    },
  );

  test(
    '2.3 Map AXP_PREVIEW_PHONE_NUMBER on the campaign @smoke @regression @critical',
    planMeta(PLAN, '2.3', 'Map AXP_PREVIEW_PHONE_NUMBER on the campaign'),
    async ({ page }) => {
      const { phoneNumber } = previewAssumptions();
      const admin = new AdminShellPage(page);
      const outreach = new OutreachAdminFrame(page);
      const campaigns = new CampaignsPage(page, outreach);
      const setup = new SetupSettingsPage(page, outreach);
      const manager = new CampaignManagerFrame(campaigns);
      const name = uniquePreviewCampaignName();
      createdCampaignNames.push(name);

      await admin.loginAsAdmin();
      await admin.expectAdminShell();
      await admin.openOutboundCampaigns();
      await outreach.expectAuthenticatedCampaignsChrome();

      // Preconditions: Setup phone exists (2.2) + unique Preview campaign
      await setup.openCampaignSettings();
      await setup.ensurePhoneNumber(phoneNumber);

      await campaigns.openCampaignsList();
      await campaigns.createCampaign(name);
      await campaigns.openCampaignManager(name);
      await manager.selectDialerTypePreview();
      await campaigns.saveCampaignManager();
      await campaigns.closeCampaignManager();

      // Edit → General `#callerid` = env phone (CLI Rotation out of scope)
      await campaigns.openCampaignManager(name);
      await manager.selectCallerId(phoneNumber);
      expect(await manager.selectedCallerIdMatches(phoneNumber)).toBeTruthy();

      await campaigns.saveCampaignManager();
      await campaigns.closeCampaignManager();

      await campaigns.openCampaignManager(name);
      await manager.openGeneralTab();
      expect(await manager.selectedCallerIdMatches(phoneNumber)).toBeTruthy();
      await campaigns.closeCampaignManager();
      // Do not delete Setup phone or campaign in 2.3 (prefix trash is file afterAll)
    },
  );

  test(
    '2.4 Upload dataset via List Manager (AXP_PREVIEW_DATASET_PATH) @smoke @regression @critical',
    planMeta(PLAN, '2.4', 'Upload dataset via List Manager (AXP_PREVIEW_DATASET_PATH)'),
    async ({ page }) => {
      const { datasetPath } = previewAssumptions();
      const prefix = previewCampaignNamePrefix();
      const admin = new AdminShellPage(page);
      const outreach = new OutreachAdminFrame(page);
      const campaigns = new CampaignsPage(page, outreach);
      const manager = new CampaignManagerFrame(campaigns);
      const name = uniquePreviewCampaignName();
      createdCampaignNames.push(name);
      // Dataset name tied to automation campaign prefix (suite afterAll Trash Dataset target)
      const datasetName = CampaignsPage.automationListDatasetName(name);

      await admin.loginAsAdmin();
      await admin.expectAdminShell();
      await admin.openOutboundCampaigns();
      await outreach.expectAuthenticatedCampaignsChrome();
      await campaigns.openCampaignsList();

      // Preconditions: unique Preview campaign for this run
      await campaigns.createCampaign(name);
      await campaigns.openCampaignManager(name);
      await manager.selectDialerTypePreview();
      await campaigns.saveCampaignManager();
      await campaigns.closeCampaignManager();

      // 1. Controls → List Manager → #datamanagerModal + datamanagementinitiative.php
      await campaigns.openListManager(name);

      // 2. Get Upload Template visible as format reference (prefer checked-in fixture)
      await expect(
        campaigns
          .dataManagerFrameLocator()
          .getByRole('button', { name: /Get Upload Template/i })
          .or(
            campaigns
              .dataManagerFrameLocator()
              .locator('[onclick*="getfiletemplate"]'),
          )
          .first(),
      ).toBeVisible({ timeout: 30_000 });

      // 3–6. New Dataset → file from AXP_PREVIEW_DATASET_PATH → unique name → Upload
      const { activated } = await campaigns.uploadNewDataset({
        filePath: datasetPath,
        datasetName,
        activateIfSafe: true,
        automationPrefix: prefix,
      });

      await expect(campaigns.datasetRow(datasetName)).toBeVisible();
      // Total should reflect loaded records when observable (fixture has 2 data rows)
      const rowText = ((await campaigns.datasetRow(datasetName).textContent()) ?? '').trim();
      expect(rowText.length).toBeGreaterThan(0);

      // 7. Activate only asserted when performed on automation-named dataset
      if (activated) {
        await expect(campaigns.datasetRow(datasetName)).toContainText(/Active/i);
      }

      await campaigns.closeListManager();
      // 8. Do not trash this unique campaign or delete Setup phone mid-test
    },
  );
});
