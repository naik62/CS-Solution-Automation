// spec: specs/admin/reporting/schedule-and-run.md
// seed: tests/seed.spec.ts
// page-objects: AdminShellPage, OutreachAdminFrame, ReportingPage
//
// Schedule Email / Export Template scenarios (1.1–1.4) are owned by Data (D.*).
// This file covers Outbound Reporting run (1.6 / G13.6) and Agent Reporting chrome (1.7).

import { test, expect } from '@playwright/test';
import { AdminShellPage } from '../../../src/pages/admin/AdminShellPage';
import { OutreachAdminFrame } from '../../../src/pages/admin/OutreachAdminFrame';
import { ReportingPage } from '../../../src/pages/admin/ReportingPage';
import { planMeta } from '../../helpers/axp-plan';
import { optionalEnv, sanitizeCampaignName } from '../../helpers/axp-testdata';

const PLAN = 'specs/admin/reporting/schedule-and-run.md';

test.describe(`Plan: ${PLAN}`, () => {
  test.describe.configure({ timeout: 180_000 });

  test(
    '1.6 Outbound Reporting run one report @smoke @regression',
    planMeta(PLAN, '1.6', 'Outbound Reporting run one report'),
    async ({ page }) => {
      const rawCampaign = optionalEnv('AXP_PREVIEW_CAMPAIGN_NAME');
      const campaignName = rawCampaign
        ? sanitizeCampaignName(rawCampaign).toUpperCase()
        : undefined;
      const admin = new AdminShellPage(page);
      const outreach = new OutreachAdminFrame(page);
      const reporting = new ReportingPage(page, outreach);

      // 1. Login Admin → Reporting → Outbound Reporting
      await admin.loginAsAdmin();
      await admin.expectAdminShell();
      await admin.openOutboundCampaigns();
      await outreach.expectAuthenticatedCampaignsChrome();
      await reporting.openOutbound();
      await expect(reporting.reportTypeSelect()).toBeAttached();
      await expect(reporting.fromDateInput()).toBeVisible();
      await expect(reporting.toDateInput()).toBeVisible();

      // 2. Select a lab-safe report type (Ofcom or Dialer / first available)
      const selected = await reporting.selectReportType(/Ofcom|Dialer/i);
      expect(selected.length).toBeGreaterThan(0);

      // 3. Set Campaign filter to automation campaign if listed, else All / default
      await reporting.selectCampaignIfPresent(campaignName);

      // 4. Set From/To dates to a wide lab-safe range
      await reporting.setDateRange('2026-01-01', '2026-12-20');

      // 5. Run / Generate — results region or empty-state; no uncaught error
      await reporting.runReport();
      await expect(reporting.reportResultsHeading()).toBeVisible();
      await expect(reporting.resultsTable()).toBeVisible();
      // Empty results OK — assert table chrome exists
      await expect(reporting.resultsTable().locator('th').first()).toBeVisible();

      // 6. Assert still authenticated (no Keycloak bounce)
      await outreach.expectNoLoginInEmbed();
      await admin.expectNoKeycloakChallenge();
    },
  );

  test(
    '1.7 Agent Reporting chrome + optional run @regression',
    planMeta(PLAN, '1.7', 'Agent Reporting chrome + optional run'),
    async ({ page }) => {
      const admin = new AdminShellPage(page);
      const outreach = new OutreachAdminFrame(page);
      const reporting = new ReportingPage(page, outreach);

      // 1. Open Agent Reporting — criteria chrome
      await admin.loginAsAdmin();
      await admin.expectAdminShell();
      await admin.openOutboundCampaigns();
      await outreach.expectAuthenticatedCampaignsChrome();
      await reporting.openAgent();
      await expect(reporting.reportTypeSelect()).toBeAttached();
      await expect(reporting.fromDateInput()).toBeVisible();
      await expect(reporting.toDateInput()).toBeVisible();
      await expect(reporting.agentDisplayInput()).toBeVisible();
      await expect(reporting.campaignDisplayInput()).toBeVisible();

      // 2. Optional: Run with wide dates / All agents
      await reporting.selectReportType(/.+/);
      await reporting.setDateRange('2026-01-01', '2026-12-20');
      await reporting.runReport();
      await expect(reporting.reportResultsHeading()).toBeVisible();
      await expect(reporting.resultsTable()).toBeVisible();

      await outreach.expectNoLoginInEmbed();
      await admin.expectNoKeycloakChallenge();
    },
  );
});
