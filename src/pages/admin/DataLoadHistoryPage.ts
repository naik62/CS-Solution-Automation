import { expect, type FrameLocator, type Locator, type Page } from '@playwright/test';
import { BasePage } from '../BasePage';
import { OutreachAdminFrame } from './OutreachAdminFrame';

/**
 * Data › Data Load History (`cs-data-data-load-history.html` → `dataloadhistory.php`).
 *
 * Live Search Criteria: `#initiative` (Campaign select), From/To Date textboxes,
 * **Dataset Date** / **API Date** search buttons (no separate GO).
 */
export class DataLoadHistoryPage extends BasePage {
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
      hrefPart: 'cs-data-data-load-history.html',
      group: 'sidebarData',
    });
    await expect(
      this.outreach.shellTitleText(/Data Load History/i),
    ).toBeVisible({ timeout: 30_000 });
    await expect(this.outreach.nestedIframe().first()).toHaveAttribute(
      'src',
      /dataloadhistory\.php/i,
    );
    await expect(this.activitiesHeading()).toBeVisible({ timeout: 30_000 });
  }

  searchCriteriaHeading(): Locator {
    return this.content().getByRole('heading', { name: /Search Criteria/i });
  }

  activitiesHeading(): Locator {
    return this.content().getByRole('heading', { name: /Data Load Activities/i });
  }

  campaignSelect(): Locator {
    // id from live inventory — native select, default All Campaigns
    return this.content().locator('#initiative');
  }

  fromDateInput(): Locator {
    return this.content().getByRole('textbox', { name: /From Date/i });
  }

  toDateInput(): Locator {
    return this.content().getByRole('textbox', { name: /To Date/i });
  }

  datasetDateButton(): Locator {
    return this.content().getByRole('button', { name: /Dataset Date/i });
  }

  apiDateButton(): Locator {
    return this.content().getByRole('button', { name: /API Date/i });
  }

  activitiesTable(): Locator {
    return this.content().locator('table').filter({ hasText: /Campaign/i }).first();
  }

  columnHeader(name: RegExp): Locator {
    return this.content().getByRole('columnheader', { name }).first();
  }

  async search(options?: { campaignName?: string }) {
    const campaign = this.campaignSelect();
    await expect(campaign).toBeAttached({ timeout: 15_000 });

    if (options?.campaignName) {
      const label = options.campaignName;
      const option = campaign.locator('option', { hasText: new RegExp(`^${label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') });
      if ((await option.count()) > 0) {
        await campaign.selectOption({ label });
      } else {
        // Quiet lab / campaign not listed — keep All Campaigns
        await campaign.selectOption({ label: 'All Campaigns' }).catch(() => undefined);
      }
    }

    // Live UI searches via Dataset Date / API Date (no GO button)
    await expect(this.datasetDateButton()).toBeVisible({ timeout: 30_000 });
    await this.datasetDateButton().click();
    await expect(this.activitiesHeading()).toBeVisible({ timeout: 30_000 });
  }

  /** Activity row matching dataset display name (env upload name). */
  activityRow(datasetName: string): Locator {
    const escaped = datasetName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return this.content()
      .locator('table tbody tr')
      .filter({ hasText: new RegExp(escaped, 'i') });
  }
}
