import {
  expect,
  type FrameLocator,
  type Locator,
  type Page,
} from '@playwright/test';
import { BasePage } from '../BasePage';
import { OutreachAdminFrame } from './OutreachAdminFrame';

export type ComplianceTab = 'configuration' | 'marketplace' | 'adherence' | 'log';

const TAB_HREF: Record<ComplianceTab, string> = {
  configuration: '#compliance-configuration',
  marketplace: '#compliance-marketplace',
  adherence: '#compliance-adherence',
  log: '#compliance-log',
};

/**
 * Compliance shell (`cs-compliance.html`) — no nested `admin_nomenu` iframe.
 * Read-only helpers only: never click Mark compliant / Mark non-compliant,
 * Remove pack, Buy Licenses, Publish, or Start/Play.
 */
export class CompliancePage extends BasePage {
  readonly outreach: OutreachAdminFrame;

  constructor(page: Page, outreach?: OutreachAdminFrame) {
    super(page);
    this.outreach = outreach ?? new OutreachAdminFrame(page);
  }

  /** Shell FrameLocator (Compliance body lives here — not nested). */
  shell(): FrameLocator {
    return this.outreach.frame();
  }

  async open() {
    await this.outreach.openMenuLeaf({
      hrefPart: 'cs-compliance.html',
      group: null,
      expectNested: false,
    });
    await expect(this.tabLink('configuration')).toBeVisible({ timeout: 30_000 });
    await expect(this.outreach.nestedIframe()).toHaveCount(0);
  }

  tabLink(tab: ComplianceTab): Locator {
    return this.shell().locator(`a[href="${TAB_HREF[tab]}"]`);
  }

  tabPane(tab: ComplianceTab): Locator {
    return this.shell().locator(TAB_HREF[tab]);
  }

  async selectTab(tab: ComplianceTab) {
    const link = this.tabLink(tab);
    await expect(link).toBeAttached({ timeout: 15_000 });
    // Skip click when already active — chrome (left rail / topbar) often intercepts
    // a no-op re-click on the Configuration tab after open().
    const alreadyActive = await link.evaluate((el) =>
      el.classList.contains('active'),
    );
    if (!alreadyActive) {
      // Force: condensed shell chrome can sit above Bootstrap tab links
      await link.click({ force: true });
    }
    await expect(link).toHaveClass(/active/, { timeout: 15_000 });
    await expect(this.tabPane(tab)).toHaveClass(/active/, { timeout: 15_000 });
  }

  /** Configuration AJAX body (`#compliance-configuration-body`). */
  configurationBody(): Locator {
    return this.shell().locator('#compliance-configuration-body');
  }

  requiredCompliancesHeading(): Locator {
    return this.shell()
      .locator('#compliance-required-packs')
      .getByRole('heading', { name: /Required compliances/i });
  }

  requiredPackList(): Locator {
    return this.shell().locator('#compliance-required-packs ul');
  }

  /** Soft-match Ofcom rule id token (CONNECT / ABANDON / CLI / RING ± OFCOM- prefix). */
  ofcomRuleText(token: RegExp): Locator {
    return this.requiredPackList().getByText(token);
  }

  campaignsHeading(): Locator {
    return this.configurationBody().getByRole('heading', { name: /^Campaigns$/i });
  }

  campaignSearch(): Locator {
    return this.shell().locator('#compliance-campaign-search');
  }

  campaignTable(): Locator {
    // Configuration pane has a single campaigns table wrapping #compliance-campaign-rows
    return this.configurationBody().locator('table').first();
  }

  campaignColumnHeader(name: RegExp): Locator {
    return this.campaignTable().getByRole('columnheader', { name });
  }

  campaignRows(): Locator {
    return this.shell().locator('#compliance-campaign-rows tr');
  }

  campaignRowByName(name: string | RegExp): Locator {
    return this.campaignRows().filter({ hasText: name });
  }

  /** Present for assertions only — never click (mutating). */
  markToggleButtons(): Locator {
    return this.configurationBody().locator('button[data-action="toggle-campaign"]');
  }

  marketplaceIntro(): Locator {
    return this.tabPane('marketplace').getByText(
      /Available and upcoming packs|not an external store/i,
    );
  }

  adherenceIntro(): Locator {
    return this.tabPane('adherence').getByText(
      /Allowed with no breach|Adherence/i,
    );
  }

  logIntro(): Locator {
    return this.tabPane('log').getByText(/Decisions recorded/i);
  }

  /**
   * Wait until Configuration AJAX replaces the initial Loading… placeholder
   * with Ofcom rule chrome.
   */
  async expectConfigurationLoaded() {
    await this.selectTab('configuration');
    await expect(this.ofcomRuleText(/OFCOM-CONNECT|CONNECT/i).first()).toBeVisible({
      timeout: 60_000,
    });
    await expect(this.requiredCompliancesHeading()).toBeVisible();
  }
}
