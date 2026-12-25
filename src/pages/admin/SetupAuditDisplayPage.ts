import { expect, type FrameLocator, type Locator, type Page } from '@playwright/test';
import { BasePage } from '../BasePage';
import { OutreachAdminFrame } from './OutreachAdminFrame';
import { SetupSettingsPage } from './CampaignsPage';

/**
 * Setup › Audit Trail (`cs-setup-audit-trail.html` → `audittrail.php`) and
 * Setup › Campaign Settings panes for Campaign Display + Time Zone
 * (`#initiativedisplay`, `#timezonesettings` / `#seltimezone`).
 *
 * Campaign Display may hide/restore automation campaigns only. Never mutate
 * account Time Zone. Never click Buy Licenses / payments.
 */
export class SetupAuditDisplayPage extends BasePage {
  readonly outreach: OutreachAdminFrame;
  readonly settings: SetupSettingsPage;

  constructor(page: Page, outreach?: OutreachAdminFrame) {
    super(page);
    this.outreach = outreach ?? new OutreachAdminFrame(page);
    this.settings = new SetupSettingsPage(page, this.outreach);
  }

  content(): FrameLocator {
    return this.outreach.nestedFrame();
  }

  // --- Audit Trail ---

  async openAuditTrail() {
    await this.outreach.openMenuLeaf({
      hrefPart: 'cs-setup-audit-trail.html',
      group: 'sidebarSetup',
    });
    await expect(this.outreach.shellTitleText(/Audit Trail/i)).toBeVisible({
      timeout: 30_000,
    });
    await expect(this.outreach.nestedIframe().first()).toHaveAttribute(
      'src',
      /audittrail\.php/i,
    );
    await expect(this.auditActivitiesHeading()).toBeVisible({ timeout: 30_000 });
  }

  searchCriteriaHeading(): Locator {
    return this.content().getByRole('heading', { name: /Search Criteria/i });
  }

  auditActivitiesHeading(): Locator {
    return this.content().getByText(/Audit Trail Activities/i).first();
  }

  auditCampaignSelect(): Locator {
    // id from live inventory — All Campaigns + campaigns
    return this.content().locator('#audittrailform #initiative').or(this.content().locator('#initiative'));
  }

  fromDateInput(): Locator {
    return this.content().locator('#fromdate');
  }

  toDateInput(): Locator {
    return this.content().locator('#todate');
  }

  goButton(): Locator {
    return this.content()
      .locator('#godate')
      .or(this.content().getByRole('button', { name: /^Go/i }));
  }

  auditColumnHeader(name: RegExp): Locator {
    return this.content().getByRole('columnheader', { name }).first();
  }

  async searchAudit(options?: { campaignName?: string; from?: string; to?: string }) {
    await expect(this.goButton()).toBeVisible({ timeout: 15_000 });

    if (options?.campaignName) {
      const select = this.auditCampaignSelect();
      await expect(select).toBeAttached({ timeout: 10_000 });
      const labels = await select.evaluate((el: HTMLSelectElement) =>
        [...el.options].map((o) => (o.textContent ?? '').trim()),
      );
      const needle = options.campaignName.trim().toLowerCase();
      const match = labels.find(
        (l) => l.toLowerCase() === needle || l.toLowerCase().includes(needle),
      );
      if (match) {
        await select.selectOption({ label: match });
      } else {
        await select.selectOption({ label: 'All Campaigns' }).catch(() => undefined);
      }
    }

    if (options?.from) {
      await this.fromDateInput().fill(options.from);
    }
    if (options?.to) {
      await this.toDateInput().fill(options.to);
    }

    // Form POST reloads nested audittrail.php — submit in-frame, then re-assert chrome
    await Promise.all([
      this.content()
        .locator('body')
        .evaluate(() => {
          const form = document.querySelector('#audittrailform') as HTMLFormElement | null;
          if (form) {
            form.submit();
            return;
          }
          const btn = document.querySelector('#godate') as HTMLElement | null;
          btn?.click();
        }),
      this.page
        .waitForEvent('framenavigated', { timeout: 30_000 })
        .catch(() => undefined),
    ]);
    await expect(this.auditActivitiesHeading()).toBeVisible({ timeout: 60_000 });
    await expect(this.goButton()).toBeVisible({ timeout: 30_000 });
  }

