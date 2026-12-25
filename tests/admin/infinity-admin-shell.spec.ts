// spec: specs/admin/infinity-admin-shell.md
// seed: tests/seed.spec.ts
// page-objects: KeycloakLoginPage, AdminShellPage

import { test, expect } from '@playwright/test';
import { AdminShellPage } from '../../src/pages/admin/AdminShellPage';
import { OutreachAdminFrame } from '../../src/pages/admin/OutreachAdminFrame';
import { planMeta } from '../helpers/axp-plan';

const PLAN = 'specs/admin/infinity-admin-shell.md';

test.describe(`Plan: ${PLAN}`, () => {
  test(
    '1.1 Admin login via shared Keycloak SSO @smoke @critical',
    planMeta(PLAN, '1.1', 'Admin login via shared Keycloak SSO'),
    async ({ page }) => {
      const admin = new AdminShellPage(page);

      await admin.loginAsAdmin();

      await admin.expectAdminShell();
      await expect(page).toHaveURL(/\/app\/core-config-ui\//);
      await expect(page).toHaveTitle(/Avaya Infinity Admin/i);
    },
  );

  test(
    '1.2 Shell shows outbound-related navigation @smoke @critical',
    planMeta(PLAN, '1.2', 'Shell shows outbound-related navigation'),
    async ({ page }) => {
      const admin = new AdminShellPage(page);

      await admin.loginAsAdmin();
      await admin.expectAdminShell();

      await expect(admin.voiceGroupButton()).toBeVisible();
      await expect(admin.queuesGroupButton()).toBeVisible();
      await expect(admin.outboundCampaignsLink().first()).toBeVisible();

      await admin.expandVoiceIfNeeded();
      await expect(admin.numbersLink().first()).toBeVisible();
      await expect(admin.trunksLink().first()).toBeVisible();
      await expect(admin.outboundRoutingLink().first()).toBeVisible();
      await expect(admin.dialPlanProfilesLink().first()).toBeVisible();

      await admin.expandQueuesIfNeeded();
      await expect(admin.queuesLink().first()).toBeVisible();
      await admin.expectNoKeycloakChallenge();
    },
  );

  test(
    '1.3 Outbound Campaigns link — SSO integration verification @smoke @critical',
    planMeta(PLAN, '1.3', 'Outbound Campaigns link — SSO integration verification'),
    async ({ page }) => {
      const admin = new AdminShellPage(page);
      const outreach = new OutreachAdminFrame(page);

      await admin.loginAsAdmin();
      await admin.expectAdminShell();

      // 1. Locate the Outbound Campaigns text/nav link
      await expect(admin.outboundCampaignsTextLink().first()).toBeVisible();

      // 2. Click Outbound Campaigns — parent URL app-outbound; Infinity Admin; no Keycloak
      await admin.openOutboundCampaignsViaTextLink();
      await expect(page).toHaveURL(/\/app\/core-config-ui\/app-outbound/);
      await expect(page).toHaveTitle(/Avaya Infinity Admin/i);
      await admin.expectNoKeycloakChallenge();

      // 3. Observe ContactSPACE / Outreach embed — authenticated Campaigns chrome
      await outreach.expectAuthenticatedCampaignsChrome();
    },
  );

  test(
    '1.4 Left-rail Outbound icon — SSO Admin access to ContactSPACE UI @smoke @critical',
    planMeta(PLAN, '1.4', 'Left-rail Outbound icon — SSO Admin access to ContactSPACE UI'),
    async ({ page }) => {
      const admin = new AdminShellPage(page);
      const outreach = new OutreachAdminFrame(page);

      await admin.loginAsAdmin();
      await admin.expectAdminShell();

      // 1. Open Admin home so the condensed left rail is visible
      await admin.openHome();
      await admin.expectAdminShell();

      // 2. Locate the left-rail Outbound icon (exact name; not Outbound Campaigns / Routing)
      await expect(admin.outboundCampaignsRailIcon().first()).toBeVisible();

      // 3. Click the rail Outbound link — parent URL app-outbound; no Keycloak
      await admin.openOutboundCampaignsViaRailIcon();
      await expect(page).toHaveURL(/\/app\/core-config-ui\/app-outbound/);
      await expect(page).toHaveTitle(/Avaya Infinity Admin/i);
      await admin.expectNoKeycloakChallenge();

      // 4. Observe ContactSPACE / Outreach embed — authenticated Campaigns chrome
      await outreach.expectAuthenticatedCampaignsChrome();
    },
  );

  test(
    '2.1 Voice Numbers list readable @smoke @regression',
    planMeta(PLAN, '2.1', 'Voice Numbers list readable'),
    async ({ page }) => {
      const admin = new AdminShellPage(page);

      await admin.loginAsAdmin();
      await admin.expectAdminShell();

      await admin.openNumbers();
      await expect(admin.main.getByText('Phone Number', { exact: true }).first()).toBeVisible();
      await expect(admin.main.getByText('Number Name', { exact: true }).first()).toBeVisible();
      await expect(admin.mainTable()).toBeVisible();
      await admin.expectNoKeycloakChallenge();
    },
  );

  test(
    '2.2 Voice Trunks list readable @regression',
    planMeta(PLAN, '2.2', 'Voice Trunks list readable'),
    async ({ page }) => {
      const admin = new AdminShellPage(page);

      await admin.loginAsAdmin();
      await admin.expectAdminShell();

      await admin.openTrunks();
      await expect(admin.main.getByText('Display Name', { exact: true }).first()).toBeVisible();
      await expect(admin.main.getByText('Provider', { exact: true }).first()).toBeVisible();
      await expect(admin.mainTable()).toBeVisible();
      await admin.expectNoKeycloakChallenge();
    },
  );

  test(
    '2.3 Outbound Routing readable @smoke @regression',
    planMeta(PLAN, '2.3', 'Outbound Routing readable'),
    async ({ page }) => {
      const admin = new AdminShellPage(page);

      await admin.loginAsAdmin();
      await admin.expectAdminShell();

      await admin.openOutboundRouting();
      await expect(admin.main.getByText('Priority', { exact: true }).first()).toBeVisible();
      await expect(admin.main.getByText('Prefix', { exact: true }).first()).toBeVisible();
      await expect(admin.mainTable()).toBeVisible();
      await admin.expectNoKeycloakChallenge();
    },
  );

  test(
    '2.4 Dial Plan Profiles readable @regression',
    planMeta(PLAN, '2.4', 'Dial Plan Profiles readable'),
    async ({ page }) => {
      const admin = new AdminShellPage(page);

      await admin.loginAsAdmin();
      await admin.expectAdminShell();

      await admin.openDialPlanProfiles();
      await expect(admin.main.getByText('Dial Plan Name', { exact: true }).first()).toBeVisible();
      await expect(admin.mainTable()).toBeVisible();
      await admin.expectNoKeycloakChallenge();
    },
  );

  test(
    '3.1 Queues list readable @smoke @regression',
    planMeta(PLAN, '3.1', 'Queues list readable'),
    async ({ page }) => {
      const admin = new AdminShellPage(page);

      await admin.loginAsAdmin();
      await admin.expectAdminShell();

      await admin.openQueues();
      await expect(admin.main.getByRole('columnheader', { name: /Name/i }).first()).toBeVisible();
      await expect(admin.main.getByRole('columnheader', { name: /^ID$/i })).toBeVisible();
      await expect(admin.mainTable()).toBeVisible();
      await admin.expectNoKeycloakChallenge();
    },
  );

  test(
    '3.2 Cross-navigate Voice → Queues → Outbound Campaigns @regression @critical',
    planMeta(PLAN, '3.2', 'Cross-navigate Voice → Queues → Outbound Campaigns'),
    async ({ page }) => {
      const admin = new AdminShellPage(page);
      const outreach = new OutreachAdminFrame(page);

      await admin.loginAsAdmin();
      await admin.expectAdminShell();

      await admin.openOutboundRouting();
      await expect(page).toHaveURL(/\/voice\/outbound-routing/);
      await expect(admin.mainTable()).toBeVisible();
      await admin.expectNoKeycloakChallenge();

      await admin.openQueues();
      await expect(page).toHaveURL(/\/queues/);
      await expect(admin.mainTable()).toBeVisible();
      await admin.expectNoKeycloakChallenge();

      await admin.openOutboundCampaigns();
      await expect(page).toHaveURL(/app-outbound/);
      await expect(page).toHaveTitle(/Avaya Infinity Admin/i);
      await admin.expectNoKeycloakChallenge();
      await outreach.expectAuthenticatedCampaignsChrome();
    },
  );
});
