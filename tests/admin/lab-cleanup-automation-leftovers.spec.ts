// Manual / on-demand lab cleanup for automation-owned leftovers.
// Run: npx playwright test tests/admin/lab-cleanup-automation-leftovers.spec.ts --workers=1
// Does NOT run destructive phone delete unless AXP_LAB_CLEANUP_DELETE_PHONE=1.
// seed: tests/seed.spec.ts

import { expect, test } from '@playwright/test';
import { AdminShellPage } from '../../src/pages/admin/AdminShellPage';
import {
  CampaignsPage,
  SetupSettingsPage,
} from '../../src/pages/admin/CampaignsPage';
import { OutreachAdminFrame } from '../../src/pages/admin/OutreachAdminFrame';
import {
  clearGhostPhoneBlockers,
  deletePhoneAfterClearingPwBlockers,
  trashAllLegacyAutomationPrefixes,
} from '../helpers/axp-lab-cleanup';
import { planMeta } from '../helpers/axp-plan';
import { optionalEnv, previewAssumptions } from '../helpers/axp-testdata';

const PLAN = 'specs/admin/preview/vj1preview-canonical-configuration.md';

test.describe(`Plan: ${PLAN} › Lab cleanup automation leftovers`, () => {
  test.describe.configure({ timeout: 600_000, mode: 'serial' });

  test(
    'lab-cleanup trash PW* automation leftovers then optional phone delete @lab-cleanup',
    planMeta(PLAN, 'cleanup.1', 'Lab cleanup automation leftovers'),
    async ({ page }) => {
      test.setTimeout(600_000);
      const { phoneNumber } = previewAssumptions();
      const admin = new AdminShellPage(page);
      const outreach = new OutreachAdminFrame(page);
      const campaigns = new CampaignsPage(page, outreach);
      const setup = new SetupSettingsPage(page, outreach);

      await admin.loginAsAdmin();
      await admin.expectAdminShell();
      await admin.openOutboundCampaigns();
      await outreach.expectAuthenticatedCampaignsChrome();
      await campaigns.openCampaignsList();

      const summary = await trashAllLegacyAutomationPrefixes(campaigns);

      // Known Healer leftover (and any empty-list ghosts)
      const knownBlockers = ['PW PREVIEW 20261222164336'];
      await clearGhostPhoneBlockers(campaigns, knownBlockers);

      const deletePhone = optionalEnv('AXP_LAB_CLEANUP_DELETE_PHONE') === '1';
      if (deletePhone) {
        await deletePhoneAfterClearingPwBlockers(campaigns, setup, phoneNumber);
      } else {
        console.log(
          '[lab-cleanup] skipped Setup phone delete (set AXP_LAB_CLEANUP_DELETE_PHONE=1 to enable)',
        );
      }

      await campaigns.openCampaignsList();
      for (const known of knownBlockers) {
        const search = campaigns.searchInput();
        if (await search.isVisible().catch(() => false)) {
          await search.fill(known);
        }
        await expect(campaigns.campaignRow(known)).toHaveCount(0, { timeout: 30_000 });
      }

      console.log('[lab-cleanup] summary', JSON.stringify(summary));
      await outreach.expectNoLoginInEmbed();
      await admin.expectNoKeycloakChallenge();
    },
  );
});
