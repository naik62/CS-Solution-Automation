import { expect, type Locator, type Page } from '@playwright/test';
import { BasePage } from '../BasePage';
import { KeycloakLoginPage } from '../auth/KeycloakLoginPage';

/**
 * Infinity Core Config Admin shell — left/icon nav and main content region.
 * Non-destructive: never clicks New / Create / Edit / Delete / Save.
 */
export class AdminShellPage extends BasePage {
  readonly main: Locator;

  constructor(page: Page) {
    super(page);
    this.main = page.getByRole('main');
  }

  async loginAsAdmin() {
    const login = new KeycloakLoginPage(this.page);
    await login.login('admin');
  }

  async expectAdminShell() {
    await expect(this.page).toHaveURL(/\/app\/core-config-ui\//);
    await expect(this.page).toHaveTitle(/Avaya Infinity Admin/i);
    await this.expectNoKeycloakChallenge();
  }

  /** Core Config home / Dashboard root. */
  homeLink(): Locator {
    return this.page.getByRole('link', { name: /^Home$/i });
  }

  avayaLogoLink(): Locator {
    return this.page.getByRole('link', { name: /Avaya Logo/i });
  }

  /**
   * Any Outbound entry (expanded label or condensed rail).
   * Prefer the dedicated text / rail helpers when asserting a specific entry point.
   */
  outboundCampaignsLink(): Locator {
    return this.outboundCampaignsTextLink().or(this.outboundCampaignsRailIcon());
  }

  /** Expanded nav / menu label: "Outbound Campaigns". */
  outboundCampaignsTextLink(): Locator {
    return this.page.getByRole('link', { name: /Outbound Campaigns/i });
  }

  /**
   * Condensed left-rail icon for ContactSPACE SSO entry (accessible name
   * "Outbound", not the expanded "Outbound Campaigns" label). Matches the
   * rail icon used for SSO Admin access into ContactSPACE UI.
   */
  outboundCampaignsRailIcon(): Locator {
    return this.page.getByRole('link', { name: /^Outbound$/i });
  }

  voiceGroupButton(): Locator {
    return this.page.getByRole('button', { name: /^Voice$/i });
  }

  queuesGroupButton(): Locator {
    return this.page.getByRole('button', { name: /^Queues$/i });
  }

  numbersLink(): Locator {
    return this.page.getByRole('link', { name: /^Numbers$/i });
  }

  trunksLink(): Locator {
    return this.page.getByRole('link', { name: /^Trunks$/i });
  }

  outboundRoutingLink(): Locator {
    return this.page.getByRole('link', { name: /Outbound Routing/i });
  }

  dialPlanProfilesLink(): Locator {
    return this.page.getByRole('link', { name: /Dial Plan Profiles/i });
  }

  queuesLink(): Locator {
    return this.page.getByRole('link', { name: /^Queues$/i });
  }

  async expandVoiceIfNeeded() {
    if (await this.numbersLink().first().isVisible().catch(() => false)) {
      return;
    }
    await this.voiceGroupButton().click();
    await expect(this.numbersLink().first()).toBeVisible({ timeout: 15_000 });
  }

  async expandQueuesIfNeeded() {
    if (await this.queuesLink().first().isVisible().catch(() => false)) {
      return;
    }
    await this.queuesGroupButton().click();
    await expect(this.queuesLink().first()).toBeVisible({ timeout: 15_000 });
  }

  async openHome() {
    const home = this.homeLink();
    if (await home.isVisible().catch(() => false)) {
      await home.click();
    } else {
      await this.avayaLogoLink().click();
    }
    await expect(this.page).toHaveURL(/\/app\/core-config-ui\/?$/);
    await this.expectNoKeycloakChallenge();
  }

  async openOutboundCampaigns() {
    await this.outboundCampaignsLink().first().click();
    await expect(this.page).toHaveURL(/\/app\/core-config-ui\/app-outbound/);
    await this.expectNoKeycloakChallenge();
  }

  /** SSO entry via the "Outbound Campaigns" text/nav link. */
  async openOutboundCampaignsViaTextLink() {
    await expect(this.outboundCampaignsTextLink().first()).toBeVisible({
      timeout: 30_000,
    });
    await this.outboundCampaignsTextLink().first().click();
    await expect(this.page).toHaveURL(/\/app\/core-config-ui\/app-outbound/);
    await this.expectNoKeycloakChallenge();
  }

  /** SSO entry via the condensed left-rail Outbound icon. */
  async openOutboundCampaignsViaRailIcon() {
    const rail = this.outboundCampaignsRailIcon().first();
    await expect(rail).toBeVisible({ timeout: 30_000 });
    await rail.click();
    await expect(this.page).toHaveURL(/\/app\/core-config-ui\/app-outbound/);
    await this.expectNoKeycloakChallenge();
  }

  async openNumbers() {
    await this.expandVoiceIfNeeded();
    await this.numbersLink().first().click();
    await expect(this.page).toHaveURL(/\/voice\/numbers/);
    await this.expectNoKeycloakChallenge();
  }

  async openTrunks() {
    await this.expandVoiceIfNeeded();
    await this.trunksLink().first().click();
    await expect(this.page).toHaveURL(/\/voice\/trunks/);
    await this.expectNoKeycloakChallenge();
  }

  async openOutboundRouting() {
    await this.expandVoiceIfNeeded();
    await this.outboundRoutingLink().first().click();
    await expect(this.page).toHaveURL(/\/voice\/outbound-routing/);
    await this.expectNoKeycloakChallenge();
  }

  async openDialPlanProfiles() {
    await this.expandVoiceIfNeeded();
    await this.dialPlanProfilesLink().first().click();
    await expect(this.page).toHaveURL(/\/voice\/dial-plan-profiles/);
    await this.expectNoKeycloakChallenge();
  }

  async openQueues() {
    await this.expandQueuesIfNeeded();
    await this.queuesLink().first().click();
    await expect(this.page).toHaveURL(/\/queues/);
    await this.expectNoKeycloakChallenge();
  }

  /** Read-only list/table chrome inside main. */
  mainTable(): Locator {
    return this.main.getByRole('table');
  }
}
