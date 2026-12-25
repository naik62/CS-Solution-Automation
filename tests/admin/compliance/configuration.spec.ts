// spec: specs/admin/compliance/configuration.md
// seed: tests/seed.spec.ts
// page-objects: AdminShellPage, OutreachAdminFrame, CompliancePage

import { test, expect } from '@playwright/test';
import { AdminShellPage } from '../../../src/pages/admin/AdminShellPage';
import { OutreachAdminFrame } from '../../../src/pages/admin/OutreachAdminFrame';
import { CompliancePage } from '../../../src/pages/admin/CompliancePage';
import { planMeta } from '../../helpers/axp-plan';
import { optionalEnv, sanitizeCampaignName } from '../../helpers/axp-testdata';

const PLAN = 'specs/admin/compliance/configuration.md';

/** Soft Ofcom rule tokens — accept OFCOM- prefix or bare CONNECT / ABANDON / CLI / RING. */
const OFCOM_RULES: { id: string; pattern: RegExp }[] = [
  { id: 'CONNECT', pattern: /OFCOM-CONNECT|connect rule|\bCONNECT\b/i },
  { id: 'ABANDON', pattern: /OFCOM-ABANDON|abandoned call|\bABANDON\b/i },
  { id: 'CLI', pattern: /OFCOM-CLI|calling line identity|\bCLI\b/i },
  { id: 'RING', pattern: /OFCOM-RING|ring time|\bRING\b/i },
];

