import { expect, type FrameLocator, type Locator, type Page } from '@playwright/test';
import { BasePage } from '../BasePage';
import { OutreachAdminFrame } from './OutreachAdminFrame';

export type CampaignKpiValues = {
  contactsPerHour: string;
  completesPerHour: string;
  conversionsPerHour: string;
  conversionsPercent: string;
};

/**
 * Setup › KPI Manager (`cs-setup-kpis.html` → `initiativekpis.php`).
 *
 * Per-row Save uses `savekpis(id)` → GET `savekpis.php`.
 * Never click Delete Campaign KPIs / `deletekpis()` — clear fields + Save instead.
 * Only mutate rows for disposable automation-prefix campaigns.
 */
export class KpiManagerPage extends BasePage {
  readonly outreach: OutreachAdminFrame;

  constructor(page: Page, outreach?: OutreachAdminFrame) {
    super(page);
    this.outreach = outreach ?? new OutreachAdminFrame(page);
  }

  content(): FrameLocator {
    return this.outreach.nestedFrame();
  }

  async open() {
    await this.outreach.openMenuLeaf({
      hrefPart: 'cs-setup-kpis.html',
      group: 'sidebarSetup',
    });
    await expect(this.outreach.shellTitleText(/Setup\s*\|\s*KPIs/i)).toBeVisible({
      timeout: 30_000,
    });
    await expect(this.outreach.nestedIframe().first()).toHaveAttribute(
      'src',
      /initiativekpis\.php/i,
    );
    await expect(this.heading()).toBeVisible({ timeout: 30_000 });
    await expect(this.table()).toBeVisible({ timeout: 30_000 });
  }

  heading(): Locator {
    return this.content().getByRole('heading', { name: /Campaign KPIs/i });
  }

  table(): Locator {
    return this.content().locator('#datasetstable');
  }

  searchInput(): Locator {
    return this.content().locator('#datasetstable_filter input');
  }

  pageLengthSelect(): Locator {
    return this.content().locator('select[name="datasetstable_length"]');
  }

  columnHeader(name: RegExp): Locator {
    return this.content().getByRole('columnheader', { name });
  }

  /** Any Save Campaign KPIs control (per-row floppy). Never click Delete. */
  saveCampaignKpisButton(): Locator {
    return this.content().locator('button[title="Save Campaign KPIs"]');
  }

  /** Present for chrome assert only — do not click. */
  deleteCampaignKpisButton(): Locator {
    return this.content().locator('button[title="Delete Campaign KPIs"]');
  }

  campaignRow(campaignName: string): Locator {
    const escaped = campaignName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return this.content()
      .locator('#datasetstable tbody tr')
      .filter({
        has: this.content()
          .locator('td')
          .nth(1)
          .filter({ hasText: new RegExp(`^\\s*${escaped}\\s*$`, 'i') }),
      });
  }

  async ensurePageLength(max = '100') {
    const length = this.pageLengthSelect();
    if (await length.isVisible().catch(() => false)) {
      await length.selectOption(max).catch(() => undefined);
    }
  }

  async searchCampaign(campaignName: string) {
    await this.ensurePageLength();
    const search = this.searchInput();
    await expect(search).toBeVisible({ timeout: 15_000 });
    await expect
      .poll(
        async () => {
          await search.fill('');
          await search.fill(campaignName);
          await search.press('Enter').catch(() => undefined);
          const row = this.campaignRow(campaignName).first();
          return (await row.isVisible().catch(() => false)) ? 'found' : 'pending';
        },
        { timeout: 60_000 },
      )
      .toBe('found');
  }

  async campaignIdFor(campaignName: string): Promise<string> {
    const row = this.campaignRow(campaignName).first();
    await expect(row).toBeVisible({ timeout: 15_000 });
    const id = ((await row.locator('td').nth(0).textContent()) || '').trim();
    if (!id) {
      throw new Error(`No Campaign ID for KPI row "${campaignName}"`);
    }
    return id;
  }

  contactsPerHourInput(campaignId: string): Locator {
    return this.content().locator(`#cph${campaignId}`);
  }

  completesPerHourInput(campaignId: string): Locator {
    return this.content().locator(`#tph${campaignId}`);
  }

  conversionsPerHourInput(campaignId: string): Locator {
    return this.content().locator(`#nph${campaignId}`);
  }

  conversionsPercentInput(campaignId: string): Locator {
    return this.content().locator(`#npc${campaignId}`);
  }

  rowSaveButton(campaignName: string): Locator {
    return this.campaignRow(campaignName)
      .first()
      .locator('button[title="Save Campaign KPIs"]');
  }

  rowDeleteButton(campaignName: string): Locator {
    return this.campaignRow(campaignName)
      .first()
      .locator('button[title="Delete Campaign KPIs"]');
  }

  async readKpis(campaignName: string): Promise<CampaignKpiValues> {
    const id = await this.campaignIdFor(campaignName);
    return {
      contactsPerHour: await this.contactsPerHourInput(id).inputValue(),
      completesPerHour: await this.completesPerHourInput(id).inputValue(),
      conversionsPerHour: await this.conversionsPerHourInput(id).inputValue(),
      conversionsPercent: await this.conversionsPercentInput(id).inputValue(),
    };
  }

