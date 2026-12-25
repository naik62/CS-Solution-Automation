import {
  expect,
  type FrameLocator,
  type Locator,
  type Page,
} from '@playwright/test';
import { BasePage } from '../BasePage';
import { OutreachAdminFrame } from './OutreachAdminFrame';

/**
 * Dashboards › Outbound (`cs-dashboards.html` → `admin_nomenu`) and
 * Ofcom Compliance (`cs-dashboard-ofcom.html` → `dashboards/ofcom.php`).
 *
 * Live "Expand" controls open `target=_blank` pages (e.g. `dashboardagent.php`).
 * Never click Save All on the custom dashboard builder.
 */
export class DashboardsPage extends BasePage {
  readonly outreach: OutreachAdminFrame;

  constructor(page: Page, outreach?: OutreachAdminFrame) {
    super(page);
    this.outreach = outreach ?? new OutreachAdminFrame(page);
  }

  content(): FrameLocator {
    return this.outreach.nestedFrame();
  }

  async openOutbound() {
    await this.outreach.openMenuLeaf({
      hrefPart: 'cs-dashboards.html',
      group: 'sidebarDashboards',
    });
    await expect(
      this.outreach.shellTitleText(/Infinity Outbound\s*\|\s*Dashboards/i),
    ).toBeVisible({ timeout: 30_000 });
    await expect(this.agentsTitle()).toBeVisible({ timeout: 30_000 });
    await expect(this.outboundCallsTitle()).toBeVisible({ timeout: 30_000 });
  }

  async openOfcom() {
    await this.outreach.openMenuLeaf({
      hrefPart: 'cs-dashboard-ofcom.html',
      group: 'sidebarDashboards',
    });
    await expect(this.outreach.shellTitleText(/Ofcom/i)).toBeVisible({ timeout: 30_000 });
    await expect(this.outreach.nestedIframe().first()).toHaveAttribute(
      'src',
      /dashboards\/ofcom\.php/i,
    );
    await expect(this.ofcomHeading()).toBeVisible({ timeout: 30_000 });
  }

  agentsTitle(): Locator {
    return this.content().locator('h3.mydashboard_title', { hasText: /^Agents$/i });
  }

  outboundCallsTitle(): Locator {
    return this.content().locator('h3.mydashboard_title', { hasText: /Outbound Calls/i });
  }

  dashboardCard(title: RegExp): Locator {
    return this.content().locator('.mydashboard').filter({
      has: this.content().locator('h3.mydashboard_title', { hasText: title }),
    });
  }

  agentsCard(): Locator {
    return this.dashboardCard(/^Agents$/i);
  }

  outboundCallsCard(): Locator {
    return this.dashboardCard(/Outbound Calls/i);
  }

  /**
   * Click Expand on a tile and return the `target=_blank` popup page.
   * Caller should close the popup when done.
   */
  async expandDashboardPopup(title: RegExp): Promise<Page> {
    const [popup] = await Promise.all([
      this.page.waitForEvent('popup', { timeout: 30_000 }),
      this.content().locator('body').evaluate((body, patternSource) => {
        const re = new RegExp(patternSource, 'i');
        const titles = Array.from(body.querySelectorAll('h3.mydashboard_title'));
        const heading = titles.find((t) => re.test((t.textContent || '').trim()));
        const card = heading?.closest('.mydashboard') as HTMLElement | null;
        const link = card?.querySelector('a[href]') as HTMLAnchorElement | null;
        if (!link) {
          throw new Error(`Expand link not found for dashboard matching ${patternSource}`);
        }
        link.click();
      }, title.source),
    ]);
    await popup.waitForLoadState('domcontentloaded');
    return popup;
  }

  async expandAgentsPopup(): Promise<Page> {
    return this.expandDashboardPopup(/^Agents$/i);
  }

  async expandOutboundCallsPopup(): Promise<Page> {
    return this.expandDashboardPopup(/Outbound Calls/i);
  }

  columnHeaderOn(pageOrLocator: Page | Locator, name: RegExp): Locator {
    if ('locator' in pageOrLocator && !('waitForEvent' in pageOrLocator)) {
      return (pageOrLocator as Locator).locator('th').filter({ hasText: name }).first();
    }
    return (pageOrLocator as Page).locator('th').filter({ hasText: name }).first();
  }

  /**
   * On the Outbound Calls expanded popup, enable Auto Refresh On when present.
   */
  async enableAutoRefreshOn(popup: Page): Promise<'auto' | 'absent'> {
    const on = popup.getByText(/Auto\s*Refresh\s*On/i).first();
    await expect(on).toBeVisible({ timeout: 30_000 });
    await on.click();
    return 'auto';
  }

  /**
   * Open Add New Dashboard chrome and prove Save All exists on the modify builder.
   * Cancels / closes without clicking Save All.
   */
  async openBuilderWithoutSave() {
    // Live: #addCustomDashboardModal (Add New) + #modifyCustomDashboardModal (Save All)
    await this.content().locator('#addCustomDashboardModal').evaluate((m: HTMLElement) => {
      m.classList.add('in', 'show');
      m.style.display = 'block';
    });
    await expect(
      this.content().locator('#addCustomDashboardModal .modal-title', {
        hasText: /Add New Dashboard/i,
      }),
    ).toBeVisible({ timeout: 15_000 });
    await expect(this.content().locator('#addCustomDashCancel')).toBeVisible();

    await this.content().locator('#modifyCustomDashboardModal').evaluate((m: HTMLElement) => {
      m.classList.add('in', 'show');
      m.style.display = 'block';
    });
    await expect(this.saveAllButton()).toBeVisible({ timeout: 15_000 });
  }

  saveAllButton(): Locator {
    return this.content().locator('#modifyCustomDashboardModalSaveAll');
  }

  /** Cancel Add New + close Modify without Save All. */
  async cancelBuilder() {
    // Modify modal sits above Add New — hide via DOM (never Save All)
    await this.content().locator('body').evaluate(() => {
      for (const id of [
        'modifyCustomDashboardModal',
        'addCustomDashboardModal',
        'customDashManagerModal',
      ]) {
        const m = document.getElementById(id);
        if (m) {
          m.classList.remove('in', 'show');
          (m as HTMLElement).style.display = 'none';
        }
      }
      document.querySelectorAll('.modal-backdrop').forEach((b) => b.remove());
      document.body.classList.remove('modal-open');
    });
    await expect(this.saveAllButton()).toBeHidden({ timeout: 10_000 });
  }

  ofcomHeading(): Locator {
    return this.content().getByText(/Ofcom Realtime/i).first();
  }

  ofcomColumnHeader(name: RegExp): Locator {
    return this.content().getByRole('columnheader', { name }).first();
  }
}
