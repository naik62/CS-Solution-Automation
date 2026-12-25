import { expect, type FrameLocator, type Locator, type Page } from '@playwright/test';
import { BasePage } from '../BasePage';
import { OutreachAdminFrame } from './OutreachAdminFrame';

/**
 * Data › Callback Manager (`cs-data-callback-manager.html` → `datacallbackmanager.php`).
 *
 * Missing Callback Finder selects (live ids):
 * `#callbackuserfinder`, `#callbackinitiativefinder`, `#callbackoutcomefinder`.
 * Do not use Callback Manager / Assign selects (`#calendaruser`, `#callbackuser`, …).
 */
export class CallbackManagerPage extends BasePage {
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
      hrefPart: 'cs-data-callback-manager.html',
      group: 'sidebarData',
    });
    await expect(
      this.outreach.shellTitleText(/Callback Manager/i),
    ).toBeVisible({ timeout: 30_000 });
    await expect(this.outreach.nestedIframe().first()).toHaveAttribute(
      'src',
      /datacallbackmanager\.php/i,
    );
    await expect(this.callbackManagerHeading()).toBeVisible({ timeout: 30_000 });
  }

  callbackManagerHeading(): Locator {
    return this.content()
      .getByRole('heading', { name: /^Callback Manager$/i })
      .first();
  }

  missingCallbackFinderHeading(): Locator {
    return this.content().getByRole('heading', { name: /Missing Callback Finder/i });
  }

  missingCallbacksSection(): Locator {
    return this.content()
      .getByRole('heading', { name: /Missing Callbacks/i })
      .or(this.content().getByText(/Missing Callbacks/i).first());
  }

  finderUserSelect(): Locator {
    // id from live inventory — Missing Callback Finder only
    return this.content().locator('#callbackuserfinder');
  }

  finderCampaignSelect(): Locator {
    return this.content().locator('#callbackinitiativefinder');
  }

  finderOutcomeSelect(): Locator {
    return this.content().locator('#callbackoutcomefinder');
  }

  searchCallbackButton(): Locator {
    return this.content().getByRole('button', { name: /Search Callback/i }).first();
  }

  /** Callback Manager (reassign) Select User — not the Missing Callback Finder. */
  managerUserSelect(): Locator {
    return this.content().locator('#callbackuser');
  }

  managerCampaignSelect(): Locator {
    return this.content().locator('#callbackinitiative');
  }

  assignToUserSelect(): Locator {
    return this.content().locator('#callbackuserassign2');
  }

  assignToUserButton(): Locator {
    return this.content()
      .locator('#assign')
      .or(this.content().getByRole('button', { name: /^Assign to User$/i }))
      .first();
  }

  changeCallbackDatesButton(): Locator {
    return this.content()
      .locator('#datechange')
      .or(this.content().getByRole('button', { name: /Change Callback Dates/i }))
      .first();
  }

  exportToExcelButton(): Locator {
    return this.content()
      .locator('#exportbutton')
      .filter({ hasText: /Export to Excel/i })
      .or(this.content().getByRole('button', { name: /Export to Excel/i }))
      .first();
  }

  columnHeader(name: RegExp): Locator {
    return this.content().getByRole('columnheader', { name }).first();
  }

  /**
   * Missing Callbacks → Export to Excel.
   * Returns suggested filename when a download fires; empty string when the
   * control is disabled / no download (empty results OK).
   */
  async exportMissingCallbacksToExcel(): Promise<string> {
    const btn = this.exportToExcelButton();
    await expect(btn).toBeAttached({ timeout: 15_000 });

    if (!(await btn.isEnabled().catch(() => false))) {
      return '';
    }

    const downloadPromise = this.page.waitForEvent('download', { timeout: 60_000 });
    await btn.click({ force: true });
    try {
      const download = await downloadPromise;
      const filename = download.suggestedFilename();
      await download.cancel().catch(() => undefined);
      return filename;
    } catch {
      // Empty results may no-op without download — still no crash
      return '';
    }
  }

  /**
   * Search missing callbacks. Empty results are valid.
   * Prefer env Preview user / campaign when present as option labels
   * (display names — emails in env may not match).
   */
  async searchMissingCallbacks(options?: {
    user?: string;
    campaignName?: string;
  }) {
    await expect(this.missingCallbackFinderHeading()).toBeVisible({ timeout: 15_000 });
    await expect(this.searchCallbackButton()).toBeVisible({ timeout: 15_000 });
    await expect(this.finderUserSelect()).toBeAttached({ timeout: 10_000 });

    if (options?.user) {
      await this.trySelectOption(this.finderUserSelect(), options.user);
    }
    if (options?.campaignName) {
      await this.trySelectOption(this.finderCampaignSelect(), options.campaignName);
    }

    // Outcome often only "-- None --" until campaign selected — leave as-is
    await this.searchCallbackButton().click();
    await expect(this.missingCallbacksSection()).toBeVisible({ timeout: 30_000 });
  }

  private async trySelectOption(select: Locator, value: string) {
    const optionsCount = await select.locator('option').count();
    const needle = value.trim().toLowerCase();
    // Env may hold an email local-part while the UI shows a display name —
    // match by local-part / compacted alphanumerics (never hardcode addresses).
    const localPart = needle.includes('@') ? needle.split('@')[0] : needle;
    const compact = localPart.replace(/[^a-z0-9]/g, '');

    for (let i = 0; i < optionsCount; i++) {
      const text = ((await select.locator('option').nth(i).textContent()) ?? '').trim();
      const optionCompact = text.toLowerCase().replace(/[^a-z0-9]/g, '');
      if (
        text.toLowerCase() === needle ||
        text.toLowerCase() === localPart ||
        optionCompact === compact ||
        text.toLowerCase().includes(localPart)
      ) {
        await select.selectOption({ index: i });
        return;
      }
    }
    // No match — leave default (ALL / -- None --); empty search still valid
  }
}