  // --- Campaign Display / Time Zone (Settings) ---

  async openCampaignSettings() {
    await this.settings.openCampaignSettings();
  }

  private async openSettingsPane(href: string, paneId: string, linkName: RegExp) {
    await this.openCampaignSettings();
    // Wait for settings body chrome before pane links (condensed nav can lag)
    await expect(
      this.content().getByText('Phone Numbers', { exact: true }).first(),
    ).toBeVisible({ timeout: 30_000 });

    const nav = this.content()
      .locator(`a[href="${href}"]`)
      .or(this.content().getByRole('link', { name: linkName }))
      .or(this.content().locator(`a`, { hasText: linkName }));
    await expect(nav.first()).toBeAttached({ timeout: 30_000 });
    await nav.first().evaluate((el: HTMLElement) => {
      el.scrollIntoView({ block: 'nearest' });
      el.click();
    });
    await expect(this.content().locator(`#${paneId}`)).toBeVisible({ timeout: 15_000 });
  }

  async openCampaignDisplay() {
    await this.openSettingsPane('#initiativedisplay', 'initiativedisplay', /Campaign Display/i);
    await expect(this.visibleCampaignsLabel()).toBeVisible({ timeout: 15_000 });
    await expect(this.hiddenCampaignsLabel()).toBeVisible({ timeout: 15_000 });
  }

  async openTimeZone() {
    await this.openSettingsPane('#timezonesettings', 'timezonesettings', /Time Zone/i);
    await expect(this.timezoneSelect()).toBeVisible({ timeout: 15_000 });
  }

  visibleCampaignsLabel(): Locator {
    return this.content().getByText(/Visible Campaigns/i).first();
  }

  hiddenCampaignsLabel(): Locator {
    return this.content().getByText(/Hidden Campaigns/i).first();
  }

  visibleCampaignsSelect(): Locator {
    return this.content().locator('#visibleInitiatives');
  }

  hiddenCampaignsSelect(): Locator {
    return this.content().locator('#hiddenInitiatives');
  }

  /** Move selected visible → hidden (`addColumn()`). */
  moveToHiddenButton(): Locator {
    return this.content()
      .locator('#initiativedisplay button[onclick="addColumn()"]')
      .or(this.content().locator('#initiativedisplay').getByRole('button', { name: /^→$/ }));
  }

  /** Move selected hidden → visible (`removeColumn()`). */
  moveToVisibleButton(): Locator {
    return this.content()
      .locator('#initiativedisplay button[onclick="removeColumn()"]')
      .or(this.content().locator('#initiativedisplay').getByRole('button', { name: /^←$/ }));
  }

  saveDisplayButton(): Locator {
    return this.content().locator('#saveInitiative');
  }

  async visibleOptionLabels(): Promise<string[]> {
    return this.visibleCampaignsSelect().evaluate((el: HTMLSelectElement) =>
      [...el.options].map((o) => (o.textContent ?? '').trim()).filter(Boolean),
    );
  }

  async hiddenOptionLabels(): Promise<string[]> {
    return this.hiddenCampaignsSelect().evaluate((el: HTMLSelectElement) =>
      [...el.options].map((o) => (o.textContent ?? '').trim()).filter(Boolean),
    );
  }

  async waitForDisplayOptions(timeout = 30_000) {
    await expect
      .poll(
        async () =>
          (await this.visibleOptionLabels()).length + (await this.hiddenOptionLabels()).length,
        { timeout },
      )
      .toBeGreaterThan(0);
  }

  /**
   * Hide a campaign that is currently in Visible. Only call for automation names.
   * Note: addColumn() already POSTs a partial save; Save All / saveInitiativeSettings
   * persists full visible+hidden sets and reloads settings.php.
   */
  async hideCampaign(campaignName: string) {
    await this.waitForDisplayOptions();
    const visible = await this.visibleOptionLabels();
    const match =
      visible.find((l) => l.toLowerCase() === campaignName.toLowerCase()) ??
      visible.find((l) => l.toLowerCase().includes(campaignName.toLowerCase()));
    if (!match) {
      throw new Error(
        `Campaign "${campaignName}" not in Visible list; got: ${visible.slice(0, 20).join(' | ')}`,
      );
    }
    await this.visibleCampaignsSelect().selectOption({ label: match });
    // Prefer in-frame addColumn so the product partial-post runs once
    await this.content().locator('body').evaluate(() => {
      const w = window as unknown as { addColumn?: () => void };
      if (typeof w.addColumn !== 'function') {
        throw new Error('addColumn() is not defined');
      }
      w.addColumn();
    });
    await this.saveDisplayIfNeeded();
  }

