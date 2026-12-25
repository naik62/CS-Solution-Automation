import type { Page } from '@playwright/test';
import { loginToAxp, type AxpSurface } from '../../../tests/helpers/axp-auth';
import { BasePage } from '../BasePage';

/**
 * Thin Keycloak login page object — credentials and URLs always from env via loginToAxp.
 */
export class KeycloakLoginPage extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  async login(surface: AxpSurface = 'admin') {
    await loginToAxp(this.page, surface);
  }
}
