// spec: specs/admin/dashboards/outbound-dashboards.md
// seed: tests/seed.spec.ts
// page-objects: AdminShellPage, OutreachAdminFrame, DashboardsPage

import { test, expect } from '@playwright/test';
import { AdminShellPage } from '../../../src/pages/admin/AdminShellPage';
import { OutreachAdminFrame } from '../../../src/pages/admin/OutreachAdminFrame';
import { DashboardsPage } from '../../../src/pages/admin/DashboardsPage';
import { planMeta } from '../../helpers/axp-plan';
import { optionalEnv, sanitizeCampaignName } from '../../helpers/axp-testdata';

const PLAN = 'specs/admin/dashboards/outbound-dashboards.md';

test.describe(`Plan: ${PLAN}`, () => {
  test.describe.configure({ timeout: 180_000 });

  test(
    '1.1 Agent Dashboard expand + status legend @regression',
    planMeta(PLAN, '1.1', 'Agent Dashboard expand + status legend'),
    async ({ page }) => {
      const admin = new AdminShellPage(page);
      const outreach = new OutreachAdminFrame(page);
      const dashboards = new DashboardsPage(page, outreach);

      // 1. Login Admin → Dashboards → Outbound
      await admin.loginAsAdmin();
      await admin.expectAdminShell();
      await admin.openOutboundCampaigns();
      await outreach.expectAuthenticatedCampaignsChrome();
      await dashboards.openOutbound();

      // Status legend on the Agents tile (visible before Expand)
      const agents = dashboards.agentsCard();
      for (const label of [/Paused/i, /Available/i, /Previewing/i, /Dialing/i, /Talking/i, /Wrapping/i]) {
        await expect(agents.getByText(label).first()).toBeVisible();
      }

      // 2. Expand opens dashboardagent.php in a new tab
      const popup = await dashboards.expandAgentsPopup();
      try {
        await expect(popup).toHaveTitle(/Agent Status/i);
        // 4. Table headers — live: Name, Status, Time, Extension, Controls
        await expect(popup.locator('th', { hasText: /^Name$/i }).first()).toBeVisible({
          timeout: 30_000,
        });
        await expect(popup.locator('th', { hasText: /Status/i }).first()).toBeVisible();
        await expect(popup.locator('th', { hasText: /Time/i }).first()).toBeVisible();
      } finally {
        await popup.close();
      }

      await outreach.expectNoLoginInEmbed();
    },
  );

  test(
    '1.2 Outbound Calls Expand + Auto Refresh On @regression',
    planMeta(PLAN, '1.2', 'Outbound Calls Expand + Auto Refresh On'),
    async ({ page }) => {
      const rawCampaign = optionalEnv('AXP_PREVIEW_CAMPAIGN_NAME');
      const campaignName = rawCampaign
        ? sanitizeCampaignName(rawCampaign).toUpperCase()
        : undefined;
      const admin = new AdminShellPage(page);
      const outreach = new OutreachAdminFrame(page);
      const dashboards = new DashboardsPage(page, outreach);

      // 1. Dashboards → Outbound → Expand Outbound Calls (popup)
      await admin.loginAsAdmin();
      await admin.expectAdminShell();
      await admin.openOutboundCampaigns();
      await outreach.expectAuthenticatedCampaignsChrome();
      await dashboards.openOutbound();

      // Tile chrome includes call metrics even before Expand
      const card = dashboards.outboundCallsCard();
      await expect(card.getByText(/Calls|Total|Contacts/i).first()).toBeVisible();

      const popup = await dashboards.expandOutboundCallsPopup();
      try {
        await expect(popup).toHaveURL(/dashboardavailablerecords\.php/i, { timeout: 30_000 });
        await popup.waitForLoadState('domcontentloaded');

        // 2. Auto Refresh On — live bootstrap toggle; already-On is success
        const autoOn = popup.locator('label.toggle-on, label.btn-success').filter({
          hasText: /Auto\s*Refresh\s*On/i,
        });
        const autoOff = popup.locator('label.toggle-off, label.btn-danger').filter({
          hasText: /Auto\s*Refresh\s*Off/i,
        });
        if (await autoOn.first().isVisible().catch(() => false)) {
          await expect(autoOn.first()).toBeVisible();
        } else if (await autoOff.first().isVisible().catch(() => false)) {
          // Force-click Off → On (span overlay intercepts normal click)
          await popup.locator('.toggle, .btn-group').filter({ hasText: /Auto\s*Refresh/i }).first().click({
            force: true,
          });
          await expect(autoOn.first()).toBeVisible({ timeout: 10_000 });
        } else {
          await expect(popup.getByText(/Auto\s*Refresh/i).first()).toBeVisible();
        }

        // 3. Heading / metric chrome (quiet lab OK)
        await expect(
          popup.getByRole('heading', { name: /Available Records/i }),
        ).toBeVisible({ timeout: 30_000 });

        // 4. Optional env campaign row — empty OK
        if (campaignName) {
          await popup
            .getByText(new RegExp(campaignName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i'))
            .count();
        }
      } finally {
        await popup.close().catch(() => undefined);
      }

      await outreach.expectNoLoginInEmbed();
      await admin.expectNoKeycloakChallenge();
    },
  );

  test(
    '1.3 Custom dashboard builder open without Save All @regression',
    planMeta(PLAN, '1.3', 'Custom dashboard builder open without Save All'),
    async ({ page }) => {
      const admin = new AdminShellPage(page);
      const outreach = new OutreachAdminFrame(page);
      const dashboards = new DashboardsPage(page, outreach);

      // 1. Open Add New Dashboard / builder UI
      await admin.loginAsAdmin();
      await admin.expectAdminShell();
      await admin.openOutboundCampaigns();
      await outreach.expectAuthenticatedCampaignsChrome();
      await dashboards.openOutbound();
      await dashboards.openBuilderWithoutSave();

      // 2. Assert Save All exists but do not click Save All
      await expect(dashboards.saveAllButton()).toBeVisible();

      // 3. Cancel / close builder
      await dashboards.cancelBuilder();

      await outreach.expectNoLoginInEmbed();
      await admin.expectNoKeycloakChallenge();
    },
  );

  test(
    '1.4 Ofcom Compliance dashboard column chrome @regression',
    planMeta(PLAN, '1.4', 'Ofcom Compliance dashboard column chrome'),
    async ({ page }) => {
      const admin = new AdminShellPage(page);
      const outreach = new OutreachAdminFrame(page);
      const dashboards = new DashboardsPage(page, outreach);

      // 1. Open Ofcom Compliance dashboard
      await admin.loginAsAdmin();
      await admin.expectAdminShell();
      await admin.openOutboundCampaigns();
      await outreach.expectAuthenticatedCampaignsChrome();
      await dashboards.openOfcom();
      await expect(dashboards.ofcomHeading()).toBeVisible();

      // 2. Assert compliance metric columns (separate expects — avoid .or() strict mode)
      await expect(dashboards.ofcomColumnHeader(/Campaign/i)).toBeVisible();
      await expect(dashboards.ofcomColumnHeader(/Abandoned/i)).toBeVisible();
      await expect(dashboards.ofcomColumnHeader(/Abandon rate/i)).toBeVisible();
      await expect(dashboards.ofcomColumnHeader(/Human answers/i)).toBeVisible();

      await outreach.expectNoLoginInEmbed();
      await admin.expectNoKeycloakChallenge();
    },
  );
});