  /** Empty or UI-coerced zero (`0`, `0.0`, `0.00`) after clear. */
  static isClearedKpiValue(value: string): boolean {
    const v = value.trim();
    if (v === '') return true;
    return /^0+(\.0+)?$/.test(v);
  }

  /**
   * Number inputs reject Playwright `fill('')` (value stays). Clear via DOM when blank;
   * otherwise fill the disposable value. Labs may coerce empty → `0` on blur — both OK.
   */
  private async writeKpiInput(input: Locator, value: string) {
    await expect(input).toBeVisible({ timeout: 10_000 });
    if (value === '') {
      await input.click({ clickCount: 3 }).catch(() => undefined);
      await input.press('Backspace').catch(() => undefined);
      await input.evaluate((el: HTMLInputElement) => {
        el.focus();
        el.value = '';
        el.dispatchEvent(new Event('input', { bubbles: true }));
        el.dispatchEvent(new Event('change', { bubbles: true }));
      });
      await expect
        .poll(async () => KpiManagerPage.isClearedKpiValue(await input.inputValue()), {
          timeout: 5_000,
        })
        .toBe(true);
      return;
    }
    await input.fill(value);
    await expect(input).toHaveValue(value, { timeout: 5_000 });
  }

  async fillKpis(campaignName: string, values: CampaignKpiValues) {
    const id = await this.campaignIdFor(campaignName);
    await this.writeKpiInput(this.contactsPerHourInput(id), values.contactsPerHour);
    await this.writeKpiInput(this.completesPerHourInput(id), values.completesPerHour);
    await this.writeKpiInput(this.conversionsPerHourInput(id), values.conversionsPerHour);
    await this.writeKpiInput(this.conversionsPercentInput(id), values.conversionsPercent);
  }

  /**
   * Save the selected campaign row via Save Campaign KPIs (never Delete).
   * Live: GET admin_nomenu/savekpis.php?initiativeid=…&cph=…&tph=…&nph=…&npc=…
   */
  async saveRow(campaignName: string) {
    const id = await this.campaignIdFor(campaignName);
    const save = this.rowSaveButton(campaignName);
    await expect(save).toBeVisible({ timeout: 10_000 });

    const saved = this.page.waitForResponse(
      (r) =>
        /savekpis\.php/i.test(r.url()) &&
        r.request().method() === 'GET' &&
        r.url().includes(`initiativeid=${id}`),
      { timeout: 30_000 },
    );

    // Prefer savekpis(id) on the nested frame — pointer clicks can miss under overlays.
    const invoked = await this.content()
      .locator('body')
      .evaluate((initiativeId) => {
        const w = window as unknown as { savekpis?: (id: number | string) => void };
        if (typeof w.savekpis !== 'function') return false;
        w.savekpis(initiativeId);
        return true;
      }, id)
      .catch(() => false);

    if (!invoked) {
      await save.click();
    }

    const response = await saved;
    expect(response.ok(), `savekpis.php failed: ${response.status()}`).toBeTruthy();
  }

  /**
   * Clear KPI fields for one disposable campaign and Save (prefer over Delete Campaign KPIs).
   * Never clicks Delete — blanks `#cph/#tph/#nph/#npc` then `savekpis.php`.
   * Read-back accepts empty or zeros when the UI coerces blanks.
   */
  async clearAndSave(campaignName: string, options?: { expectCleared?: boolean }) {
    await this.fillKpis(campaignName, {
      contactsPerHour: '',
      completesPerHour: '',
      conversionsPerHour: '',
      conversionsPercent: '',
    });
    // Confirm cleared (or zero-coerced) before Save so old digits are not re-posted
    const blanked = await this.readKpis(campaignName);
    expect(
      KpiManagerPage.isClearedKpiValue(blanked.contactsPerHour) &&
        KpiManagerPage.isClearedKpiValue(blanked.completesPerHour) &&
        KpiManagerPage.isClearedKpiValue(blanked.conversionsPerHour) &&
        KpiManagerPage.isClearedKpiValue(blanked.conversionsPercent),
      `KPI fields not cleared before Save for "${campaignName}": ${JSON.stringify(blanked)}`,
    ).toBe(true);

    await this.saveRow(campaignName);

    if (options?.expectCleared === false) {
      return;
    }

    await expect
      .poll(
        async () => {
          const values = await this.readKpis(campaignName);
          const cleared =
            KpiManagerPage.isClearedKpiValue(values.contactsPerHour) &&
            KpiManagerPage.isClearedKpiValue(values.completesPerHour) &&
            KpiManagerPage.isClearedKpiValue(values.conversionsPerHour) &&
            KpiManagerPage.isClearedKpiValue(values.conversionsPercent);
          return cleared ? 'cleared' : JSON.stringify(values);
        },
        { timeout: 30_000 },
      )
      .toBe('cleared');
  }
}
