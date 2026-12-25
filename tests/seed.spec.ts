import { test, expect } from '@playwright/test';
import { axpCredentials, loginToAxp } from './helpers/axp-auth';

/**
 * Seed / environment baseline for Planner + Generator agents.
 * Lab host and user come from `.env` (fluid per engineer / rollout).
 * Same credentials apply to Admin (administration) and Agent (call scenarios).
 */
test.describe('Seed — AXP lab baseline @smoke', () => {
  test('Agent URL signs in with env credentials', async ({ page }) => {
    const { agentUrl } = axpCredentials();

    await loginToAxp(page, 'agent');

    await expect(page).toHaveURL(/\/app\/agent\//);
    await expect(page).toHaveTitle(/Avaya Infinity Desktop/i);
    expect(agentUrl).toContain('/app/agent');
  });

  test('Admin URL signs in with the same env credentials', async ({ page }) => {
    const { adminUrl } = axpCredentials();

    await loginToAxp(page, 'admin');

    await expect(page).toHaveURL(/\/app\/core-config-ui\//);
    expect(adminUrl).toContain('/app/core-config-ui');
  });
});