test.describe(`Plan: ${PLAN}`, () => {
  test.describe.configure({ timeout: 180_000 });

  test(
    '1.1 Configuration tab + Ofcom rule ids chrome (read-only) @regression',
    planMeta(PLAN, '1.1', 'Configuration tab + Ofcom rule ids chrome'),
    async ({ page }) => {
      const admin = new AdminShellPage(page);
      const outreach = new OutreachAdminFrame(page);
      const compliance = new CompliancePage(page, outreach);

      // 1. Login Admin → open Outbound Campaigns embed → Compliance
      await admin.loginAsAdmin();
      await admin.expectAdminShell();
      await admin.openOutboundCampaigns();
      await outreach.expectAuthenticatedCampaignsChrome();
      await compliance.open();
      await expect(outreach.nestedIframe()).toHaveCount(0);

      // 2. Select Configuration tab if not already active
      await compliance.expectConfigurationLoaded();
      await expect(compliance.tabLink('configuration')).toHaveClass(/active/);

      // 3. Assert Ofcom rule identifiers (CONNECT / ABANDON / CLI / RING ± OFCOM- prefix)
      for (const rule of OFCOM_RULES) {
        await expect(
          compliance.ofcomRuleText(rule.pattern).first(),
          `Ofcom rule chrome for ${rule.id}`,
        ).toBeVisible();
      }

      // 4. Do not edit rule definitions, Publish, or toggle Mark compliant
      await expect(compliance.markToggleButtons().first()).toBeVisible();
      await outreach.expectNoLoginInEmbed();
    },
  );

  test(
    '1.2 Campaign compliance table chrome (read-only) @regression',
    planMeta(PLAN, '1.2', 'Campaign compliance table chrome'),
    async ({ page }) => {
      const prefixRaw =
        optionalEnv('AXP_PREDICTIVE_CAMPAIGN_PREFIX') ??
        optionalEnv('AXP_PREVIEW_CAMPAIGN_PREFIX');
      const automationPrefix = prefixRaw
        ? sanitizeCampaignName(prefixRaw).toUpperCase()
        : undefined;

      const admin = new AdminShellPage(page);
      const outreach = new OutreachAdminFrame(page);
      const compliance = new CompliancePage(page, outreach);

      // 1. On Compliance → Configuration, locate campaign compliance table
      await admin.loginAsAdmin();
      await admin.expectAdminShell();
      await admin.openOutboundCampaigns();
      await outreach.expectAuthenticatedCampaignsChrome();
      await compliance.open();
      await compliance.expectConfigurationLoaded();

      await expect(compliance.campaignsHeading()).toBeVisible();
      await expect(compliance.campaignTable()).toBeVisible();

      // 2. Assert column/header chrome for campaign identity + compliance status
      await expect(compliance.campaignColumnHeader(/^Campaign$/i)).toBeVisible();
      await expect(compliance.campaignColumnHeader(/^Status$/i)).toBeVisible();
      await expect(compliance.campaignSearch()).toBeVisible();

      // 3. Optional: locate a row for an automation-prefix campaign when present
      if (automationPrefix) {
        const matching = compliance.campaignRowByName(new RegExp(automationPrefix, 'i'));
        const count = await matching.count();
        if (count > 0) {
          await expect(matching.first()).toBeVisible();
          test.info().annotations.push({
            type: 'note',
            description: `Soft-matched campaign row for prefix ${automationPrefix}`,
          });
        } else {
          test.info().annotations.push({
            type: 'note',
            description: `No row for prefix ${automationPrefix} on first page — empty/quiet OK`,
          });
        }
      }

      // 4. Do not click Mark compliant / Save status on any row
      await expect(compliance.markToggleButtons().first()).toBeAttached();
      await outreach.expectNoLoginInEmbed();
    },
  );

  test(
    '1.3 Marketplace / Adherence / Log tab switch (soft) @regression',
    planMeta(PLAN, '1.3', 'Marketplace / Adherence / Log tab switch'),
    async ({ page }) => {
      const admin = new AdminShellPage(page);
      const outreach = new OutreachAdminFrame(page);
      const compliance = new CompliancePage(page, outreach);

      await admin.loginAsAdmin();
      await admin.expectAdminShell();
      await admin.openOutboundCampaigns();
      await outreach.expectAuthenticatedCampaignsChrome();
      await compliance.open();
      await compliance.expectConfigurationLoaded();

      const configSample = await compliance.tabPane('configuration').innerText();

      // 1. Click Marketplace — tab selected; body distinct from Configuration
      await compliance.selectTab('marketplace');
      await expect(compliance.tabLink('marketplace')).toHaveClass(/active/);
      await expect(compliance.marketplaceIntro().first()).toBeVisible({ timeout: 30_000 });
      const marketplaceSample = await compliance.tabPane('marketplace').innerText();
      expect(marketplaceSample).not.toEqual(configSample);
      expect(marketplaceSample).toMatch(/Available and upcoming packs|Pack|OFCOM-/i);

      // 2. Click Adherence — tab selected; body distinct from Marketplace
      await compliance.selectTab('adherence');
      await expect(compliance.tabLink('adherence')).toHaveClass(/active/);
      await expect(compliance.adherenceIntro().first()).toBeVisible({ timeout: 30_000 });
      const adherenceSample = await compliance.tabPane('adherence').innerText();
      expect(adherenceSample).not.toEqual(marketplaceSample);
      expect(adherenceSample).toMatch(/Adherence|Allowed with no breach|compliant/i);

      // 3. Click Log — tab selected; body distinct from Adherence
      await compliance.selectTab('log');
      await expect(compliance.tabLink('log')).toHaveClass(/active/);
      await expect(compliance.logIntro().first()).toBeVisible({ timeout: 30_000 });
      const logSample = await compliance.tabPane('log').innerText();
      expect(logSample).not.toEqual(adherenceSample);
      expect(logSample).toMatch(/Decisions recorded|When|Campaign|Decision/i);

      // 4. Return to Configuration — Ofcom chrome still reachable
      await compliance.expectConfigurationLoaded();
      await expect(compliance.ofcomRuleText(/OFCOM-CONNECT|CONNECT/i).first()).toBeVisible();

      // 5. Soft-assert only — no Buy Licenses / payment / Publish
      await outreach.expectNoLoginInEmbed();
    },
  );

  test(
    '1.4 Mark compliant on disposable Predictive only — DEFERRED @regression',
    planMeta(PLAN, '1.4', 'Mark compliant on disposable Predictive only'),
    async () => {
      test.skip(
        true,
        'Deferred (backlog B.8): Mark compliant gated until Pause ownership + reverse path clear for disposable Predictive only',
      );
    },
  );
});
