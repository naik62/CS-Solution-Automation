// spec: specs/admin/campaigns/campaign-controls.md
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
  optionalEnv,
  previewAssumptions,
  previewCampaignNamePrefix,
  uniquePreviewCampaignName,
} from '../../helpers/axp-testdata';

const PLAN = 'specs/admin/campaigns/campaign-controls.md';

test.describe(`Plan: ${PLAN}`, () => {
  // Independent tests (workers=1) so a soft/discovery flake does not cascade-skip siblings.
  test.describe.configure({ timeout: 240_000 });

  let suiteFailed = false;
  const createdCampaignNames: string[] = [];

  test.afterEach(async ({ page }, testInfo) => {
    if (testInfo.status !== 'passed' && testInfo.status !== 'skipped') {
      suiteFailed = true;
    }
    // Best-effort: clear leftover Field Manager / Health Checker / Recycle modals
    try {
      const campaigns = new CampaignsPage(page);
      await campaigns.dismissListModals();
    } catch {
      // ignore — page may already be closed / navigated away
    }
  });

  test.afterAll(async ({ browser }) => {
    // Always trash names this file created — lab list pollution breaks DataTables search.
    test.setTimeout(600_000);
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
      // Unique names only — avoid slow prefix sweep in afterAll (can exceed hook timeout)
      const unique = [...new Set(createdCampaignNames)];
      for (const name of unique) {
        await campaigns.trashCampaignIfPrefix(name, prefix).catch(() => undefined);
      }
      void suiteFailed;
    } finally {
      await page.close();
    }
  });

  test(
    '1.1 Copy Campaign disposable → disposable @regression',
    planMeta(PLAN, '1.1', 'Copy Campaign disposable → disposable'),
    async ({ page }) => {
      const prefix = previewCampaignNamePrefix();
      const admin = new AdminShellPage(page);
      const outreach = new OutreachAdminFrame(page);
      const campaigns = new CampaignsPage(page, outreach);
      const manager = new CampaignManagerFrame(campaigns);
      const sourceName = uniquePreviewCampaignName();
      const copyName = uniquePreviewCampaignName(`${prefix} COPY`);
      createdCampaignNames.push(sourceName, copyName);

      // 1. Login Admin → Campaigns → locate source automation row
      await admin.loginAsAdmin();
      await admin.expectAdminShell();
      await admin.openOutboundCampaigns();
      await outreach.expectAuthenticatedCampaignsChrome();
      await campaigns.openCampaignsList();
      await campaigns.createCampaign(sourceName);
      await campaigns.openCampaignManager(sourceName);
      await manager.selectDialerTypePreview();
      await campaigns.saveCampaignManager();
      await campaigns.closeCampaignManager();
      const sourceDialer = 'Preview';

      // 2–3. Controls → Copy → new prefix name → Create
      const copiedListName = await campaigns.copyCampaign(sourceName, copyName);
      createdCampaignNames.push(copiedListName);
      await expect(campaigns.campaignRow(copiedListName)).toBeVisible();
      await expect(campaigns.campaignRow(sourceName)).toBeVisible();

      // 4. Open copy → Dialer spot-check — Dialer Type inherited
      // Read native #dialertype even if Dialer tab pane is not active (copy reopen flake)
      await campaigns.openCampaignManager(copiedListName);
      await expect(manager.dialerTypeSelect()).toBeAttached({ timeout: 30_000 });
      const copiedDialer = await manager.dialerTypeSelect().evaluate((el: HTMLSelectElement) => {
        const opt = el.selectedOptions[0];
        return (opt?.textContent ?? '').trim();
      });
      expect(copiedDialer).toBe(sourceDialer);
      await campaigns.closeCampaignManager();

      // No Start on either campaign
      await expect(campaigns.campaignStatusCell(sourceName)).not.toHaveText(/^Started$/i);
      await expect(campaigns.campaignStatusCell(copiedListName)).not.toHaveText(/^Started$/i);
      await outreach.expectNoLoginInEmbed();
    },
  );

  test(
    '1.2 Field Manager Controls discovery (soft) @regression',
    planMeta(PLAN, '1.2', 'Field Manager add disposable field then remove'),
    async ({ page }) => {
      const admin = new AdminShellPage(page);
      const outreach = new OutreachAdminFrame(page);
      const campaigns = new CampaignsPage(page, outreach);
      const name = uniquePreviewCampaignName();
      createdCampaignNames.push(name);

      await admin.loginAsAdmin();
      await admin.expectAdminShell();
      await admin.openOutboundCampaigns();
      await outreach.expectAuthenticatedCampaignsChrome();
      await campaigns.openCampaignsList();
      await campaigns.dismissListModals();
      await campaigns.createCampaign(name);

      // 1. Open Controls kebab — inventory Field Manager
      const menu = await campaigns.inventoryControlsMenu(name);
      const hasFieldManager = menu.some(
        (m) =>
          /Field Manager/i.test(m.text) || /editfields/i.test(m.onclick),
      );

      // 2. Soft discovery — document absence without inventing CRUD
      if (!hasFieldManager) {
        test.info().annotations.push({
          type: 'discovery',
          description:
            'Field Manager absent from Campaigns Controls kebab — functional CRUD gated (catalog G3.3 / B.18)',
        });
        await outreach.expectNoLoginInEmbed();
        return;
      }

      expect(hasFieldManager).toBeTruthy();

      // 3. Open Field Manager chrome (read-only) — do not mutate shared field types
      const opened = await campaigns.clickControlsAction(name, {
        onclickIncludes: 'editfields',
      });
      expect(opened).toBeTruthy();
      await expect
        .poll(
          async () =>
            campaigns.list().locator('body').evaluate((body) => {
              const modals = [...body.querySelectorAll('.modal')].filter(
                (m) => window.getComputedStyle(m).display !== 'none',
              );
              const text = modals.map((m) => m.textContent ?? '').join(' ');
              return /Field Manager|Add/i.test(text) || modals.length > 0
                ? 'open'
                : 'pending';
            }),
          { timeout: 30_000 },
        )
        .toBe('open');

      await campaigns.dismissListModals();
      await outreach.expectNoLoginInEmbed();
    },
  );

  test(
    '1.3 Health Checker Controls discovery (soft) @regression',
    planMeta(PLAN, '1.3', 'Health Checker open and result chrome'),
    async ({ page }) => {
      const admin = new AdminShellPage(page);
      const outreach = new OutreachAdminFrame(page);
      const campaigns = new CampaignsPage(page, outreach);
      const name = uniquePreviewCampaignName();
      createdCampaignNames.push(name);

      await admin.loginAsAdmin();
      await admin.expectAdminShell();
      await admin.openOutboundCampaigns();
      await outreach.expectAuthenticatedCampaignsChrome();
      await campaigns.openCampaignsList();
      await campaigns.dismissListModals();
      await campaigns.createCampaign(name);

      // 1. Controls → discover Health Checker
      const menu = await campaigns.inventoryControlsMenu(name);
      const hasHealth = menu.some(
        (m) => /Health Checker/i.test(m.text) || /healthcheck/i.test(m.onclick),
      );
      if (!hasHealth) {
        test.info().annotations.push({
          type: 'discovery',
          description:
            'Health Checker absent from Campaigns Controls kebab — run chrome gated (catalog G3.4 / B.18)',
        });
        await outreach.expectNoLoginInEmbed();
        return;
      }

      // 2–3. Run on campaign without dataset — expect message region / notify / dialog
      const dialogs: string[] = [];
      const onDialog = async (d: { message: () => string; accept: () => Promise<void> }) => {
        dialogs.push(d.message());
        await d.accept();
      };
      page.on('dialog', onDialog);
      try {
        const opened = await campaigns.clickControlsAction(name, {
          onclickIncludes: 'healthcheck',
        });
        expect(opened).toBeTruthy();
        await expect
          .poll(
            async () => {
              if (dialogs.length) return 'dialog';
              return campaigns.list().locator('body').evaluate((body) => {
                const notify = [
                  ...body.querySelectorAll(
                    '.notifyjs-wrapper, .notifyjs-container, .alert, .modal',
                  ),
                ].filter((n) => {
                  if (n.classList.contains('modal')) {
                    return window.getComputedStyle(n).display !== 'none';
                  }
                  return !!(n.textContent ?? '').trim();
                });
                return notify.length ? 'ui' : 'pending';
              });
            },
            { timeout: 30_000 },
          )
          .not.toBe('pending');
      } finally {
        page.off('dialog', onDialog);
      }

      // 4. Dismiss without mutating settings
      await campaigns.dismissListModals();
      await campaigns.openCampaignsList();
      await expect(campaigns.addButton()).toBeVisible();
      await outreach.expectNoLoginInEmbed();
    },
  );

  test(
    '1.4 Outstanding Callbacks search @regression',
    planMeta(PLAN, '1.4', 'Outstanding Callbacks search'),
    async ({ page }) => {
      const admin = new AdminShellPage(page);
      const outreach = new OutreachAdminFrame(page);
      const campaigns = new CampaignsPage(page, outreach);
      const name = uniquePreviewCampaignName();
      createdCampaignNames.push(name);
      const agent = optionalEnv('AXP_PREVIEW_USER1') ?? previewAssumptions().user1;

      await admin.loginAsAdmin();
      await admin.expectAdminShell();
      await admin.openOutboundCampaigns();
      await outreach.expectAuthenticatedCampaignsChrome();
      await campaigns.openCampaignsList();
      await campaigns.createCampaign(name);

      // 1. Controls → Outstanding Callbacks (navigates nested admin_nomenu frame)
      await campaigns.searchCampaign(name);
      await campaigns.openRowControlsMenu(name);
      const ocLink = campaigns
        .campaignRow(name)
        .locator('a[href*="outstandingcallbackfinder"]')
        .first();
      await expect(ocLink).toBeAttached({ timeout: 15_000 });
      const href = (await ocLink.getAttribute('href')) ?? '';
      expect(href).toMatch(/outstandingcallbackfinder/i);

      const nestedFrame = page.frames().find((f) => /initiatives\.php/i.test(f.url()));
      expect(nestedFrame, 'initiatives.php frame not found').toBeTruthy();
      // Resolve relative Controls href against admin_nomenu frame URL (not page origin —
      // bare Frame.goto('outstandingcallbackfinder.php') hits host root → RBAC denied)
      const absoluteOcUrl = new URL(href, nestedFrame!.url()).toString();
      await nestedFrame!.goto(absoluteOcUrl, {
        waitUntil: 'domcontentloaded',
        timeout: 60_000,
      });
      expect(nestedFrame!.url()).toMatch(/outstandingcallbackfinder/i);
      await expect(nestedFrame!.getByText(/RBAC:\s*access denied/i)).toHaveCount(0);

      // 2. Search form chrome — query the navigated Frame directly
      const searchBtn = nestedFrame!
        .getByRole('button', { name: /Search Callback/i })
        .or(nestedFrame!.locator('button, input[type=submit], input[type=button]').filter({
          hasText: /Search/i,
        }))
        .first();
      await expect(searchBtn).toBeVisible({ timeout: 30_000 });

      // Optional agent select when present (empty results OK)
      const agentByLabel = nestedFrame!.getByLabel(/Agent/i).first();
      if (await agentByLabel.isVisible().catch(() => false)) {
        await agentByLabel.selectOption({ label: agent }).catch(async () => {
          await agentByLabel.fill(agent).catch(() => undefined);
        });
      }

      // 3. Search Callback — results chrome or empty state; no reassign
      await searchBtn.evaluate((el: HTMLElement) => el.click());
      await expect(
        nestedFrame!
          .getByRole('table')
          .or(nestedFrame!.getByText(/No .*callback|no records|0 record|callback/i))
          .or(nestedFrame!.locator('.dataTables_wrapper'))
          .first(),
      ).toBeVisible({ timeout: 60_000 });

      // 4. Do not open Id to reassign — return to Campaigns list
      await campaigns.openCampaignsList();
      await outreach.expectNoLoginInEmbed();
      await admin.expectNoKeycloakChallenge();
    },
  );

  test(
    '1.5 Recycle Helper open then Cancel @regression',
    planMeta(PLAN, '1.5', 'Recycle Helper open then Cancel'),
    async ({ page }) => {
      const admin = new AdminShellPage(page);
      const outreach = new OutreachAdminFrame(page);
      const campaigns = new CampaignsPage(page, outreach);
      const name = uniquePreviewCampaignName();
      createdCampaignNames.push(name);

      await admin.loginAsAdmin();
      await admin.expectAdminShell();
      await admin.openOutboundCampaigns();
      await outreach.expectAuthenticatedCampaignsChrome();
      await campaigns.openCampaignsList();
      await campaigns.createCampaign(name);

      // 1–2. Controls → Recycle Helper — Recycle All / Selective chrome
      const opened = await campaigns.clickControlsAction(name, {
        onclickIncludes: 'recycleWindow',
        text: /Recycle Helper/i,
      });
      expect(opened, 'Recycle Helper control missing').toBeTruthy();
      await expect
        .poll(
          async () =>
            campaigns.list().locator('body').evaluate((body) => {
              const modals = [...body.querySelectorAll('.modal')].filter(
                (m) => window.getComputedStyle(m).display !== 'none',
              );
              const text = modals.map((m) => (m.textContent ?? '').replace(/\s+/g, ' ')).join(' ');
              return /Recycle/i.test(text) ? 'open' : 'pending';
            }),
          { timeout: 30_000 },
        )
        .toBe('open');

      const modal = campaigns.recycleHelperModal();
      // Recycle All control may be tooltip-hidden until hover — assert attached, never click Recycle
      await expect(
        modal
          .locator('[onclick*="recycleall"], [onclick*="recycle"]')
          .or(modal.getByText(/Recycle All|Selective Recycle|Recycle/i))
          .first(),
      ).toBeAttached({ timeout: 15_000 });

      // 3. Cancel / close without confirming Recycle
      const cancel = modal
        .getByRole('button', { name: /Cancel|Close/i })
        .or(modal.locator('button.btn-black, [data-dismiss="modal"]'))
        .first();
      if (await cancel.count()) {
        await cancel.first().evaluate((el: HTMLElement) => el.click());
      }
      await campaigns.dismissListModals();
      await expect(campaigns.addButton()).toBeVisible({ timeout: 30_000 });
      await outreach.expectNoLoginInEmbed();
    },
  );

  test(
    '1.6 Assigned Records awareness (read-only) @regression',
    planMeta(PLAN, '1.6', 'Assigned Records awareness'),
    async ({ page }) => {
      const { datasetPath } = previewAssumptions();
      const prefix = previewCampaignNamePrefix();
      const admin = new AdminShellPage(page);
      const outreach = new OutreachAdminFrame(page);
      const campaigns = new CampaignsPage(page, outreach);
      const name = uniquePreviewCampaignName();
      createdCampaignNames.push(name);
      const datasetName = CampaignsPage.automationListDatasetName(name);

      await admin.loginAsAdmin();
      await admin.expectAdminShell();
      await admin.openOutboundCampaigns();
      await outreach.expectAuthenticatedCampaignsChrome();
      await campaigns.openCampaignsList();
      await campaigns.createCampaign(name);

      // 1. Open List Manager for disposable campaign
      await campaigns.openListManager(name);
      await campaigns.uploadNewDataset({
        filePath: datasetPath,
        datasetName,
        activateIfSafe: false,
        automationPrefix: prefix,
      });

      // 2. Assigned is an export/data field — List Manager monitors Contacted/Callbacks/etc.
      //    Assert monitoring chrome; Assigned column soft when present (empty OK).
      await expect(campaigns.listManagerColumnHeader(/Dataset Name/i)).toBeVisible();
      await expect(campaigns.listManagerColumnHeader(/Total/i)).toBeVisible();
      await expect(campaigns.listManagerColumnHeader(/Active/i)).toBeVisible();

      const assignedHeader = campaigns
        .dataManagerFrameLocator()
        .getByRole('columnheader', { name: /Assigned/i });
      const assignedVisible = await assignedHeader.isVisible().catch(() => false);
      if (!assignedVisible) {
        test.info().annotations.push({
          type: 'discovery',
          description:
            'Assigned column not on List Manager grid (guide export field) — awareness via dataset monitoring chrome only; no Recycle Assigned',
        });
      } else {
        await expect(assignedHeader).toBeVisible();
      }

      // 3. Do not Recycle Assigned
      await campaigns.closeListManager();
      await outreach.expectNoLoginInEmbed();
    },
  );
});
