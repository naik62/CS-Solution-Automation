// spec: specs/admin/contactspace-outreach-admin.md
// seed: tests/seed.spec.ts
// page-objects: AdminShellPage, OutreachAdminFrame

import { test, expect } from '@playwright/test';
import { AdminShellPage } from '../../src/pages/admin/AdminShellPage';
import { OutreachAdminFrame } from '../../src/pages/admin/OutreachAdminFrame';
import { planMeta } from '../helpers/axp-plan';

const PLAN = 'specs/admin/contactspace-outreach-admin.md';

test.describe(`Plan: ${PLAN}`, () => {
  // Multi-leaf walks + SSO embed need more than the default 30s
  test.describe.configure({ timeout: 180_000 });

  test(
    '1.1 Enter embed without re-authentication @smoke @critical',
    planMeta(PLAN, '1.1', 'Enter embed without re-authentication'),
    async ({ page }) => {
      const admin = new AdminShellPage(page);
      const outreach = new OutreachAdminFrame(page);

      await admin.loginAsAdmin();
      await admin.expectAdminShell();

      await admin.openOutboundCampaigns();

      await expect(page).toHaveURL(/\/app\/core-config-ui\/app-outbound/);
      await expect(page).toHaveTitle(/Avaya Infinity Admin/i);
      await admin.expectNoKeycloakChallenge();
      await outreach.expectAuthenticatedCampaignsChrome();
    },
  );

  test(
    '1.2 Shared session leave-and-return @regression @critical',
    planMeta(PLAN, '1.2', 'Shared session leave-and-return'),
    async ({ page }) => {
      const admin = new AdminShellPage(page);
      const outreach = new OutreachAdminFrame(page);

      await admin.loginAsAdmin();
      await admin.expectAdminShell();

      await admin.openOutboundCampaigns();
      await outreach.expectAuthenticatedCampaignsChrome();

      await admin.openHome();
      await admin.expectAdminShell();
      await admin.expectNoKeycloakChallenge();

      await admin.openOutboundCampaigns();
      await admin.expectNoKeycloakChallenge();
      await outreach.expectAuthenticatedCampaignsChrome();
    },
  );

  test(
    '1.3 Sidebar Administration menu groups present @smoke @regression',
    planMeta(PLAN, '1.3', 'Sidebar Administration menu groups present'),
    async ({ page }) => {
      const admin = new AdminShellPage(page);
      const outreach = new OutreachAdminFrame(page);

      await admin.loginAsAdmin();
      await admin.expectAdminShell();
      await admin.openOutboundCampaigns();
      await outreach.expectAuthenticatedCampaignsChrome();

      await expect(outreach.campaignsNavLink()).toBeVisible();
      await expect(outreach.complianceNavLink()).toBeVisible();

      await outreach.revealSidebarLeaves('sidebarDashboards');
      await expect(outreach.menuLinkByHref('cs-dashboards.html')).toBeVisible();
      await expect(outreach.menuLinkByHref('cs-dashboard-ofcom.html')).toBeVisible();

      await outreach.revealSidebarLeaves('sidebarData');
      await expect(outreach.menuLinkByHref('cs-data-import-export.html')).toBeVisible();
      await expect(outreach.menuLinkByHref('cs-data-callback-manager.html')).toBeVisible();
      await expect(outreach.menuLinkByHref('cs-data-filters.html')).toBeVisible();
      await expect(outreach.menuLinkByHref('cs-data-scheduling.html')).toBeVisible();
      await expect(outreach.menuLinkByHref('cs-data-dnc.html')).toBeVisible();
      await expect(outreach.menuLinkByHref('cs-data-data-load-history.html')).toBeVisible();

      await outreach.revealSidebarLeaves('sidebarReporting');
      await expect(outreach.menuLinkByHref('cs-reporting-agent.html')).toBeVisible();
      await expect(outreach.menuLinkByHref('cs-reporting-outbound.html')).toBeVisible();

      await outreach.revealSidebarLeaves('sidebarEmail');
      await expect(outreach.menuLinkByHref('cs-users-users-groups.html')).toBeVisible();

      await outreach.revealSidebarLeaves('sidebarSetup');
      await expect(outreach.menuLinkByHref('cs-setup-settings.html')).toBeVisible();
      await expect(outreach.menuLinkByHref('cs-setup-kpis.html')).toBeVisible();
      await expect(outreach.menuLinkByHref('cs-setup-audit-trail.html')).toBeVisible();
      await expect(outreach.menuLinkByHref('cs-interface-manager.html')).toBeVisible();

      await outreach.expectNoLoginInEmbed();
    },
  );

  test(
    '2.1 Dashboards (Outbound + Ofcom) @smoke @critical',
    planMeta(PLAN, '2.1', 'Dashboards (Outbound + Ofcom)'),
    async ({ page }) => {
      const admin = new AdminShellPage(page);
      const outreach = new OutreachAdminFrame(page);

      await admin.loginAsAdmin();
      await admin.expectAdminShell();
      await admin.openOutboundCampaigns();
      await outreach.expectAuthenticatedCampaignsChrome();

      await outreach.openMenuLeaf({
        hrefPart: 'cs-dashboards.html',
        group: 'sidebarDashboards',
      });
      await expect(outreach.shellTitleText(/Infinity Outbound\s*\|\s*Dashboards/i)).toBeVisible();
      await expect(outreach.nestedIframe().first()).toHaveAttribute('src', /admin_nomenu\/?$/);
      await expect(
        outreach.nestedFrame().locator('h3.mydashboard_title', { hasText: /Agents/i }),
      ).toBeVisible({ timeout: 30_000 });
      await expect(
        outreach.nestedFrame().locator('h3.mydashboard_title', { hasText: /Outbound Calls/i }),
      ).toBeVisible();

      await outreach.openMenuLeaf({
        hrefPart: 'cs-dashboard-ofcom.html',
        group: 'sidebarDashboards',
      });
      await expect(outreach.shellTitleText(/Ofcom/i)).toBeVisible();
      await expect(outreach.nestedIframe().first()).toHaveAttribute(
        'src',
        /dashboards\/ofcom\.php/,
      );
      await expect(outreach.nestedFrame().getByText(/Ofcom Realtime/i)).toBeVisible({
        timeout: 30_000,
      });
      await expect(
        outreach.nestedFrame().getByRole('columnheader', { name: /Campaign/i }).first(),
      ).toBeVisible();

      await outreach.expectNoLoginInEmbed();
    },
  );

  test(
    '3.1 Campaigns list chrome @smoke @critical',
    planMeta(PLAN, '3.1', 'Campaigns list chrome'),
    async ({ page }) => {
      const admin = new AdminShellPage(page);
      const outreach = new OutreachAdminFrame(page);

      await admin.loginAsAdmin();
      await admin.expectAdminShell();
      await admin.openOutboundCampaigns();
      await outreach.expectAuthenticatedCampaignsChrome();

      await outreach.openMenuLeaf({ hrefPart: 'cs-campaigns.html', group: null });
      await expect(outreach.shellTitleText(/Infinity Outbound\s*\|\s*Campaigns/i)).toBeVisible();
      await expect(outreach.nestedIframe().first()).toHaveAttribute('src', /initiatives\.php/);
      await expect(
        outreach.nestedFrame().getByRole('columnheader', { name: /^Name/i }),
      ).toBeVisible({ timeout: 30_000 });
      await expect(
        outreach.nestedFrame().getByRole('columnheader', { name: /Campaign Type/i }),
      ).toBeVisible();
      await expect(
        outreach.nestedFrame().getByRole('columnheader', { name: /Status/i }),
      ).toBeVisible();

      await outreach.expectNoLoginInEmbed();
    },
  );

  test(
    '3.2 Compliance shell (no nested iframe) @regression',
    planMeta(PLAN, '3.2', 'Compliance shell (no nested iframe)'),
    async ({ page }) => {
      const admin = new AdminShellPage(page);
      const outreach = new OutreachAdminFrame(page);

      await admin.loginAsAdmin();
      await admin.expectAdminShell();
      await admin.openOutboundCampaigns();
      await outreach.expectAuthenticatedCampaignsChrome();

      await outreach.openMenuLeaf({
        hrefPart: 'cs-compliance.html',
        group: null,
        expectNested: false,
      });
      await expect(outreach.frame().getByText('Configuration', { exact: true })).toBeVisible();
      await expect(outreach.frame().getByText('Marketplace', { exact: true })).toBeVisible();
      await expect(outreach.frame().getByText('Adherence', { exact: true })).toBeVisible();
      await expect(outreach.frame().getByText('Log', { exact: true })).toBeVisible();
      await expect(outreach.nestedIframe()).toHaveCount(0);

      await outreach.expectNoLoginInEmbed();
    },
  );

  test(
    '4.1 Data menu area (all Data children) @smoke @regression',
    planMeta(PLAN, '4.1', 'Data menu area (all Data children)'),
    async ({ page }) => {
      const admin = new AdminShellPage(page);
      const outreach = new OutreachAdminFrame(page);

      await admin.loginAsAdmin();
      await admin.expectAdminShell();
      await admin.openOutboundCampaigns();
      await outreach.expectAuthenticatedCampaignsChrome();

      await outreach.openMenuLeaf({
        hrefPart: 'cs-data-import-export.html',
        group: 'sidebarData',
      });
      await expect(outreach.shellTitleText(/Import\s*&\s*Export/i)).toBeVisible();
      await expect(outreach.nestedIframe().first()).toHaveAttribute(
        'src',
        /dataimportexportmanager\.php/,
      );
      await expect(
        outreach.nestedFrame().getByText(/Available Datasets/i),
      ).toBeVisible({ timeout: 30_000 });

      await outreach.openMenuLeaf({
        hrefPart: 'cs-data-callback-manager.html',
        group: 'sidebarData',
      });
      await expect(outreach.shellTitleText(/Callback Manager/i)).toBeVisible();
      await expect(outreach.nestedIframe().first()).toHaveAttribute(
        'src',
        /datacallbackmanager\.php/,
      );
      await expect(
        outreach.nestedFrame().getByRole('heading', { name: /Callback Manager/i }).first(),
      ).toBeVisible({ timeout: 30_000 });

      await outreach.openMenuLeaf({
        hrefPart: 'cs-data-filters.html',
        group: 'sidebarData',
      });
      await expect(outreach.shellTitleText(/Filters/i)).toBeVisible();
      await expect(outreach.nestedIframe().first()).toHaveAttribute(
        'src',
        /datatargetfilters\.php/,
      );
      await expect(
        outreach.nestedFrame().getByRole('heading', { name: /Data Filters/i }),
      ).toBeVisible({ timeout: 30_000 });

      await outreach.openMenuLeaf({
        hrefPart: 'cs-data-scheduling.html',
        group: 'sidebarData',
      });
      await expect(outreach.shellTitleText(/Scheduling/i)).toBeVisible();
      await expect(outreach.nestedIframe().first()).toHaveAttribute(
        'src',
        /datatargetfilterstime\.php/,
      );
      await expect(
        outreach.nestedFrame().getByRole('columnheader', { name: /Time Filter Name/i }),
      ).toBeVisible({ timeout: 30_000 });

      await outreach.openMenuLeaf({
        hrefPart: 'cs-data-dnc.html',
        group: 'sidebarData',
      });
      await expect(outreach.nestedIframe().first()).toHaveAttribute(
        'src',
        /internaldncregister\.php/,
      );
      await expect(
        outreach.nestedFrame().getByText(/DNC/i).first(),
      ).toBeVisible({ timeout: 30_000 });

      await outreach.openMenuLeaf({
        hrefPart: 'cs-data-data-load-history.html',
        group: 'sidebarData',
      });
      await expect(outreach.shellTitleText(/Data Load History/i)).toBeVisible();
      await expect(outreach.nestedIframe().first()).toHaveAttribute(
        'src',
        /dataloadhistory\.php/,
      );
      await expect(
        outreach.nestedFrame().getByText(/Data Load Activities/i),
      ).toBeVisible({ timeout: 30_000 });

      await outreach.expectNoLoginInEmbed();
    },
  );

  test(
    '5.1 Reporting menu area @regression',
    planMeta(PLAN, '5.1', 'Reporting menu area'),
    async ({ page }) => {
      const admin = new AdminShellPage(page);
      const outreach = new OutreachAdminFrame(page);

      await admin.loginAsAdmin();
      await admin.expectAdminShell();
      await admin.openOutboundCampaigns();
      await outreach.expectAuthenticatedCampaignsChrome();

      await outreach.openMenuLeaf({
        hrefPart: 'cs-reporting-agent.html',
        group: 'sidebarReporting',
      });
      await expect(outreach.shellTitleText(/Reporting\s*\|\s*Agent/i)).toBeVisible();
      await expect(outreach.nestedIframe().first()).toHaveAttribute(
        'src',
        /reportsagent2_new\.php/,
      );

      await outreach.openMenuLeaf({
        hrefPart: 'cs-reporting-outbound.html',
        group: 'sidebarReporting',
      });
      await expect(outreach.shellTitleText(/Reporting\s*\|\s*Outbound/i)).toBeVisible();
      await expect(outreach.nestedIframe().first()).toHaveAttribute(
        'src',
        /reportsoutbound\.php/,
      );
      await expect(
        outreach.nestedFrame().getByRole('heading', { name: /Report Results/i }),
      ).toBeVisible({ timeout: 30_000 });

      await outreach.expectNoLoginInEmbed();
    },
  );

  test(
    '6.1 Users & Groups @regression',
    planMeta(PLAN, '6.1', 'Users & Groups'),
    async ({ page }) => {
      const admin = new AdminShellPage(page);
      const outreach = new OutreachAdminFrame(page);

      await admin.loginAsAdmin();
      await admin.expectAdminShell();
      await admin.openOutboundCampaigns();
      await outreach.expectAuthenticatedCampaignsChrome();

      await outreach.openMenuLeaf({
        hrefPart: 'cs-users-users-groups.html',
        group: 'sidebarEmail',
      });
      await expect(outreach.shellTitleText(/Users\s*&\s*Groups/i)).toBeVisible();
      await expect(outreach.nestedIframe().first()).toHaveAttribute(
        'src',
        /usersandgroups\.php/,
      );
      await expect(
        outreach.nestedFrame().getByRole('heading', { name: /^Users$/i }),
      ).toBeVisible({ timeout: 30_000 });
      await expect(
        outreach.nestedFrame().getByRole('heading', { name: /^Groups$/i }),
      ).toBeVisible();

      await outreach.expectNoLoginInEmbed();
    },
  );

  test(
    '7.1 Setup menu area @regression',
    planMeta(PLAN, '7.1', 'Setup menu area'),
    async ({ page }) => {
      const admin = new AdminShellPage(page);
      const outreach = new OutreachAdminFrame(page);

      await admin.loginAsAdmin();
      await admin.expectAdminShell();
      await admin.openOutboundCampaigns();
      await outreach.expectAuthenticatedCampaignsChrome();

      await outreach.openMenuLeaf({
        hrefPart: 'cs-setup-settings.html',
        group: 'sidebarSetup',
      });
      await expect(outreach.shellTitleText(/Setup\s*\|\s*Settings/i)).toBeVisible();
      await expect(outreach.nestedIframe().first()).toHaveAttribute('src', /settings\.php/);
      await expect(
        outreach.nestedFrame().getByText('Phone Numbers', { exact: true }).first(),
      ).toBeVisible({ timeout: 30_000 });

      await outreach.openMenuLeaf({
        hrefPart: 'cs-setup-kpis.html',
        group: 'sidebarSetup',
      });
      await expect(outreach.shellTitleText(/Setup\s*\|\s*KPIs/i)).toBeVisible();
      await expect(outreach.nestedIframe().first()).toHaveAttribute(
        'src',
        /initiativekpis\.php/,
      );
      await expect(
        outreach.nestedFrame().getByRole('heading', { name: /Campaign KPIs/i }),
      ).toBeVisible({ timeout: 30_000 });

      await outreach.openMenuLeaf({
        hrefPart: 'cs-setup-audit-trail.html',
        group: 'sidebarSetup',
      });
      await expect(outreach.shellTitleText(/Audit Trail/i)).toBeVisible();
      await expect(outreach.nestedIframe().first()).toHaveAttribute('src', /audittrail\.php/);
      await expect(
        outreach.nestedFrame().getByText(/Audit Trail Activities/i),
      ).toBeVisible({ timeout: 30_000 });

      await outreach.openMenuLeaf({
        hrefPart: 'cs-interface-manager.html',
        group: 'sidebarSetup',
      });
      await expect(outreach.shellTitleText(/Interfaces/i)).toBeVisible();
      await expect(outreach.nestedIframe().first()).toHaveAttribute('src', /interfaces\.php/);
      await expect(
        outreach.nestedFrame().getByRole('heading', { name: /^Interfaces$/i }),
      ).toBeVisible({ timeout: 30_000 });

      await outreach.expectNoLoginInEmbed();
    },
  );
});
