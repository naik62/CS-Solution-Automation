import { expect, type FrameLocator, type Locator, type Page } from '@playwright/test';
import { BasePage } from '../BasePage';
import { OutreachAdminFrame } from './OutreachAdminFrame';

export type ReportingKind = 'outbound' | 'agent';

/**
 * Reporting › Outbound (`cs-reporting-outbound.html` → `reportsoutbound.php`)
 * and Agent (`cs-reporting-agent.html` → `reportsagent2_new.php`).
 *
 * Run path: select report `#id`, set `#fromdate`/`#todate`, optional campaign via
 * `#selinitiatives` dropdown, then `updatereport(0)` (Overall). Empty results OK.
 */
export class ReportingPage extends BasePage {
  readonly outreach: OutreachAdminFrame;

  constructor(page: Page, outreach?: OutreachAdminFrame) {
    super(page);
    this.outreach = outreach ?? new OutreachAdminFrame(page);
  }

  content(): FrameLocator {
    return this.outreach.nestedFrame();
  }

  async openOutbound() {
    await this.open('outbound');
  }

  async openAgent() {
    await this.open('agent');
  }

  async open(kind: ReportingKind) {
    if (kind === 'outbound') {
      await this.outreach.openMenuLeaf({
        hrefPart: 'cs-reporting-outbound.html',
        group: 'sidebarReporting',
      });
      await expect(
        this.outreach.shellTitleText(/Reporting\s*\|\s*Outbound/i),
      ).toBeVisible({ timeout: 30_000 });
      await expect(this.outreach.nestedIframe().first()).toHaveAttribute(
        'src',
        /reportsoutbound\.php/i,
      );
    } else {
      await this.outreach.openMenuLeaf({
        hrefPart: 'cs-reporting-agent.html',
        group: 'sidebarReporting',
      });
      await expect(
        this.outreach.shellTitleText(/Reporting\s*\|\s*Agent/i),
      ).toBeVisible({ timeout: 30_000 });
      await expect(this.outreach.nestedIframe().first()).toHaveAttribute(
        'src',
        /reportsagent2_new\.php/i,
      );
    }
    await expect(this.reportResultsHeading()).toBeVisible({ timeout: 30_000 });
  }

  reportResultsHeading(): Locator {
    return this.content().getByRole('heading', { name: /Report Results/i });
  }

  reportTypeSelect(): Locator {
    // id from live inventory — Select Report
    return this.content().locator('select#id');
  }

  fromDateInput(): Locator {
    return this.content().locator('#fromdate');
  }

  toDateInput(): Locator {
    return this.content().locator('#todate');
  }

  campaignDisplayInput(): Locator {
    return this.content().locator('#selinitiatives');
  }

  campaignSearchInput(): Locator {
    return this.content().getByPlaceholder(/Search Campaigns/i);
  }

  agentDisplayInput(): Locator {
    return this.content().locator('#selagents');
  }

  resultsTable(): Locator {
    return this.content().locator('#reportresultstable');
  }

  columnHeader(name: RegExp): Locator {
    return this.resultsTable().locator('th').filter({ hasText: name }).first();
  }

  async selectReportType(labelPattern: RegExp | string) {
    const select = this.reportTypeSelect();
    await expect(select).toBeAttached({ timeout: 15_000 });
    const labels = await select.evaluate((el: HTMLSelectElement) =>
      [...el.options].map((o) => (o.textContent ?? '').trim()).filter(Boolean),
    );
    const pattern =
      typeof labelPattern === 'string'
        ? new RegExp(labelPattern.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i')
        : labelPattern;
    const match = labels.find((l) => pattern.test(l));
    if (!match) {
      // Prefer Ofcom / Dialer / first available outbound-safe option
      const fallback = labels.find((l) => /Ofcom|Dialer/i.test(l)) ?? labels[0];
      if (!fallback) {
        throw new Error(`No report types available in #id; got: ${labels.join(' | ')}`);
      }
      await select.selectOption({ label: fallback });
      return fallback;
    }
    await select.selectOption({ label: match });
    return match;
  }

  /**
   * Prefer automation campaign when listed; otherwise leave All Campaigns.
   */
  async selectCampaignIfPresent(campaignName?: string) {
    if (!campaignName) return false;
    const display = this.campaignDisplayInput();
    if ((await display.count()) === 0) return false;
    await expect(display).toBeVisible({ timeout: 10_000 });
    await display.click();

    const search = this.campaignSearchInput();
    if (await search.isVisible().catch(() => false)) {
      await search.fill(campaignName);
    }

    const escaped = campaignName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const option = this.content()
      .locator('a.dropdownitem')
      .filter({ hasText: new RegExp(escaped, 'i') })
      .first();

    if (await option.isVisible().catch(() => false)) {
      await option.click();
      return true;
    }

    const all = this.content()
      .locator('a')
      .filter({ hasText: /^All Campaigns$/i })
      .first();
    if (await all.isVisible().catch(() => false)) {
      await all.click();
    } else {
      await this.reportResultsHeading().click().catch(() => undefined);
    }
    return false;
  }

  async setDateRange(from: string, to: string) {
    await expect(this.fromDateInput()).toBeVisible({ timeout: 10_000 });
    await this.fromDateInput().fill(from);
    await this.toDateInput().fill(to);
  }

  /**
   * Generate / run report via ContactSPACE `updatereport(0)` (Overall).
   * No separate Run button in live chrome.
   */
  async runReport() {
    await this.content().locator('body').evaluate(() => {
      const w = window as unknown as { updatereport?: (n: number) => void };
      if (typeof w.updatereport !== 'function') {
        throw new Error('updatereport() is not defined on the reporting frame');
      }
      w.updatereport(0);
    });
    await expect(this.reportResultsHeading()).toBeVisible({ timeout: 30_000 });
    await expect(this.resultsTable()).toBeVisible({ timeout: 30_000 });
  }
}