  /**
   * Restore a campaign from Hidden → Visible.
   */
  async restoreCampaign(campaignName: string) {
    await this.openCampaignDisplay();
    await this.waitForDisplayOptions();
    const hidden = await this.hiddenOptionLabels();
    const match =
      hidden.find((l) => l.toLowerCase() === campaignName.toLowerCase()) ??
      hidden.find((l) => l.toLowerCase().includes(campaignName.toLowerCase()));
    if (!match) {
      // Already visible — success for cleanup
      const visible = await this.visibleOptionLabels();
      if (visible.some((l) => l.toLowerCase().includes(campaignName.toLowerCase()))) {
        return;
      }
      throw new Error(
        `Campaign "${campaignName}" not in Hidden (or Visible) for restore; hidden=${hidden.slice(0, 15).join(' | ')}`,
      );
    }
    await this.hiddenCampaignsSelect().selectOption({ label: match });
    await this.content().locator('body').evaluate(() => {
      const w = window as unknown as { removeColumn?: () => void };
      if (typeof w.removeColumn !== 'function') {
        throw new Error('removeColumn() is not defined');
      }
      w.removeColumn();
    });
    await this.saveDisplayIfNeeded();
  }

  private async saveDisplayIfNeeded() {
    const save = this.saveDisplayButton();
    // After shuttle move, Save becomes visible — prefer clicking it
    await expect
      .poll(async () => save.isVisible().catch(() => false), { timeout: 10_000 })
      .toBeTruthy()
      .catch(() => undefined);

    // Live saveInitiativeSettings(): POST settingshelper.php then location.reload()
    const savePost = this.page.waitForResponse(
      (r) => r.request().method() === 'POST' && /settingshelper\.php/i.test(r.url()),
      { timeout: 30_000 },
    );

    if (await save.isVisible().catch(() => false)) {
      await Promise.all([savePost, save.click()]);
    } else {
      await Promise.all([
        savePost,
        this.content().locator('body').evaluate(() => {
          const w = window as unknown as { saveInitiativeSettings?: () => void };
          if (typeof w.saveInitiativeSettings !== 'function') {
            throw new Error('saveInitiativeSettings() is not defined');
          }
          w.saveInitiativeSettings();
        }),
      ]);
    }

    // Nested settings.php reloads after save — wait then re-open Campaign Display pane
    await expect(this.outreach.nestedIframe().first()).toHaveAttribute(
      'src',
      /settings\.php/i,
      { timeout: 30_000 },
    );
    await expect(
      this.content().getByText('Phone Numbers', { exact: true }).first(),
    ).toBeVisible({ timeout: 30_000 });
    const displayNav = this.content()
      .locator('a[href="#initiativedisplay"]')
      .or(this.content().locator('a', { hasText: /Campaign Display/i }));
    await expect(displayNav.first()).toBeAttached({ timeout: 30_000 });
    await displayNav.first().evaluate((el: HTMLElement) => {
      el.scrollIntoView({ block: 'nearest' });
      el.click();
    });
    await expect(this.content().locator('#initiativedisplay')).toBeVisible({ timeout: 15_000 });
    await this.waitForDisplayOptions();
  }

  timezoneSelect(): Locator {
    // Account TZ — never confuse with campaign #initiativetimezone
    return this.content().locator('#seltimezone');
  }

  timezoneHeading(): Locator {
    return this.content().getByText(/Time Zone Settings/i).first();
  }

  async readSelectedTimezone(): Promise<{ value: string; label: string }> {
    return this.timezoneSelect().evaluate((el: HTMLSelectElement) => ({
      value: el.value,
      label: el.options[el.selectedIndex]?.text?.trim() ?? '',
    }));
  }
}
