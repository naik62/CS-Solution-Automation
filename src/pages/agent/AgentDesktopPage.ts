import { expect, type Locator, type Page } from '@playwright/test';
import { KeycloakLoginPage } from '../auth/KeycloakLoginPage';
import { BasePage } from '../BasePage';

/**
 * Infinity Agent desktop — login landing, User Profile dismiss, presence / CX / phone chrome.
 * Locators only; assertions stay in specs (thin readiness helpers here).
 * Presence product label is **Available** (`toggle-user-status-menu`), not "Ready".
 */
export class AgentDesktopPage extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  async loginAsAgent() {
    const login = new KeycloakLoginPage(this.page);
    await login.login('agent');
  }

  async expectAgentDesktop() {
    await expect(this.page).toHaveURL(/\/app\/agent\//);
    await expect(this.page).toHaveTitle(/Avaya Infinity Desktop/i);
    await this.expectNoKeycloakChallenge();
  }

  /** First-login / profile modal — heading "User Profile". */
  userProfileDialog(): Locator {
    return this.page.getByRole('dialog').filter({
      has: this.page.getByRole('heading', { name: /User Profile/i }),
    });
  }

  /**
   * Dismiss User Profile if it blocks the interactions shell.
   * Prefer Close Modal / Close; Escape as last resort. Non-destructive (no Devices save).
   */
  async dismissUserProfileIfOpen() {
    const dialog = this.userProfileDialog();
    if (!(await dialog.isVisible().catch(() => false))) {
      return;
    }

    const closeModal = dialog.getByRole('button', { name: /Close Modal/i });
    if (await closeModal.isVisible().catch(() => false)) {
      await closeModal.click();
    } else {
      const close = dialog.getByRole('button', { name: /^Close$/i });
      if (await close.isVisible().catch(() => false)) {
        await close.click();
      } else {
        await this.page.keyboard.press('Escape');
      }
    }

    await expect(dialog).toBeHidden({ timeout: 15_000 });
  }

  /**
   * Presence / go-ready control. Label is Available (or current status), not "Ready".
   * Prefer role+name; fall back to data-name from live explore.
   */
  presenceCombobox(): Locator {
    return this.page
      .getByRole('combobox', { name: /Available/i })
      .or(this.page.locator('[data-name="toggle-user-status-menu"]'));
  }

  /**
   * CX status chrome — live: `svg[role="img"]` aria-label e.g. "CX Status - Logged Out".
   * Prefer getByLabel / img role over inventing a button.
   */
  cxStatus(): Locator {
    return this.page.getByLabel(/CX Status/i).or(
      this.page.getByRole('img', { name: /CX Status/i }),
    );
  }

  /**
   * Phone status chrome — live: `span` aria-label e.g.
   * "Phone Status: Not connected — Call Quality: No active call".
   */
  phoneStatus(): Locator {
    return this.page.getByLabel(/Phone Status/i);
  }

  /** Visible status text near presence (`data-name="current-user-status-label"`). */
  currentUserStatusLabel(): Locator {
    return this.page.locator('[data-name="current-user-status-label"]');
  }

  async isPresenceEnabled(): Promise<boolean> {
    const box = this.presenceCombobox().first();
    await expect(box).toBeVisible({ timeout: 30_000 });
    return box.isEnabled();
  }

  /**
   * Read aria-labels / accessible names for presence, CX, and phone (lab-fluid strings).
   */
  async readStatusChrome(): Promise<{
    presenceLabel: string | null;
    cxLabel: string | null;
    phoneLabel: string | null;
    presenceEnabled: boolean;
  }> {
    const presence = this.presenceCombobox().first();
    await expect(presence).toBeVisible({ timeout: 30_000 });

    const presenceLabel =
      (await presence.getAttribute('aria-label')) ??
      (await presence.getAttribute('aria-labelledby'));
    const cx = this.cxStatus().first();
    const phone = this.phoneStatus().first();
    const cxVisible = await cx.isVisible().catch(() => false);
    const phoneVisible = await phone.isVisible().catch(() => false);

    return {
      presenceLabel,
      cxLabel: cxVisible
        ? (await cx.getAttribute('aria-label')) ?? (await cx.textContent())
        : null,
      phoneLabel: phoneVisible
        ? (await phone.getAttribute('aria-label')) ?? (await phone.textContent())
        : null,
      presenceEnabled: await presence.isEnabled(),
    };
  }

  /**
   * When presence is enabled: open listbox, return option labels, Escape without changing status.
   * When disabled: return empty list (caller soft-annotates device gate).
   */
  async capturePresenceOptionsIfEnabled(): Promise<string[]> {
    if (!(await this.isPresenceEnabled())) {
      return [];
    }

    const box = this.presenceCombobox().first();
    await box.click();
    const listbox = this.page.getByRole('listbox');
    await expect(listbox).toBeVisible({ timeout: 10_000 });
    const options = listbox.getByRole('option');
    const count = await options.count();
    const labels: string[] = [];
    for (let i = 0; i < count; i++) {
      const text = (await options.nth(i).innerText()).trim();
      if (text) labels.push(text);
    }
    await this.page.keyboard.press('Escape');
    await expect(listbox).toBeHidden({ timeout: 10_000 }).catch(() => undefined);
    return labels;
  }

  /**
   * True when lab looks device-gated (presence disabled and CX Logged Out / Phone Not connected).
   * Offer-and-handle should treat this as a precondition, not a product smoke failure.
   */
  async isDeviceGated(): Promise<boolean> {
    const status = await this.readStatusChrome();
    if (status.presenceEnabled) return false;
    const cxGate = /Logged Out/i.test(status.cxLabel ?? '');
    const phoneGate = /Not connected/i.test(status.phoneLabel ?? '');
    return cxGate || phoneGate || !status.presenceEnabled;
  }

  /**
   * Set presence to Available when the control is enabled.
   * Throws when presence is device-gated (caller should soft-skip offer scenarios).
   */
  async setPresenceAvailable() {
    if (!(await this.isPresenceEnabled())) {
      const status = await this.readStatusChrome();
      throw new Error(
        `Presence disabled (device gate). cx=${status.cxLabel ?? 'n/a'}; phone=${status.phoneLabel ?? 'n/a'}`,
      );
    }
    const box = this.presenceCombobox().first();
    await box.click();
    const listbox = this.page.getByRole('listbox');
    await expect(listbox).toBeVisible({ timeout: 10_000 });
    const available = listbox.getByRole('option', { name: /^Available$/i });
    await expect(available).toBeVisible({ timeout: 10_000 });
    await available.click();
    await expect(listbox).toBeHidden({ timeout: 10_000 }).catch(() => undefined);
    await expect(this.currentUserStatusLabel().or(box)).toContainText(/Available/i, {
      timeout: 15_000,
    });
  }

  /** Interactions landing grid / empty state. */
  interactionsEmptyState(): Locator {
    return this.page.getByText(/No results found/i);
  }

  /**
   * Preview offer / outbound interaction Action control.
   * Design hub: agent clicks **Call** (manual dial). Catalog may say Accept —
   * prefer Call, then Accept / Answer equivalents.
   */
  previewOfferAction(): Locator {
    return this.page
      .getByRole('button', { name: /^(Call|Accept|Answer)$/i })
      .or(this.page.getByRole('link', { name: /^(Call|Accept|Answer)$/i }))
      .first();
  }

  /**
   * Wait for a Preview offer / interaction row or Call/Accept action (web-first).
   * Returns false when nothing appears within the timeout (caller soft-skips).
   */
  async waitForPreviewOffer(timeoutMs = 90_000): Promise<boolean> {
    const action = this.previewOfferAction();
    const interactionRow = this.page
      .getByRole('row')
      .filter({ hasText: /Preview|Outbound|Previewing/i })
      .first();
    try {
      await expect
        .poll(
          async () => {
            if (await action.isVisible().catch(() => false)) return 'action';
            if (await interactionRow.isVisible().catch(() => false)) return 'row';
            return 'none';
          },
          { timeout: timeoutMs },
        )
        .not.toBe('none');
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Bounded poll: true if a new Preview offer / Call action appears (for Pause negative).
   */
  async sawPreviewOfferWithin(timeoutMs = 25_000): Promise<boolean> {
    return this.waitForPreviewOffer(timeoutMs);
  }

  /** Click Call (preferred) or Accept on the offer chrome. */
  async clickPreviewOfferAction(): Promise<'Call' | 'Accept' | 'Answer' | 'unknown'> {
    const call = this.page.getByRole('button', { name: /^Call$/i }).first();
    if (await call.isVisible().catch(() => false)) {
      await call.click();
      return 'Call';
    }
    const accept = this.page.getByRole('button', { name: /^Accept$/i }).first();
    if (await accept.isVisible().catch(() => false)) {
      await accept.click();
      return 'Accept';
    }
    const answer = this.page.getByRole('button', { name: /^Answer$/i }).first();
    if (await answer.isVisible().catch(() => false)) {
      await answer.click();
      return 'Answer';
    }
    const fallback = this.previewOfferAction();
    await expect(fallback).toBeVisible({ timeout: 15_000 });
    await fallback.click();
    return 'unknown';
  }

  /**
   * Wrap / disposition submit controls (Done, Complete, Wrap Up, etc.).
   * Prefer role+name; do not invent production outcome labels.
   */
  wrapAction(): Locator {
    return this.page
      .getByRole('button', {
        name: /^(Done|Complete|Wrap|Wrap Up|Submit|Save|End Interaction)$/i,
      })
      .or(
        this.page.getByRole('button', {
          name: /disposition|complete wrap|end interaction|wrap.?up/i,
        }),
      )
      .first();
  }

  /**
   * Disposition / outcome picker when wrap requires selecting an outcome first.
   * Combobox or listbox labeled disposition / outcome / wrap.
   */
  dispositionControl(): Locator {
    return this.page
      .getByRole('combobox', { name: /disposition|outcome|wrap/i })
      .or(this.page.getByLabel(/disposition|outcome/i))
      .or(this.page.getByRole('listbox', { name: /disposition|outcome/i }))
      .first();
  }

  /** True when wrap submit or disposition chrome is visible. */
  async isWrapChromeVisible(): Promise<boolean> {
    if (await this.wrapAction().isVisible().catch(() => false)) return true;
    if (await this.dispositionControl().isVisible().catch(() => false)) return true;
    return false;
  }

  /**
   * If a disposition / outcome control is visible, pick the first enabled option
   * (lab-safe; does not invent a production outcome name).
   */
  async selectMinimalDispositionIfPresent(): Promise<string | null> {
    const control = this.dispositionControl();
    if (!(await control.isVisible().catch(() => false))) {
      return null;
    }

    const tag = await control.evaluate((el) => el.tagName.toLowerCase()).catch(() => '');
    if (tag === 'select') {
      const options = control.locator('option:not([disabled])');
      const count = await options.count();
      for (let i = 0; i < count; i++) {
        const value = await options.nth(i).getAttribute('value');
        const text = (await options.nth(i).innerText()).trim();
        if (!value || !text || /^select|choose|--/i.test(text)) continue;
        await control.selectOption({ value });
        return text;
      }
      return null;
    }

    await control.click();
    const listbox = this.page.getByRole('listbox');
    const listVisible = await listbox.isVisible().catch(() => false);
    if (listVisible) {
      const option = listbox.getByRole('option').first();
      if (await option.isVisible().catch(() => false)) {
        const text = (await option.innerText()).trim();
        await option.click();
        return text || 'option';
      }
    }

    // Native-ish fallback: first option role under the control's popover
    const anyOption = this.page.getByRole('option').first();
    if (await anyOption.isVisible().catch(() => false)) {
      const text = (await anyOption.innerText()).trim();
      await anyOption.click();
      return text || 'option';
    }
    return null;
  }

  /**
   * Minimal lab-safe wrap: click a visible Done / Complete / Wrap / disposition Save if present.
   * Soft — returns false when wrap chrome is absent (caller may soft-assert).
   */
  async completeMinimalWrapIfPresent(): Promise<boolean> {
    if (!(await this.isWrapChromeVisible())) {
      return false;
    }
    await this.selectMinimalDispositionIfPresent();
    const wrap = this.wrapAction();
    if (!(await wrap.isVisible().catch(() => false))) {
      // Disposition alone may close wrap in some labs
      return (await this.isWrapChromeVisible()) === false;
    }
    await wrap.click();
    return true;
  }

  /**
   * Required wrap after a Preview offer: poll until wrap/disposition chrome appears,
   * complete minimal safe close-out, then assert wrap chrome is gone.
   * Fails if wrap UI never appears — do not treat "no wrap UI" as pass after offer.
   */
  async completeRequiredMinimalWrap(timeoutMs = 60_000): Promise<{
    disposition: string | null;
    wrapped: true;
  }> {
    await expect
      .poll(async () => this.isWrapChromeVisible(), {
        timeout: timeoutMs,
        message:
          'Wrap / disposition chrome must appear after Preview offer (engage Call/Accept if needed first)',
      })
      .toBeTruthy();

    const disposition = await this.selectMinimalDispositionIfPresent();
    const wrap = this.wrapAction();
    await expect(
      wrap,
      'Wrap submit (Done / Complete / Wrap Up / End Interaction) after disposition',
    ).toBeVisible({ timeout: 15_000 });
    await wrap.click();

    // Interaction closed: wrap chrome cleared (or offer action no longer the active handle)
    await expect
      .poll(
        async () => {
          if (await this.wrapAction().isVisible().catch(() => false)) return 'wrap';
          return 'closed';
        },
        { timeout: 30_000, message: 'Wrap chrome should clear after minimal disposition submit' },
      )
      .toBe('closed');

    return { disposition, wrapped: true };
  }

  /** Readable presence / status label for post-wrap annotations. */
  async readPresenceLabel(): Promise<string> {
    const label = this.currentUserStatusLabel();
    if (await label.isVisible().catch(() => false)) {
      return ((await label.innerText()) || '').trim();
    }
    const box = this.presenceCombobox().first();
    if (await box.isVisible().catch(() => false)) {
      return (
        (await box.getAttribute('aria-label')) ??
        ((await box.innerText()) || '').trim()
      );
    }
    return '';
  }
}
