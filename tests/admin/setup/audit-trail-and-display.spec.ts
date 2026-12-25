// spec: specs/admin/setup/audit-trail-and-display.md
// seed: tests/seed.spec.ts
// page-objects: AdminShellPage, OutreachAdminFrame, SetupAuditDisplayPage, CampaignsPage

import { test, expect } from '@playwright/test';
import { AdminShellPage } from '../../../src/pages/admin/AdminShellPage';
import { OutreachAdminFrame } from '../../../src/pages/admin/OutreachAdminFrame';
import { SetupAuditDisplayPage } from '../../../src/pages/admin/SetupAuditDisplayPage';
import { CampaignsPage } from '../../../src/pages/admin/CampaignsPage';
import { planMeta } from '../../helpers/axp-plan';
import {
  optionalEnv,
  previewAssumptions,
  previewCampaignNamePrefix,
  sanitizeCampaignName,
} from '../../helpers/axp-testdata';

const PLAN = 'specs/admin/setup/audit-trail-and-display.md';

test.describe(`Plan: ${PLAN}`, () => {
  test.describe.configure({ timeout: 180_000, mode: 'serial' });

  let hiddenCampaignForCleanup: string | undefined;

  test.afterAll(async ({ browser }) => {
    if (!hiddenCampaignForCleanup) return;
    const page = await browser.newPage();
    try {
      const admin = new AdminShellPage(page);
      const outreach = new OutreachAdminFrame(page);
      const setup = new SetupAuditDisplayPage(page, outreach);
      await admin.loginAsAdmin();
      await admin.openOutboundCampaigns();
      await outreach.expectAuthenticatedCampaignsChrome();
      await setup.restoreCampaign(hiddenCampaignForCleanup);
    } catch {
      // Best-effort restore — do not fail the suite if cleanup cannot run
    } finally {
      await page.close();
    }
  });

  test(
    '1.1 Audit Trail filter by automation campaign @regression',
    planMeta(PLAN, '1.1', 'Audit Trail filter by automation campaign'),
    async ({ page }) => {
      const rawCampaign = optionalEnv('AXP_PREVIEW_CAMPAIGN_NAME');
      const campaignName = rawCampaign
        ? sanitizeCampaignName(rawCampaign).toUpperCase()
        : optionalEnv('AXP_PREVIEW_CAMPAIGN_PREFIX');
      const admin = new AdminShellPage(page);
      const outreach = new OutreachAdminFrame(page);
      const setup = new SetupAuditDisplayPage(page, outreach);

      // 1. Login Admin → Setup → Audit Trail
      await admin.loginAsAdmin();
      await admin.expectAdminShell();
      await admin.openOutboundCampaigns();
      await outreach.expectAuthenticatedCampaignsChrome();
      await setup.openAuditTrail();
      await expect(setup.searchCriteriaHeading()).toBeVisible();
      await expect(setup.goButton()).toBeVisible();

      // 2–3. Filter by automation campaign (or All) → Go — empty OK
      await setup.searchAudit({
        campaignName,
        from: '2026-01-01',
        to: '2026-12-20',
      });

      // 4. Spot-check columns when present
      await expect(setup.auditColumnHeader(/User/i)).toBeVisible();
      await expect(setup.auditColumnHeader(/Module/i)).toBeVisible();
      await expect(setup.auditColumnHeader(/Campaign/i)).toBeVisible();
      await expect(
        setup.auditColumnHeader(/Action Date Time|Details/i),
      ).toBeVisible();

      await outreach.expectNoLoginInEmbed();
      await admin.expectNoKeycloakChallenge();
    },
  );

  test(
    '1.2 Campaign Display hide then restore @regression',
    planMeta(PLAN, '1.2', 'Campaign Display hide then restore'),
    async ({ page }) => {
      const campaignName = previewAssumptions().canonicalCampaignName;
      const prefix = previewCampaignNamePrefix();
      const admin = new AdminShellPage(page);
      const outreach = new OutreachAdminFrame(page);
      const setup = new SetupAuditDisplayPage(page, outreach);
      const campaigns = new CampaignsPage(page, outreach);

      // 1. Login → resolve a campaign that is on the Campaigns list AND Visible
      await admin.loginAsAdmin();
      await admin.expectAdminShell();
      await admin.openOutboundCampaigns();
      await outreach.expectAuthenticatedCampaignsChrome();

      await campaigns.openCampaignsList();
      await campaigns.expectListChrome();
      const length = campaigns.list().locator('select[name="initiativestable_length"]');
      if (await length.isVisible().catch(() => false)) {
        await length.selectOption('100').catch(() => undefined);
      }
      const listNames = await campaigns
        .list()
        .locator('#initiativestable tbody tr td:first-child')
        .evaluateAll((cells) =>
          cells
            .map((c) => (c.textContent || '').replace(/\s+/g, ' ').trim())
            .filter(Boolean),
        );

      await setup.openCampaignDisplay();
      await expect(setup.visibleCampaignsSelect()).toBeAttached();
      await expect(setup.hiddenCampaignsSelect()).toBeAttached();
      await setup.waitForDisplayOptions();
      const visible = await setup.visibleOptionLabels();

      const norm = (s: string) => s.toUpperCase().replace(/\s+/g, ' ').trim();
      const visibleSet = new Set(visible.map(norm));
      const listedVisible = listNames.filter((n) => visibleSet.has(norm(n)));
      const target =
        listedVisible.find((l) => norm(l) === norm(campaignName)) ??
        listedVisible.find((l) => norm(l).includes(prefix)) ??
        listedVisible.find((l) => /AUTOMATION|PW|PREVIEW|PRED/i.test(l)) ??
        listedVisible[0];

      expect(
        target,
        `Expected a campaign present on Campaigns list and Visible display (name=${campaignName} prefix=${prefix}); list=${listNames.slice(0, 8).join(' | ')} visible=${visible.slice(0, 8).join(' | ')}`,
      ).toBeTruthy();

      // 2. Move only that automation campaign Visible → Hidden → Save
      hiddenCampaignForCleanup = target!;
      await setup.hideCampaign(target!);
      await expect
        .poll(async () => (await setup.hiddenOptionLabels()).some((l) => norm(l) === norm(target!)), {
          timeout: 30_000,
        })
        .toBeTruthy();

      // 3. Campaigns list — campaign absent from default list
      await campaigns.openCampaignsList();
      await campaigns.expectListChrome();
      const search = campaigns.searchInput();
      if (await search.isVisible().catch(() => false)) {
        await search.fill(target!);
      }
      await expect(campaigns.campaignRow(target!)).toHaveCount(0, { timeout: 30_000 });

      // 4. Return to Campaign Display → restore Visible → Save
      await setup.openCampaignDisplay();
      await setup.restoreCampaign(target!);
      await expect
        .poll(async () => (await setup.visibleOptionLabels()).some((l) => norm(l) === norm(target!)), {
          timeout: 30_000,
        })
        .toBeTruthy();
      hiddenCampaignForCleanup = undefined;

      // 5. Campaigns list — campaign visible again
      await campaigns.openCampaignsList();
      await campaigns.expectListChrome();
      await campaigns.searchCampaign(target!);
      await expect(campaigns.campaignRow(target!).first()).toBeVisible();

      await outreach.expectNoLoginInEmbed();
      await admin.expectNoKeycloakChallenge();
    },
  );

  test(
    '1.3 Setup account Time Zone chrome @regression',
    planMeta(PLAN, '1.3', 'Setup account Time Zone chrome'),
    async ({ page }) => {
      const admin = new AdminShellPage(page);
      const outreach = new OutreachAdminFrame(page);
      const setup = new SetupAuditDisplayPage(page, outreach);

      // 1. Setup → Campaign Settings → Time Zone
      await admin.loginAsAdmin();
      await admin.expectAdminShell();
      await admin.openOutboundCampaigns();
      await outreach.expectAuthenticatedCampaignsChrome();
      await setup.openTimeZone();
      await expect(setup.timezoneHeading()).toBeVisible();
      await expect(setup.timezoneSelect()).toBeVisible();

      // 2. Read current selected timezone — do not change or Save
      const tz = await setup.readSelectedTimezone();
      expect(tz.value.length).toBeGreaterThan(0);
      expect(tz.label.length).toBeGreaterThan(0);

      await outreach.expectNoLoginInEmbed();
      await admin.expectNoKeycloakChallenge();
    },
  );
});
