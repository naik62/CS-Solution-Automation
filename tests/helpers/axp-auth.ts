import { expect, type Page } from '@playwright/test';

export type AxpSurface = 'agent' | 'admin';

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required env var ${name}. Copy .env.example to .env and fill it in.`);
  }
  return value;
}

export function axpCredentials() {
  return {
    username: requireEnv('AXP_USERNAME'),
    password: requireEnv('AXP_PASSWORD'),
    agentUrl: requireEnv('AXP_AGENT_URL'),
    adminUrl: requireEnv('AXP_ADMIN_URL'),
  };
}

/**
 * Keycloak login used by both Agent (call scenarios) and Admin (administration).
 * Same credentials apply to both surfaces.
 */
export async function loginToAxp(page: Page, surface: AxpSurface = 'agent') {
  const { username, password, agentUrl, adminUrl } = axpCredentials();
  const targetUrl = surface === 'agent' ? agentUrl : adminUrl;

  await page.goto(targetUrl);

  await expect(page.getByLabel(/email/i).or(page.locator('#username'))).toBeVisible({
    timeout: 30_000,
  });
  await page.locator('#username').fill(username);
  await page.getByRole('button', { name: 'Sign In' }).click();

  await expect(page.locator('#password')).toBeVisible({ timeout: 30_000 });
  await page.locator('#password').fill(password);
  await page.getByRole('button', { name: 'Sign In' }).click();

  // Leave Keycloak auth realm after successful login
  await expect(page).not.toHaveURL(/\/auth\/realms\//, { timeout: 60_000 });
}
