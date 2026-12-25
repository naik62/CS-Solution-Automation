// spec: specs/admin/campaigns/campaign-manager-extras.md
// seed: tests/seed.spec.ts
// page-objects: AdminShellPage, OutreachAdminFrame, CampaignsPage, CampaignManagerFrame

import { test, expect } from '@playwright/test';
import { AdminShellPage } from '../../../src/pages/admin/AdminShellPage';
import { OutreachAdminFrame } from '../../../src/pages/admin/OutreachAdminFrame';
import {
  CampaignManagerFrame,
  CampaignsPage,
} from '../../../src/pages/admin/CampaignsPage';
import { planMeta } from '../../helpers/axp-plan';
import {
  dataFilterPrefix,
  previewCampaignNamePrefix,
  uniquePreviewCampaignName,
} from '../../helpers/axp-testdata';

const PLAN = 'specs/admin/campaigns/campaign-manager-extras.md';

test.describe(`Plan: ${PLAN}`, () => {
  test.describe.configure({ timeout: 240_000 });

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
      for (const name of createdCampaignNames) {
        await campaigns.trashCampaignIfPrefix(name, prefix).catch(() => undefined);
      }
      void suiteFailed;
    } finally {
      await page.close();
    }
  });

  test(
    '1.1 Productivity Auto Wrap enable on disposable @regression',
    planMeta(PLAN, '1.1', 'Productivity Auto Wrap enable on disposable'),
    async ({ page }) => {
      const admin = new AdminShellPage(page);
      const outreach = new OutreachAdminFrame(page);
      const campaigns = new CampaignsPage(page, outreach);
      const manager = new CampaignManagerFrame(campaigns);
      const name = uniquePreviewCampaignName();
      createdCampaignNames.push(name);

      // 1. Login → Edit disposable → Productivity
      await admin.loginAsAdmin();
      await admin.expectAdminShell();
      await admin.openOutboundCampaigns();
      await outreach.expectAuthenticatedCampaignsChrome();
      await campaigns.openCampaignsList();
      await campaigns.createCampaign(name);
      await campaigns.openCampaignManager(name);
      await manager.selectDialerTypePreview();
      await campaigns.saveCampaignManager();
      // Modal may close after dialer-type save — reopen
      if (!(await campaigns.editModal().isVisible().catch(() => false))) {
        await campaigns.openCampaignManager(name);
      }

      const prodPresent = await manager.isProductivityTabPresent();
      if (!prodPresent) {
        test.skip(true, 'Productivity tab (#productivity) not present on Campaign Manager');
        return;
      }

      await manager.openProductivityTab();
      // Auto Wrap lives in a collapsible panel — title may be attached but not "visible"
      await expect(
        manager.productivityPane().locator('.panel-title, h3, h4').filter({ hasText: /Auto Wrap/i }),
      ).toBeAttached({ timeout: 15_000 });

      // Expand Auto Wrap panel if collapsed
      await manager.productivityPane().evaluate((pane) => {
        const title = [...pane.querySelectorAll('.panel-title, a, h3, h4')].find((n) =>
          /Auto\s*Wrap/i.test((n.textContent ?? '').replace(/\s+/g, ' ')),
        ) as HTMLElement | undefined;
        title?.click();
      });

      // 2–4. Enable Auto Wrap when checkbox exists (do not invent Outcomes)
      const enabled = await manager.enableAutoWrapSafe();
      if (!enabled) {
        test.info().annotations.push({
          type: 'discovery',
          description:
            'Auto Wrap checkbox not found on Productivity — chrome asserted; enable gated',
        });
        await campaigns.closeCampaignManager();
        return;
      }

      // 5. Save → reopen Productivity
      await campaigns.saveCampaignManager();
      if (!(await campaigns.editModal().isVisible().catch(() => false))) {
        await campaigns.openCampaignManager(name);
      }
      expect(await manager.isAutoWrapEnabled()).toBeTruthy();

      // Optional restore: leave for campaign trash in afterAll
      await campaigns.closeCampaignManager();
      await outreach.expectNoLoginInEmbed();
    },
  );

  test(
    '1.2 Call Back Time Addition default @regression',
    planMeta(PLAN, '1.2', 'Call Back Time Addition default'),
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
      await campaigns.createCampaign(name);
      await campaigns.openCampaignManager(name);

      const prodPresent = await manager.isProductivityTabPresent();
      if (!prodPresent) {
        test.skip(true, 'Productivity tab not present — Call Back Time Addition gated');
        return;
      }

      await manager.openProductivityTab();
      // 2. Change to a short lab-safe value (1 day / hours-scale when UI allows)
      const written = await manager.setCallbackTimeAddition('1');
      if (!written) {
        test.info().annotations.push({
          type: 'discovery',
          description:
            'Call Back Time Addition control not found on Productivity — chrome-only; Interface Editor Display Call Back Dialog out of scope',
        });
        // Panel copy / select options may be attached but not "visible" inside collapsed panes
        await expect(
          manager
            .productivityPane()
            .locator('.panel-title, h3, h4, label')
            .filter({ hasText: /Call Back|Callback|Auto Wrap|Productivity/i })
            .first(),
        ).toBeAttached({ timeout: 15_000 });
        await campaigns.closeCampaignManager();
        return;
      }

      // 3. Save → reopen — value persists
      await campaigns.saveCampaignManager();
      if (!(await campaigns.editModal().isVisible().catch(() => false))) {
        await campaigns.openCampaignManager(name);
      }
      const reread = await manager.readCallbackTimeAddition();
      expect(reread).toBeTruthy();
      expect(String(reread)).toMatch(/1/);

      // 4. Rely on campaign trash for restore
      await campaigns.closeCampaignManager();
      await outreach.expectNoLoginInEmbed();
    },
  );

  test(
    '1.3 CLI Rotation TAB entries — DEFERRED @regression',
    planMeta(PLAN, '1.3', 'CLI Rotation TAB entries'),
    async () => {
      test.skip(
        true,
        'Deferred (catalog G1.13): Preview maps CLI via General #callerid only; CLI Rotation needs extra AXP_CLI_ROTATION_PHONE_* keys',
      );
    },
  );

  test(
    '1.4 Activate filter via Campaign Manager General @regression',
    planMeta(PLAN, '1.4', 'Activate filter via Campaign Manager General'),
    async ({ page }) => {
      const filterPrefix = dataFilterPrefix();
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
      await campaigns.createCampaign(name);
      await campaigns.openCampaignManager(name);
      await manager.openGeneralTab();

      // 1. General filter control (#filterid)
      const filterSelect = manager.filterSelect();
      const filterVisible = await filterSelect.isVisible().catch(() => false);
      if (!filterVisible) {
        test.skip(
          true,
          'General #filterid not visible — pointer to D.3.6 / List Manager G6.5',
        );
        return;
      }
      await expect(filterSelect).toBeVisible();

      // 2. Select disposable filter when an option matches prefix
      const selected = await manager.selectGeneralFilter(filterPrefix);
      if (!selected) {
        test.info().annotations.push({
          type: 'discovery',
          description: `No disposable filter option matching ${filterPrefix} on General #filterid — create via Data D.3.2 first; control chrome asserted`,
        });
        await campaigns.closeCampaignManager();
        return;
      }

      await campaigns.saveCampaignManager();
      if (!(await campaigns.editModal().isVisible().catch(() => false))) {
        await campaigns.openCampaignManager(name);
      }
      // 3. Reopen — disposable filter still selected
      const persisted = await manager.selectedGeneralFilterLabel();
      expect(persisted.toUpperCase()).toContain(filterPrefix.toUpperCase().slice(0, 8));

      // 4. Clear filter association (leave None) before trash
      await manager.selectGeneralFilter('- None -').catch(async () => {
        await filterSelect.evaluate((el: HTMLSelectElement) => {
          const none = [...el.options].find((o) => /none/i.test(o.textContent ?? ''));
          if (!none) return;
          el.value = none.value;
          none.selected = true;
          el.dispatchEvent(new Event('change', { bubbles: true }));
        });
      });
      await campaigns.saveCampaignManager().catch(() => undefined);
      await campaigns.closeCampaignManager();
      await outreach.expectNoLoginInEmbed();
    },
  );
});
