import {
  expect,
  type Frame,
  type FrameLocator,
  type Locator,
  type Page,
} from '@playwright/test';
import { BasePage } from '../BasePage';

/** Sidebar collapse panel ids observed in ContactSPACE shell (Users lives under #sidebarEmail). */
export type OutreachSidebarGroup =
  | 'sidebarDashboards'
  | 'sidebarData'
  | 'sidebarReporting'
  | 'sidebarEmail'
  | 'sidebarSetup';

/**
 * Embedded Outreach / ContactSPACE Admin iframe under Core Config app-outbound.
 * Frame-aware locators; never mutates campaigns / data / users.
 *
 * Locators that use href / id: condensed left rail hides accessible names on
 * side-nav links (getByRole count stays 0), so href/#sidebar* selectors are required.
 */
export class OutreachAdminFrame extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  /** Prefer title="Outbound"; fall back to outreach-admin src path. */
  iframe(): Locator {
    return this.page
      .locator('iframe[title="Outbound"]')
      .or(this.page.locator('iframe[src*="outreach-admin"]'));
  }

  frame(): FrameLocator {
    // title preferred; src path is the embedding design fallback
    return this.page.frameLocator(
      'iframe[title="Outbound"], iframe[src*="outreach-admin"]',
    );
  }

  /**
   * Nested ContactSPACE content under the shell (admin_nomenu / ofcom dashboards).
   * Prefer src match so blank named helper iframes on Campaigns are skipped.
   */
  nestedFrame(): FrameLocator {
    return this.frame().frameLocator(
      'iframe[src*="admin_nomenu"], iframe[src*="dashboards/"]',
    );
  }

  nestedIframe(): Locator {
    return this.frame().locator(
      'iframe[src*="admin_nomenu"], iframe[src*="dashboards/"]',
    );
  }

  async expectEmbedPresent() {
    await expect(this.iframe().first()).toBeVisible({ timeout: 60_000 });
    const src = await this.iframe().first().getAttribute('src');
    expect(src ?? '').toMatch(/\/app\/outreach-admin\//);
  }

  async expectNoLoginInEmbed() {
    await expect(this.frame().locator('#username')).toHaveCount(0);
    await expect(this.frame().locator('#password')).toHaveCount(0);
  }

  /**
   * Wait for authenticated Campaigns chrome after possible SSO redirect interstitial.
   */
  async expectAuthenticatedCampaignsChrome() {
    await this.expectEmbedPresent();
    await this.expectNoLoginInEmbed();

    const campaignsChrome = this.frame()
      .getByText(/Infinity Outbound\s*\|\s*Campaigns/i)
      .or(this.frame().getByText(/Outbound Campaigns/i))
      .or(this.frame().getByText(/Infinity Outbound/i));

    await expect(campaignsChrome.first()).toBeVisible({ timeout: 60_000 });
    await this.expectNoLoginInEmbed();
  }

  /** Condensed-rail group toggle — href targets Bootstrap collapse panel id. */
  sidebarGroupLink(group: OutreachSidebarGroup): Locator {
    return this.frame().locator(`a.side-nav-link[href="#${group}"]`);
  }

  /** Leaf / top-level shell navigation by cs-*.html path fragment. */
  menuLinkByHref(hrefPart: string): Locator {
    return this.frame().locator(`a[href*="${hrefPart}"]`);
  }

  campaignsNavLink(): Locator {
    return this.frame().locator('a.side-nav-link[href*="cs-campaigns.html"]');
  }

  complianceNavLink(): Locator {
    return this.frame().locator('a.side-nav-link[href*="cs-compliance.html"]');
  }

  /**
   * Shell document URL inside the Outreach iframe (parent iframe[src] often stays
   * at /app/outreach-admin/ while the frame navigates to cs-*.html).
   */
  shellFrame(): Frame | undefined {
    return this.page
      .frames()
      .find(
        (f) =>
          /\/app\/outreach-admin\//.test(f.url()) &&
          !/\/admin_nomenu\//.test(f.url()) &&
          !/\/dashboards\//.test(f.url()),
      );
  }

  shellFrameUrl(): string {
    return this.shellFrame()?.url() ?? '';
  }

  sidebarPanel(group: OutreachSidebarGroup): Locator {
    return this.frame().locator(`#${group}`);
  }

  /**
   * Condensed left rail: hover the group icon to open the flyout of leaf links.
   * (Clicking href="#sidebar*" is unreliable for Bootstrap `show` under headless.)
   */
  async expandSidebarGroup(group: OutreachSidebarGroup) {
    const toggle = this.sidebarGroupLink(group);
    await expect(toggle).toBeVisible({ timeout: 15_000 });
    await toggle.hover();
    await expect(this.sidebarPanel(group).locator('a').first()).toBeVisible({
      timeout: 15_000,
    });
  }

  /** Alias used by inventory scenarios — same hover flyout reveal. */
  async revealSidebarLeaves(group: OutreachSidebarGroup) {
    await this.expandSidebarGroup(group);
  }

  /**
   * Open a menu leaf: hover parent group when needed, click cs-*.html link,
   * wait for shell frame URL + nested admin_nomenu when expected.
   *
   * Grouped leaves use force:true because Playwright's actionability hover
   * moves off the parent icon and closes the condensed flyout before click.
   */
  async openMenuLeaf(options: {
    hrefPart: string;
    group?: OutreachSidebarGroup | null;
    expectNested?: boolean;
  }) {
    const { hrefPart, group = null, expectNested = true } = options;

    const link = this.menuLinkByHref(hrefPart).first();

    if (group) {
      await this.expandSidebarGroup(group);
      // Condensed rail: flyout often closes (or leaf stays `hidden`) before actionability.
      // Force-click the attached href leaf — do not wait for toBeVisible.
      await this.sidebarGroupLink(group).hover();
      await expect(link).toBeAttached({ timeout: 15_000 });
      // Flyout leaves can stay CSS-hidden; force click, then DOM click fallback
      await link.click({ force: true }).catch(async () => {
        await link.evaluate((el: HTMLElement) => el.click());
      });
    } else {
      await expect(link).toBeVisible({ timeout: 15_000 });
      await link.click();
    }

    // Parent iframe[src] does not update; assert the shell Frame URL instead
    await expect
      .poll(() => this.shellFrameUrl(), { timeout: 30_000 })
      .toContain(hrefPart);

    if (expectNested) {
      await expect(this.nestedIframe().first()).toBeAttached({ timeout: 30_000 });
      await expect
        .poll(
          async () => (await this.nestedIframe().first().getAttribute('src')) ?? '',
          { timeout: 30_000 },
        )
        .toMatch(/admin_nomenu|dashboards\//);
    } else {
      await expect(this.nestedIframe()).toHaveCount(0);
    }

    await this.expectNoLoginInEmbed();
  }

  shellHeading(): Locator {
    return this.frame().locator('h1, h2, h3, .page-title').first();
  }

  /**
   * Shell chrome title strip e.g. "Infinity Outbound | Dashboards".
   * Scoped to headings so condensed sidebar leaf labels are not matched.
   */
  shellTitleText(pattern: RegExp): Locator {
    return this.frame()
      .locator('h1, h2, h3, .page-title')
      .filter({ hasText: pattern })
      .first();
  }
}
