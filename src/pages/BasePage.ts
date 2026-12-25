import { expect, type Locator, type Page } from '@playwright/test';

/**
 * Shared helpers for Admin/Agent page objects.
 * Locators live on pages; assertions stay in specs (or thin expect helpers here).
 */
export class BasePage {
  constructor(protected readonly page: Page) {}

  /** Keycloak username/password challenge should not remain as the main gate. */
  keycloakUsername(): Locator {
    return this.page.locator('#username');
  }

  keycloakPassword(): Locator {
    return this.page.locator('#password');
  }

  async expectNoKeycloakChallenge() {
    await expect(this.page).not.toHaveURL(/\/auth\/realms\//);
    await expect(this.keycloakUsername()).toHaveCount(0);
    await expect(this.keycloakPassword()).toHaveCount(0);
  }
}
