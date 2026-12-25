import fs from 'node:fs';
import path from 'node:path';
import { expect, type FrameLocator, type Locator, type Page } from '@playwright/test';
import { BasePage } from '../BasePage';
import { OutreachAdminFrame } from './OutreachAdminFrame';

/** Digits-only compare for phone / CLI labels that may include formatting or suffixes. */
export function phoneDigits(value: string): string {
  return value.replace(/\D/g, '');
}

/**
 * ContactSPACE Campaigns list (`initiatives.php`) inside Outreach nested iframe.
 * Create modal + Campaign Manager modal live on this document; edit content is a
 * nested `#editinitiativeFrame` (CreateInitiative.php).
 */
export class CampaignsPage extends BasePage {
  readonly outreach: OutreachAdminFrame;

  constructor(page: Page, outreach?: OutreachAdminFrame) {
    super(page);
    this.outreach = outreach ?? new OutreachAdminFrame(page);
  }

  /** Nested initiatives.php / admin_nomenu content. */
  list(): FrameLocator {
    return this.outreach.nestedFrame();
  }

  async openCampaignsList() {
    await this.outreach.openMenuLeaf({ hrefPart: 'cs-campaigns.html', group: null });
    await expect(this.outreach.shellTitleText(/Infinity Outbound\s*\|\s*Campaigns/i)).toBeVisible();
    await expect(this.outreach.nestedIframe().first()).toHaveAttribute('src', /initiatives\.php/);
  }

  // Plan UI map: live chrome label is "Add +" / #addInitiativeButton (guide says ADD+)
  addButton(): Locator {
    return this.list().locator('#addInitiativeButton');
  }

  searchInput(): Locator {
    return this.list().getByPlaceholder(/^Search$/i).or(this.list().locator('#searchbar'));
  }

  columnHeader(name: RegExp): Locator {
    return this.list().getByRole('columnheader', { name });
  }

  createModal(): Locator {
    // Bootstrap modal has no accessible name beyond heading; id from plan UI map
    return this.list().locator('#copyinitiativeModal');
  }

  newCampaignNameInput(): Locator {
    return this.list()
      .getByPlaceholder(/New Campaign Name/i)
      .or(this.list().locator('#newinitiativename'));
  }

  /**
   * Security Groups uses Chosen (`#assignedsecgroups` is display:none).
   * Drive the Chosen multi widget, not the hidden native select alone.
   */
  securityGroupsChosen(): Locator {
    return this.list().locator('#assignedsecgroups_chosen');
  }

  securityGroupsSelect(): Locator {
    return this.list().locator('#assignedsecgroups');
  }

  /**
   * Visible purple footer Create runs copyinitiativesave() (syncs Chosen → hidden).
   * #copyinitiativesubmit is display:none and skips Chosen sync — do not use it.
   */
  createSubmitButton(): Locator {
    return this.createModal().locator('button.btn-purple', { hasText: /^Create/i });
  }

  campaignRow(name: string): Locator {
    // Name links may append NBSP; match case-insensitively on the unique automation name
    const escaped = CampaignsPage.escapeRegExp(name).replace(/ +/g, '\\s+');
    return this.list().locator('#initiativestable tbody tr').filter({
      hasText: new RegExp(escaped, 'i'),
    });
  }

  campaignTypeCell(name: string): Locator {
    return this.campaignRow(name).locator('td').nth(1);
  }

  campaignStatusCell(name: string): Locator {
    return this.campaignRow(name).locator('td').nth(3);
  }

  /**
   * Orange Edit pencil — onclick editinitiative(id, type); no reliable accessible name.
   */
  editButton(name: string): Locator {
    return this.campaignRow(name).locator('[onclick*="editinitiative"]').first();
  }

  /**
   * Live (2026-12-24): Status column Start / Pause are icon-only buttons — empty text,
   * no aria-label. getByRole(name=/Start|Pause/) returns 0. Use
   * `data-original-title="Start"|"Pause"` or `onclick=changestatus(id,1|2)`.
   * `playinitiative` / `pauseinitiative` are not defined; CS uses `changestatus`.
   * Green = Start (`btn-green`, status 1); blue = Pause (`btn-blue`, status 2).
   */
  startButton(name: string): Locator {
    const row = this.campaignRow(name);
    // Justified DOM: icon-only Start has no accessible name (getByRole name match is 0).
    return row
      .getByRole('button', { name: /^Start$/i })
      .or(row.locator('button[data-original-title="Start"], button[title="Start"]'))
      .or(row.locator('button[onclick*="changestatus"][onclick*=",1)"]'))
      .or(row.locator('button.btn-green:has(.glyphicon-play)'))
      .first();
  }

  pauseButton(name: string): Locator {
    const row = this.campaignRow(name);
    // Justified DOM: icon-only Pause has no accessible name (getByRole name match is 0).
    return row
      .getByRole('button', { name: /^Pause$/i })
      .or(row.locator('button[data-original-title="Pause"], button[title="Pause"]'))
      .or(row.locator('button[onclick*="changestatus"][onclick*=",2)"]'))
      .or(row.locator('button.btn-blue:has(.glyphicon-pause)'))
      .first();
  }

  /**
   * Refuse Start/Pause on non-automation names. Disposable Agent ownership is `PW*` only.
   */
  assertStartPauseAllowed(name: string): void {
    const normalized = CampaignsPage.normalizeCampaignListName(name);
    if (!/^PW\b/i.test(normalized)) {
      throw new Error(
        `Refusing Start/Pause: campaign "${name}" is not an automation PW* name`,
      );
    }
  }

  async readCampaignStatus(name: string): Promise<string> {
    const text = (await this.campaignStatusCell(name).textContent()) ?? '';
    return text.replace(/\s+/g, ' ').trim();
  }

  async expectCampaignPaused(name: string) {
    await expect
      .poll(async () => this.readCampaignStatus(name), { timeout: 60_000 })
      .toMatch(/Paused/i);
  }

  async expectCampaignPlaying(name: string) {
    // Live UpdateInitiativeStatus.php success sets #status{id} html to "Active"
    await expect
      .poll(async () => this.readCampaignStatus(name), { timeout: 60_000 })
      .toMatch(/^Active$/i);
  }

  /**
   * Start (Play) disposable PW* campaign via list Status controls.
   * Invokes `changestatus(id, 1)` → POST UpdateInitiativeStatus.php (statusid=1).
   * Live success: badge → Active + notify "Campaign Started." Pointer clicks are
   * intercepted by tooltips / shell nav — call the CS function like trashinitiative.
   */
  async startCampaign(name: string): Promise<void> {
    this.assertStartPauseAllowed(name);
    await this.searchCampaign(name);
    await this.dismissListModals();
    const row = this.campaignRow(name).first();
    await expect(row).toBeVisible({ timeout: 30_000 });

    const start = this.startButton(name);
    await expect(start).toBeVisible({ timeout: 15_000 });

    const initiativeId = await start.evaluate((el: HTMLElement) => {
      const match = (el.getAttribute('onclick') ?? '').match(
        /changestatus\s*\(\s*(\d+)\s*,\s*1\s*\)/,
      );
      return match ? Number(match[1]) : null;
    });
    if (initiativeId == null) {
      throw new Error(`Start control for "${name}" has no changestatus(id, 1) onclick`);
    }

    const statusResponses: string[] = [];
    const onResponse = async (res: { url: () => string; text: () => Promise<string> }) => {
      if (/UpdateInitiativeStatus\.php/i.test(res.url())) {
        statusResponses.push((await res.text().catch(() => '')).trim());
      }
    };
    const acceptDialogs = async (dialog: {
      message: () => string;
      accept: () => Promise<void>;
    }) => {
      await dialog.accept();
    };
    this.page.on('dialog', acceptDialogs);
    this.page.on('response', onResponse);
    try {
      await this.list().locator('body').evaluate((_, id) => {
        const w = window as unknown as {
          changestatus?: (n: number, status: number) => void;
        };
        if (typeof w.changestatus !== 'function') {
          throw new Error('changestatus() is not defined on the campaigns frame');
        }
        w.changestatus(id, 1);
      }, initiativeId);

      await expect
        .poll(async () => this.readCampaignStatus(name), { timeout: 60_000 })
        .toMatch(/^Active$/i)
        .catch((err) => {
          throw new Error(
            `Start campaign "${name}" did not become Active. ` +
              `UpdateInitiativeStatus responses: [${statusResponses.join(' | ') || 'none'}]. ` +
              String(err),
          );
        });
    } finally {
      this.page.off('dialog', acceptDialogs);
      this.page.off('response', onResponse);
    }
  }

  /**
   * Pause disposable PW* campaign via list Status controls (`changestatus(id, 2)`).
   * No-op when already Paused. Safe for afterAll even when suiteFailed.
   */
  async pauseCampaign(name: string): Promise<void> {
    this.assertStartPauseAllowed(name);
    await this.searchCampaign(name).catch(() => undefined);
    const row = this.campaignRow(name).first();
    if ((await row.count()) === 0) {
      return;
    }
    await this.dismissListModals();

    const status = await this.readCampaignStatus(name).catch(() => '');
    if (/Paused/i.test(status)) {
      return;
    }

    const pause = this.pauseButton(name);
    await expect(pause).toBeVisible({ timeout: 15_000 });

    const initiativeId = await pause.evaluate((el: HTMLElement) => {
      const match = (el.getAttribute('onclick') ?? '').match(
        /changestatus\s*\(\s*(\d+)\s*,\s*2\s*\)/,
      );
      return match ? Number(match[1]) : null;
    });
    if (initiativeId == null) {
      throw new Error(`Pause control for "${name}" has no changestatus(id, 2) onclick`);
    }

    const acceptDialogs = async (dialog: {
      message: () => string;
      accept: () => Promise<void>;
    }) => {
      await dialog.accept();
    };
    this.page.on('dialog', acceptDialogs);
    try {
      await this.list().locator('body').evaluate((_, id) => {
        const w = window as unknown as {
          changestatus?: (n: number, status: number) => void;
        };
        if (typeof w.changestatus !== 'function') {
          throw new Error('changestatus() is not defined on the campaigns frame');
        }
        w.changestatus(id, 2);
      }, initiativeId);
    } finally {
      this.page.off('dialog', acceptDialogs);
    }

    await this.expectCampaignPaused(name);
  }

  trashCampaignLink(name: string): Locator {
    return this.campaignRow(name).getByText(/Trash Campaign/i);
  }

  /**
   * Open row Controls if needed and invoke `trashinitiative(id)` on the list frame.
   * Playwright pointer clicks are intercepted by Pause tooltips / shell nav; calling
   * the CS function matches deletecallerid and keeps `confirm()` on a page dialog handler.
   */
  private async invokeTrashCampaignOnRow(row: Locator): Promise<boolean> {
    const trash = row
      .locator('[onclick*="trashinitiative"]')
      .or(row.getByText(/Trash Campaign/i))
      .first();

    if (!(await trash.isVisible().catch(() => false))) {
      const controls = row.locator('.dropdown-toggle, [data-toggle="dropdown"]').last();
      if (await controls.count()) {
        await controls.evaluate((el: HTMLElement) => el.click());
      }
    }
    if ((await trash.count()) === 0) {
      return false;
    }

    const initiativeId = await trash.evaluate((el: HTMLElement) => {
      const match = (el.getAttribute('onclick') ?? '').match(
        /trashinitiative\s*\(\s*(\d+)\s*\)/,
      );
      return match ? Number(match[1]) : null;
    });
    if (initiativeId == null) {
      return false;
    }

    const acceptDialogs = async (dialog: {
      message: () => string;
      accept: () => Promise<void>;
    }) => {
      await dialog.accept();
    };
    this.page.on('dialog', acceptDialogs);
    try {
      await this.list().locator('body').evaluate((_, id) => {
        const w = window as unknown as { trashinitiative?: (n: number) => void };
        if (typeof w.trashinitiative !== 'function') {
          throw new Error('trashinitiative() is not defined on the campaigns frame');
        }
        w.trashinitiative(id);
      }, initiativeId);
    } finally {
      this.page.off('dialog', acceptDialogs);
    }
    return true;
  }

  editModal(): Locator {
    return this.list().locator('#editinitiativeModal');
  }

  editFrameLocator(): FrameLocator {
    // Nested Campaign Manager document — id from plan UI map
    return this.list().frameLocator('#editinitiativeFrame');
  }

  editIframe(): Locator {
    return this.list().locator('#editinitiativeFrame');
  }

  /** Modal footer Save (parent of edit iframe) — saveinitiative(). */
  campaignManagerSaveButton(): Locator {
    return this.editModal().locator('button.btn-green', { hasText: /^Save/i });
  }

  campaignManagerCloseButton(): Locator {
    return this.editModal().locator('button.btn-black', { hasText: /^Close/i });
  }

  async expectListChrome() {
    await expect(this.addButton()).toBeVisible({ timeout: 30_000 });
    await expect(this.columnHeader(/^Name/i)).toBeVisible({ timeout: 30_000 });
    await expect(this.columnHeader(/Campaign Type/i)).toBeVisible();
    await expect(this.columnHeader(/Status/i)).toBeVisible();
    await expect(this.columnHeader(/Controls/i)).toBeVisible();
  }

  /**
   * Campaigns list may filter by Campaign Group (All Campaigns / named groups).
   * A stuck non-All filter hides freshly created automation campaigns.
   */
  async resetCampaignGroupFilter() {
    const select = this.list()
      .locator(
        'select[name*="campaigngroup"], select[id*="campaigngroup"], select[name*="initiativegroup"], #campaigngroupfilter, #groupfilter',
      )
      .first();
    if (await select.count()) {
      await select
        .evaluate((el: HTMLSelectElement) => {
          const all = [...el.options].find((o) =>
            /all\s*campaigns/i.test((o.textContent ?? '').trim()),
          );
          if (!all) return false;
          el.value = all.value;
          all.selected = true;
          el.dispatchEvent(new Event('input', { bubbles: true }));
          el.dispatchEvent(new Event('change', { bubbles: true }));
          return true;
        })
        .catch(() => false);
      return;
    }

    // Chosen / custom "Select Campaign Groups" control
    await this.list()
      .locator('body')
      .evaluate(() => {
        const labels = [...document.querySelectorAll('select, .chosen-container')];
        for (const node of labels) {
          if (node instanceof HTMLSelectElement) {
            const all = [...node.options].find((o) =>
              /all\s*campaigns/i.test((o.textContent ?? '').trim()),
            );
            if (all) {
              node.value = all.value;
              all.selected = true;
              node.dispatchEvent(new Event('change', { bubbles: true }));
              return;
            }
          }
        }
        const clickable = [...document.querySelectorAll('a, span, li, button')].find((n) =>
          /^All Campaigns$/i.test((n.textContent ?? '').replace(/\s+/g, ' ').trim()),
        ) as HTMLElement | undefined;
        clickable?.click();
      })
      .catch(() => undefined);
  }

  async searchCampaign(name: string) {
    await this.dismissListModals();
    await this.resetCampaignGroupFilter();
    const length = this.list().locator('select[name="initiativestable_length"]');
    if (await length.isVisible().catch(() => false)) {
      await length.selectOption('100').catch(() => undefined);
    }

    const search = this.searchInput();
    const row = this.campaignRow(name);

    await expect
      .poll(
        async () => {
          // Ensure we are on the campaigns list document
          const src =
            (await this.outreach.nestedIframe().first().getAttribute('src')) ?? '';
          if (src && !/initiatives\.php/i.test(src)) {
            await this.openCampaignsList();
          }
          if (await search.isVisible().catch(() => false)) {
            await search.fill('');
            await search.fill(name);
            await search.press('Enter').catch(() => undefined);
          }
          if (await row.isVisible().catch(() => false)) {
            return 'found';
          }
          // DataTables filter can stick after sidebar navigation (Setup → Campaigns)
          if (await search.isVisible().catch(() => false)) {
            await search.fill('');
          }
          return (await row.isVisible().catch(() => false)) ? 'found' : 'pending';
        },
        { timeout: 60_000 },
      )
      .toBe('found');

    await expect(row).toBeVisible({ timeout: 5_000 });
  }

  async openCreateModal() {
    await this.addButton().click();
    await expect(this.createModal()).toBeVisible({ timeout: 15_000 });
    await expect(
      this.createModal().getByRole('heading', { name: /Create Campaign/i }),
    ).toBeVisible();
  }

  async selectFirstSecurityGroup() {
    const select = this.securityGroupsSelect();
    const optionCount = await select.locator('option').count();
    expect(
      optionCount,
      'Security Groups has no options — lab Step precondition failed',
    ).toBeGreaterThan(0);

    const chosen = this.securityGroupsChosen();
    // Chosen container often reports width:0px; force-click still opens the drop
    if ((await chosen.count()) > 0) {
      await chosen.click({ force: true });
      const firstResult = chosen.locator('.chosen-results li.active-result').first();
      await expect(firstResult).toBeVisible({ timeout: 10_000 });
      await firstResult.click({ force: true });
      return;
    }

    // Fallback if Chosen not rendered — select first native option
    const value = await select.locator('option').first().getAttribute('value');
    if (value) {
      await select.selectOption(value);
    }
  }

  /** Escape a campaign/dataset display name for RegExp (spaces stay literal). */
  static escapeRegExp(value: string): string {
    return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  async createCampaign(name: string) {
    await this.dismissListModals();
    await this.resetCampaignGroupFilter();
    await this.openCreateModal();
    await this.newCampaignNameInput().fill(name);
    await this.selectFirstSecurityGroup();

    // Escape regex specials; spaces in stamped names (e.g. PW AUTO CANON 20261222 231500) are literal
    const escaped = CampaignsPage.escapeRegExp(name);
    // Allow flexible whitespace between tokens (UI may collapse / NBSP)
    const flexName = escaped.replace(/ +/g, '\\s+');
    const createdFlash = this.list().getByText(
      new RegExp(
        `(?:${flexName}.*has been created|has been created.*${flexName})`,
        'i',
      ),
    );
    const createdRow = this.campaignRow(name);

    await this.createSubmitButton().click();
    await expect(this.createModal()).toBeHidden({ timeout: 60_000 });
    // Create redirects initiatives.php with a status flash; wait for list chrome again
    await expect(this.addButton()).toBeVisible({ timeout: 60_000 });
    // Success = toast and/or list row. Do not use locator.or() — both may match and
    // strict-mode fails when the flash and the Name cell are both visible.
    // Prefer count/attached for short-lived flashes; isVisible alone misses faded toasts.
    const anyCreatedFlash = this.list().getByText(/has been created/i);
    await expect
      .poll(
        async () => {
          if ((await createdFlash.count().catch(() => 0)) > 0) return true;
          if (await createdFlash.first().isVisible().catch(() => false)) return true;
          if ((await anyCreatedFlash.count().catch(() => 0)) > 0) return true;
          if (await createdRow.first().isVisible().catch(() => false)) return true;
          if ((await createdRow.count().catch(() => 0)) > 0) return true;

          // Mid-poll search — DataTables / group filter can hide a freshly created row
          await this.resetCampaignGroupFilter();
          const search = this.searchInput();
          if (await search.isVisible().catch(() => false)) {
            await search.fill('');
            await search.fill(name);
            await search.press('Enter').catch(() => undefined);
          }
          // Duplicate / already-exists toast: treat as success once the row is findable
          const duplicate = this.list().getByText(
            /already\s*exists|duplicate|in\s*use/i,
          );
          if (await duplicate.first().isVisible().catch(() => false)) {
            return (
              (await createdRow.first().isVisible().catch(() => false)) ||
              (await createdRow.count().catch(() => 0)) > 0
            );
          }
          return (
            (await createdRow.first().isVisible().catch(() => false)) ||
            (await createdRow.count().catch(() => 0)) > 0
          );
        },
        { timeout: 90_000 },
      )
      .toBe(true);
    await this.dismissListModals();
    await this.resetCampaignGroupFilter();
    await this.searchCampaign(name);
  }

  async openCampaignManager(name: string) {
    try {
      await this.searchCampaign(name);
    } catch {
      await this.openCampaignsList();
      await this.dismissListModals();
      await this.resetCampaignGroupFilter();
      await this.searchCampaign(name);
    }
    await this.editButton(name).evaluate((el: HTMLElement) => el.click());
    await expect(this.editModal()).toBeVisible({ timeout: 30_000 });
    await expect(
      this.editModal().getByRole('heading', { name: /Campaign Manager/i }),
    ).toBeVisible();
    await expect(this.editIframe()).toBeAttached({ timeout: 30_000 });
    await expect
      .poll(async () => (await this.editIframe().getAttribute('src')) ?? '', {
        timeout: 60_000,
      })
      .toMatch(/CreateInitiative\.php/i);
    // Wait for Campaign Manager document body (tabs / dialer select)
    await expect(this.editFrameLocator().locator('body')).toBeVisible({
      timeout: 60_000,
    });
  }

  async saveCampaignManager() {
    await expect(this.campaignManagerSaveButton()).toBeAttached({ timeout: 15_000 });

    // Changing Dialer Type shows confirm("Changing Campaign Type will recycle...").
    // Playwright auto-dismisses dialogs (= Cancel) which skips submitinitsettings().
    const acceptDialogs = async (dialog: { accept: () => Promise<void> }) => {
      await dialog.accept();
    };
    this.page.on('dialog', acceptDialogs);

    try {
      const updated = this.page.waitForResponse(
        (r) => /updateinitiative\.php/i.test(r.url()) && r.request().method() === 'POST',
        { timeout: 60_000 },
      );

      // Call CS global — Admin header overlay can swallow modal footer clicks
      await this.list().locator('body').evaluate(() => {
        const w = window as unknown as { saveinitiative?: () => void };
        if (typeof w.saveinitiative !== 'function') {
          throw new Error('saveinitiative() is not defined on the Campaigns frame');
        }
        w.saveinitiative();
      });

      const response = await updated;
      expect(response.ok(), `updateinitiative.php failed: ${response.status()}`).toBeTruthy();

      // After dialer-type change, save hides the modal and may reload the list
      await expect
        .poll(
          async () => {
            if (!(await this.editModal().isVisible().catch(() => false))) {
              return 'closed';
            }
            if (await this.campaignManagerCloseButton().isEnabled().catch(() => false)) {
              return 'open';
            }
            return 'pending';
          },
          { timeout: 30_000 },
        )
        .not.toBe('pending');

      if (!(await this.editModal().isVisible().catch(() => false))) {
        await expect(this.addButton()).toBeVisible({ timeout: 30_000 });
      }
    } finally {
      this.page.off('dialog', acceptDialogs);
    }
  }

  async closeCampaignManager() {
    if (!(await this.editModal().isVisible().catch(() => false))) {
      return;
    }
    const close = this.campaignManagerCloseButton();
    await expect(close).toBeAttached({ timeout: 15_000 });
    await close.evaluate((el: HTMLElement) => el.click());
    await expect(this.editModal()).toBeHidden({ timeout: 60_000 });
  }

  /** Normalize list Name cell text for case-insensitive exact compare. */
  static normalizeCampaignListName(raw: string): string {
    return raw.replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim();
  }

  /**
   * Exact canonical match (case-insensitive) — safety contract for automation
   * canonical trash (`previewAssumptions().canonicalCampaignName`, e.g.
   * `PW AUTO CANON <stamp>` when env is empty).
   */
  static isExactCanonicalTrashTarget(rowName: string, canonicalName: string): boolean {
    return (
      CampaignsPage.normalizeCampaignListName(rowName).toUpperCase() ===
      CampaignsPage.normalizeCampaignListName(canonicalName).toUpperCase()
    );
  }

  /**
   * Sanitize automation prefixes the same way as ContactSPACE names:
   * `[A-Za-z0-9 ]+` only, collapsed spaces, uppercase. Ensures `PW Auto` /
   * leftover `PW-Preview` env values match spaced list names like `PW AUTO …`.
   */
  static normalizeAutomationPrefix(prefix: string): string {
    return prefix
      .replace(/[^A-Za-z0-9 ]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .toUpperCase();
  }

  /**
   * Throws when automation must not trash this row (non-canonical names).
   */
  assertTrashAllowedForCanonical(rowName: string, canonicalName: string): void {
    if (!CampaignsPage.isExactCanonicalTrashTarget(rowName, canonicalName)) {
      throw new Error(
        `Refusing trash: row name "${rowName}" is not an exact match for canonical ` +
          `"${canonicalName}" (AXP_PREVIEW_CAMPAIGN_NAME)`,
      );
    }
  }

  async readCampaignRowDisplayName(filterName: string): Promise<string> {
    const row = this.campaignRow(filterName).first();
    await expect(row).toBeVisible({ timeout: 30_000 });
    const nameCell = row.locator('td').first();
    return CampaignsPage.normalizeCampaignListName((await nameCell.textContent()) ?? '');
  }

  /**
   * Clear General Caller ID then Save — call before trash when the env Setup phone
   * will be deleted afterward (avoids trashcli ghost `inuse` on the campaign name).
   */
  async unmapCallerIdBeforeTrash(name: string): Promise<void> {
    if ((await this.campaignRow(name).count()) === 0) {
      return;
    }
    await this.openCampaignManager(name);
    const manager = new CampaignManagerFrame(this);
    await manager.clearCallerIdNone();
    await this.saveCampaignManager();
    await this.closeCampaignManager();
  }

  /**
   * Trash when a list row exists whose Name exactly matches `exactName` (case-insensitive).
   * Returns false when no matching row; throws when a filtered row would not be exact match.
   * Unmaps `#callerid` first so Setup phone delete is not blocked by ghost `inuse`.
   */
  async trashCampaignByExactName(exactName: string): Promise<boolean> {
    const search = this.searchInput();
    if (await search.isVisible().catch(() => false)) {
      await search.fill('');
      await search.fill(exactName);
    }
    const length = this.list().locator('select[name="initiativestable_length"]');
    if (await length.isVisible().catch(() => false)) {
      await length.selectOption('100').catch(() => undefined);
    }

    const row = this.campaignRow(exactName);
    if ((await row.count()) === 0) {
      return false;
    }

    const displayName = await this.readCampaignRowDisplayName(exactName);
    this.assertTrashAllowedForCanonical(displayName, exactName);

    await this.unmapCallerIdBeforeTrash(exactName);

    const clicked = await this.invokeTrashCampaignOnRow(this.campaignRow(exactName).first());
    if (!clicked) {
      throw new Error(
        `Canonical campaign "${exactName}" row has no trashinitiative / Trash Campaign control`,
      );
    }
    await expect(this.campaignRow(exactName)).toHaveCount(0, { timeout: 60_000 });
    return true;
  }

  /**
   * Trash only prefix-matching automation campaigns. Returns true if trash clicked.
   * Missing rows are a no-op (suite afterAll may re-run or a prior trash already removed them).
   */
  async trashCampaignIfPrefix(name: string, prefix: string): Promise<boolean> {
    const normalizedPrefix = CampaignsPage.normalizeAutomationPrefix(prefix);
    const normalizedName = CampaignsPage.normalizeCampaignListName(name).toUpperCase();
    if (!normalizedPrefix || !normalizedName.startsWith(normalizedPrefix)) {
      throw new Error(
        `Refusing trash: campaign "${name}" does not start with automation prefix "${normalizedPrefix || prefix}"`,
      );
    }

    const length = this.list().locator('select[name="initiativestable_length"]');
    if (await length.isVisible().catch(() => false)) {
      await length.selectOption('100').catch(() => undefined);
    }

    const search = this.searchInput();
    if (await search.isVisible().catch(() => false)) {
      await search.fill('');
      await search.fill(name);
    }

    const row = this.campaignRow(name);
    // Cleanup must not hard-fail when the campaign is already gone
    const found = await expect
      .poll(
        async () => ((await row.count()) > 0 ? 'found' : 'missing'),
        { timeout: 15_000 },
      )
      .toBe('found')
      .then(() => true)
      .catch(() => false);
    if (!found) {
      if (await search.isVisible().catch(() => false)) {
        await search.fill('');
      }
      return false;
    }

    await this.unmapCallerIdBeforeTrash(name).catch(() => undefined);

    const clicked = await this.invokeTrashCampaignOnRow(this.campaignRow(name).first());
    if (!clicked) {
      return false;
    }
    await expect(this.campaignRow(name)).toHaveCount(0, { timeout: 60_000 }).catch(() => undefined);
    return true;
  }

  /**
   * Suite afterAll sweep: trash every list row whose Name starts with the automation prefix.
   * Clears leftovers from prior failed runs so Setup phone delete is not blocked by `inuse`.
   */
  async trashAllCampaignsWithPrefix(prefix: string, maxTrash = 20): Promise<number> {
    const normalizedPrefix = CampaignsPage.normalizeAutomationPrefix(prefix);
    if (!normalizedPrefix) {
      throw new Error('Refusing prefix sweep: empty automation prefix');
    }

    let trashed = 0;
    for (let i = 0; i < maxTrash; i++) {
      const length = this.list().locator('select[name="initiativestable_length"]');
      if (await length.isVisible().catch(() => false)) {
        await length.selectOption('100').catch(() => undefined);
      }

      const search = this.searchInput();
      if (await search.isVisible().catch(() => false)) {
        await search.fill('');
        await search.fill(normalizedPrefix);
      }

      const rows = this.list().locator('#initiativestable tbody tr');
      const count = await rows.count();
      let targetName: string | null = null;
      for (let r = 0; r < count; r++) {
        const row = rows.nth(r);
        const text = ((await row.locator('td').first().textContent()) ?? '').trim();
        if (!text || /no data|no matching/i.test(text)) continue;
        const name = CampaignsPage.normalizeCampaignListName(text);
        if (name.toUpperCase().startsWith(normalizedPrefix)) {
          targetName = name;
          break;
        }
      }

      if (!targetName) {
        break;
      }

      const ok = await this.trashCampaignIfPrefix(targetName, normalizedPrefix);
      if (!ok) {
        break;
      }
      trashed += 1;
    }

    const search = this.searchInput();
    if (await search.isVisible().catch(() => false)) {
      await search.fill('');
    }
    return trashed;
  }

  // --- List Manager (`#datamanagerModal` + datamanagementinitiative.php) ---

  listManagerLink(name: string): Locator {
    return this.campaignRow(name).getByText(/List Manager/i);
  }

  dataManagerModal(): Locator {
    return this.list().locator('#datamanagerModal');
  }

  /**
   * List Manager datasets iframe (`#datasetFrame`). Do not use
   * `#upload_target_data` (about:blank form target) or a broad modal iframe.
   */
  dataManagerFrameLocator(): FrameLocator {
    return this.list().frameLocator('#datasetFrame');
  }

  dataManagerIframe(): Locator {
    return this.list().locator('#datasetFrame');
  }

  uploadFileInput(): Locator {
    // Form: UploadDataFileExistingInitiative.php → #uploaddatafile
    return this.dataManagerModal().locator('#uploaddatafile');
  }

  datasetNameInput(): Locator {
    return this.dataManagerModal().locator('#datasetname');
  }

  /** New Dataset panel only — Existing Dataset has a duplicate hidden submit. */
  uploadSubmitButton(): Locator {
    return this.dataManagerModal()
      .locator('#newdataset')
      .getByRole('button', { name: /Upload\s*&\s*Load Data Now/i });
  }

  uploadForm(): Locator {
    return this.dataManagerModal().locator(
      'form[action*="UploadDataFileExistingInitiative"]',
    );
  }

  newDatasetButton(): Locator {
    return this.dataManagerModal()
      .locator('#existdataset')
      .locator('[onclick*="changeuploaddstype(0)"]')
      .or(this.dataManagerModal().getByRole('button', { name: /New Dataset/i }));
  }

  async openRowControlsMenu(name: string) {
    const link = this.listManagerLink(name);
    if (await link.isVisible().catch(() => false)) {
      return;
    }
    const controls = this.campaignRow(name)
      .locator('.dropdown-toggle, [data-toggle="dropdown"]')
      .last();
    if (await controls.count()) {
      // DOM click — Admin navbar / leftover modal-backdrop can intercept Playwright pointer
      await controls.evaluate((el: HTMLElement) => el.click());
    }
  }

  /** Force-hide Bootstrap modals + backdrops left on the initiatives.php document. */
  async dismissListModals() {
    await this.list().locator('body').evaluate(() => {
      document.querySelectorAll('.modal').forEach((m) => {
        (m as HTMLElement).classList.remove('in', 'show');
        (m as HTMLElement).style.display = 'none';
      });
      document.querySelectorAll('.modal-backdrop').forEach((b) => b.remove());
      document.body.classList.remove('modal-open');
      document.body.style.removeProperty('padding-right');
    });
  }

  /**
   * Inventory Controls kebab labels + onclick/href for discovery-gated scenarios.
   * Opens the row menu when needed.
   */
  async inventoryControlsMenu(name: string): Promise<
    Array<{ text: string; onclick: string; href: string }>
  > {
    await this.searchCampaign(name);
    await this.openRowControlsMenu(name);
    return this.campaignRow(name).evaluate((el) => {
      const nodes = [
        ...el.querySelectorAll<HTMLElement>('a, button, li, span[onclick], [onclick]'),
      ];
      return nodes
        .map((n) => ({
          text: (n.textContent ?? '').replace(/\s+/g, ' ').trim(),
          onclick: n.getAttribute('onclick') ?? '',
          href: n.getAttribute('href') ?? '',
        }))
        .filter((x) => x.text || x.onclick || x.href);
    });
  }

  /**
   * Open a Controls menu action by onclick fragment (preferred), href, or text.
   * Returns whether the control was found and clicked.
   */
  async clickControlsAction(
    name: string,
    options: { onclickIncludes?: string; text?: RegExp; hrefIncludes?: string },
  ): Promise<boolean> {
    await this.searchCampaign(name);
    await this.openRowControlsMenu(name);
    const row = this.campaignRow(name);

    if (options.onclickIncludes) {
      const target = row.locator(`[onclick*="${options.onclickIncludes}"]`).first();
      if ((await target.count()) === 0) return false;
      await target.evaluate((el: HTMLElement) => el.click());
      return true;
    }
    if (options.hrefIncludes) {
      const target = row.locator(`a[href*="${options.hrefIncludes}"]`).first();
      if ((await target.count()) === 0) return false;
      await target.evaluate((el: HTMLElement) => el.click());
      return true;
    }
    if (options.text) {
      const target = row.getByText(options.text).last();
      if (!(await target.isVisible().catch(() => false))) return false;
      await target.evaluate((el: HTMLElement) => el.click());
      return true;
    }
    return false;
  }

  /**
   * Controls → Copy Campaign (`copyinitiative`) → fill new name → Create.
   * Reuses `#copyinitiativeModal` (same shell as Add+ Create Campaign).
   * Live CS may display the copy as `COPY ${newName}` — returns the list name found.
   */
  async copyCampaign(sourceName: string, newName: string): Promise<string> {
    const opened = await this.clickControlsAction(sourceName, {
      onclickIncludes: 'copyinitiative',
      text: /Copy Campaign/i,
    });
    expect(opened, `Copy Campaign control missing for "${sourceName}"`).toBeTruthy();
    await expect(this.createModal()).toBeVisible({ timeout: 15_000 });
    await expect(
      this.createModal().getByRole('heading', { name: /Copy Campaign|Create Campaign/i }),
    ).toBeVisible({ timeout: 15_000 });
    await this.newCampaignNameInput().fill(newName);
    // Copy may already carry security groups; select first when empty
    const chosen = this.securityGroupsChosen();
    if (await chosen.isVisible().catch(() => false)) {
      const selected = chosen.locator('.search-choice, .chosen-choices .search-choice');
      if ((await selected.count()) === 0) {
        await this.selectFirstSecurityGroup();
      }
    }
    const escaped = newName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    await this.createSubmitButton().click();
    await expect(this.createModal()).toBeHidden({ timeout: 60_000 });
    await expect(this.addButton()).toBeVisible({ timeout: 60_000 });
    await expect(
      this.list().getByText(new RegExp(`${escaped}|has been created`, 'i')).first(),
    ).toBeVisible({ timeout: 60_000 });
    await this.dismissListModals();
    await this.resetCampaignGroupFilter();

    // Product often prefixes list Name with "COPY "
    const candidates = [
      newName,
      `COPY ${newName}`,
      CampaignsPage.normalizeCampaignListName(`COPY ${newName}`),
    ];
    for (const candidate of candidates) {
      const found = await this.searchCampaign(candidate)
        .then(() => candidate)
        .catch(() => null);
      if (found) return found;
    }
    throw new Error(
      `Copy Campaign created but list row not found for "${newName}" (also tried COPY prefix)`,
    );
  }

  fieldManagerModal(): Locator {
    return this.list()
      .locator('#fieldmanagerModal, #editfieldsModal, #fieldsModal')
      .or(this.list().locator('.modal').filter({ hasText: /Field Manager/i }))
      .first();
  }

  healthCheckerChrome(): Locator {
    return this.list()
      .locator('#healthcheckModal, #healthCheckerModal')
      .or(this.list().locator('.modal').filter({ hasText: /Health Check/i }))
      .or(this.list().locator('.notifyjs-wrapper, .notifyjs-container, .alert'))
      .first();
  }

  recycleHelperModal(): Locator {
    return this.list()
      .locator('#recycleModal, #recyclehelperModal, #recycleWindowModal')
      .or(this.list().locator('.modal').filter({ hasText: /Recycle/i }))
      .first();
  }

  manageCampaignGroupsLink(): Locator {
    return this.list()
      .getByRole('link', { name: /Manage Campaign Groups/i })
      .or(this.list().getByText(/Manage Campaign Groups/i))
      .first();
  }

  async openManageCampaignGroups(): Promise<boolean> {
    const link = this.manageCampaignGroupsLink();
    if (!(await link.isVisible().catch(() => false))) {
      return false;
    }
    const priorSrc =
      (await this.outreach.nestedIframe().first().getAttribute('src')) ?? '';
    await link.evaluate((el: HTMLElement) => el.click());
    await expect
      .poll(
        async () => {
          const src =
            (await this.outreach.nestedIframe().first().getAttribute('src')) ?? '';
          const bodyText = await this.outreach
            .nestedFrame()
            .locator('body')
            .innerText()
            .catch(() => '');
          if (/group/i.test(src) || /Campaign Group/i.test(bodyText)) return 'ready';
          if (src && src !== priorSrc) return 'navigated';
          return 'pending';
        },
        { timeout: 30_000 },
      )
      .not.toBe('pending');
    return true;
  }

  /** Existing Dataset toggle on List Manager parent modal. */
  existingDatasetButton(): Locator {
    return this.dataManagerModal()
      .locator('#existdatasetbtn')
      .or(
        this.dataManagerModal().locator('[onclick*="changeuploaddstype(1)"]'),
      )
      .or(this.dataManagerModal().getByRole('button', { name: /Existing Dataset/i }));
  }

  existingDatasetSelect(): Locator {
    return this.dataManagerModal().locator('#datasetnames, select[name="datasetnames"]').first();
  }

  existingUploadSubmitButton(): Locator {
    return this.dataManagerModal()
      .locator('#existdataset')
      .getByRole('button', { name: /Upload\s*&\s*Load Data Now/i })
      .or(
        this.dataManagerModal()
          .locator('#existdataset')
          .locator('button, input[type=submit]')
          .filter({ hasText: /Upload/i }),
      );
  }

  listManagerGetUploadTemplate(): Locator {
    return this.dataManagerFrameLocator()
      .getByRole('button', { name: /Get Upload Template/i })
      .or(this.dataManagerFrameLocator().locator('[onclick*="getfiletemplate"]'))
      .first();
  }

  listManagerColumnHeader(name: RegExp): Locator {
    return this.dataManagerFrameLocator().getByRole('columnheader', { name }).first();
  }

  /**
   * Download List Manager CSV template (`getfiletemplate()`).
   * Returns suggested filename.
   */
  async downloadListManagerUploadTemplate(): Promise<string> {
    const btn = this.listManagerGetUploadTemplate();
    await expect(btn).toBeVisible({ timeout: 30_000 });
    const downloadPromise = this.page.waitForEvent('download', { timeout: 60_000 });
    await btn.evaluate((el: HTMLElement) => el.click());
    const download = await downloadPromise;
    const filename = download.suggestedFilename();
    await download.cancel().catch(() => undefined);
    return filename;
  }

  /**
   * Load CSV into an Existing Dataset (automation-owned only).
   * Asserts success path and that Total does not decrease.
   */
  async uploadToExistingDataset(options: {
    filePath: string;
    datasetName: string;
  }): Promise<{ priorTotal: number; laterTotal: number }> {
    const absolutePath = path.isAbsolute(options.filePath)
      ? options.filePath
      : path.resolve(process.cwd(), options.filePath);
    if (!fs.existsSync(absolutePath)) {
      throw new Error(`List Manager fixture missing at "${absolutePath}"`);
    }

    const row = this.datasetRow(options.datasetName);
    await expect(row).toBeVisible({ timeout: 30_000 });
    const priorText = ((await row.textContent()) ?? '').trim();
    const priorTotal = Number((priorText.match(/\b(\d+)\b/) ?? [])[1] ?? NaN);

    const existBtn = this.existingDatasetButton().first();
    await expect(existBtn).toBeAttached({ timeout: 15_000 });
    await existBtn.evaluate((el: HTMLElement) => el.click());
    // Also invoke CS helper when button click does not flip mode
    await this.list().locator('body').evaluate(() => {
      const w = window as unknown as { changeuploaddstype?: (n: number) => void };
      if (typeof w.changeuploaddstype === 'function') {
        w.changeuploaddstype(1);
      }
    });

    await expect(this.uploadFileInput()).toBeAttached({ timeout: 15_000 });
    await this.uploadFileInput().setInputFiles(absolutePath);

    // Existing Dataset target may be native select and/or Chosen (`#datasetnames_chosen`)
    const select = this.existingDatasetSelect();
    await expect(select).toBeAttached({ timeout: 15_000 });
    await expect
      .poll(async () => select.locator('option').count(), { timeout: 30_000 })
      .toBeGreaterThan(0);
    const selected = await select.evaluate((el: HTMLSelectElement, wanted: string) => {
      const norm = (s: string) => s.replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim().toLowerCase();
      const needle = norm(wanted);
      const opt =
        [...el.options].find((o) => norm(o.textContent ?? '') === needle) ??
        [...el.options].find((o) => norm(o.textContent ?? '').includes(needle)) ??
        [...el.options].find((o) => needle.includes(norm(o.textContent ?? '')) && norm(o.textContent ?? '').length > 0) ??
        [...el.options].find((o) => {
          const t = norm(o.textContent ?? '');
          return t.length > 0 && !/^[-–—]?\s*select/i.test(t) && o.value !== '' && o.value !== '0';
        });
      if (!opt) {
        const available = [...el.options]
          .map((o) => `${o.value}:${(o.textContent ?? '').trim()}`)
          .join(' | ');
        throw new Error(
          `Existing Dataset option matching "${wanted}" not found. Available: ${available || '(none)'}`,
        );
      }
      el.value = opt.value;
      opt.selected = true;
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
      return (opt.textContent ?? '').trim();
    }, options.datasetName);
    expect(selected.length).toBeGreaterThan(0);

    // Sync Chosen UI when present
    const chosen = this.dataManagerModal().locator('#datasetnames_chosen');
    if (await chosen.count()) {
      await chosen.evaluate((root, label) => {
        const w = window as unknown as {
          jQuery?: (sel: string) => { trigger: (e: string) => void; val: (v?: string) => unknown };
        };
        const select = document.querySelector('#datasetnames') as HTMLSelectElement | null;
        if (select && w.jQuery) {
          w.jQuery('#datasetnames').trigger('chosen:updated');
        }
        const result = [...root.querySelectorAll('.chosen-results li')].find((li) =>
          (li.textContent ?? '').includes(label),
        ) as HTMLElement | undefined;
        result?.dispatchEvent(new MouseEvent('mouseup', { bubbles: true }));
      }, selected).catch(() => undefined);
    }

    const dialogMessages: string[] = [];
    const onDialog = async (dialog: {
      message: () => string;
      accept: () => Promise<void>;
    }) => {
      dialogMessages.push(dialog.message());
      await dialog.accept();
    };
    this.page.on('dialog', onDialog);
    try {
      const submit = this.existingUploadSubmitButton().first();
      await expect(submit).toBeVisible({ timeout: 15_000 });
      await submit.evaluate((btn: HTMLButtonElement) => btn.click());

      await expect
        .poll(
          async () => {
            if (dialogMessages.some((m) => /error|invalid|fail/i.test(m))) return 'dialog';
            if (await row.isVisible().catch(() => false)) return 'row';
            return 'pending';
          },
          { timeout: 180_000 },
        )
        .toBe('row');
      if (dialogMessages.some((m) => /error|invalid|fail/i.test(m))) {
        throw new Error(`Existing Dataset upload dialog: ${dialogMessages.join(' | ')}`);
      }
    } finally {
      this.page.off('dialog', onDialog);
    }

    const laterText = ((await row.textContent()) ?? '').trim();
    const laterTotal = Number((laterText.match(/\b(\d+)\b/) ?? [])[1] ?? NaN);
    return {
      priorTotal: Number.isFinite(priorTotal) ? priorTotal : 0,
      laterTotal: Number.isFinite(laterTotal) ? laterTotal : 0,
    };
  }

  async openListManager(name: string) {
    await this.searchCampaign(name);
    await this.openRowControlsMenu(name);
    const link = this.listManagerLink(name);
    await expect(link).toBeVisible({ timeout: 15_000 });
    await link.click();
    // a11y dialog name may be "Field Manager"; heading text is Data Manager
    await expect(this.dataManagerModal()).toBeVisible({ timeout: 30_000 });
    await expect(
      this.dataManagerModal().getByRole('heading', { name: /Data Manager/i }),
    ).toBeVisible({ timeout: 30_000 });

    // Wait for List Manager document (src attr may stay about:blank)
    await expect(
      this.dataManagerFrameLocator().getByRole('heading', {
        name: /Available Data Sets/i,
      }),
    ).toBeVisible({ timeout: 60_000 });
  }

  async closeListManager() {
    if (!(await this.dataManagerModal().isVisible().catch(() => false))) {
      return;
    }
    const close = this.dataManagerModal()
      .locator('button.btn-black, button.close, [data-dismiss="modal"]')
      .filter({ hasText: /Close|×/i })
      .first()
      .or(this.dataManagerModal().locator('button[data-dismiss="modal"]').first());
    if (await close.isVisible().catch(() => false)) {
      await close.evaluate((el: HTMLElement) => el.click()).catch(async () => {
        await close.click({ force: true });
      });
    } else {
      // Escape / dismiss via evaluate when chrome lacks a clear Close control
      await this.list().locator('body').evaluate(() => {
        const modal = document.querySelector('#datamanagerModal') as HTMLElement | null;
        if (modal) {
          modal.classList.remove('in', 'show');
          modal.style.display = 'none';
        }
      });
    }
    await expect(this.dataManagerModal()).toBeHidden({ timeout: 30_000 });
  }

  datasetRow(datasetName: string): Locator {
    const escaped = CampaignsPage.escapeRegExp(datasetName).replace(/ +/g, '\\s+');
    return this.dataManagerFrameLocator()
      .locator('table tbody tr')
      .filter({ hasText: new RegExp(escaped, 'i') });
  }

  /**
   * Soft-reload List Manager `#datasetFrame` when the grid lags after upload.
   * No-op when the iframe document is unavailable.
   */
  async refreshListManagerDatasets() {
    const frame = this.page
      .frames()
      .find((f) => /datamanagementinitiative\.php/i.test(f.url()));
    if (frame) {
      await frame.evaluate(() => {
        try {
          window.location.reload();
        } catch {
          /* cross-origin / detached — ignore */
        }
      }).catch(() => undefined);
      await expect(
        this.dataManagerFrameLocator().getByRole('heading', {
          name: /Available Data Sets/i,
        }),
      )
        .toBeVisible({ timeout: 60_000 })
        .catch(() => undefined);
      return;
    }
    // Fallback: bump iframe src when frame URL not yet resolved
    await this.dataManagerIframe()
      .evaluate((el: HTMLIFrameElement) => {
        const src = el.getAttribute('src') || el.src;
        if (src) el.src = src;
      })
      .catch(() => undefined);
  }

  /**
   * Active column is the cell immediately before Controls.
   * Do not use whole-row text: Controls can include both Active and Inactive labels.
   */
  datasetActiveStatusCell(datasetName: string): Locator {
    // Active column is immediately before Controls (last td)
    return this.datasetRow(datasetName).locator('td:nth-last-child(2)');
  }

  /**
   * New Dataset upload from env path. Returns whether Activate was performed.
   */
  async uploadNewDataset(options: {
    filePath: string;
    datasetName: string;
    activateIfSafe?: boolean;
    automationPrefix?: string;
  }): Promise<{ activated: boolean }> {
    const absolutePath = path.isAbsolute(options.filePath)
      ? options.filePath
      : path.resolve(process.cwd(), options.filePath);

    // Resolve via previewAssumptions().datasetPath / AXP_PREVIEW_DATASET_PATH
    // (default testdata/fixtures/DS_WithoutTZ.csv) — never hardcode smoke CSV names.
    if (!fs.existsSync(absolutePath)) {
      throw new Error(
        `List Manager fixture missing at "${absolutePath}". ` +
          `Set AXP_PREVIEW_DATASET_PATH or place DS_WithoutTZ.csv under testdata/fixtures/.`,
      );
    }

    // New Dataset is often already the default (Select File + Data Set Name visible).
    // Only toggle when those controls are missing.
    const nameVisible = await this.datasetNameInput()
      .first()
      .isVisible()
      .catch(() => false);
    if (!nameVisible) {
      const newBtn = this.newDatasetButton();
      if (await newBtn.first().isVisible().catch(() => false)) {
        await newBtn.first().click();
      } else {
        // changeuploaddstype lives on the initiatives.php document (list frame)
        await this.list().locator('body').evaluate(() => {
          const w = window as unknown as { changeuploaddstype?: (n: number) => void };
          if (typeof w.changeuploaddstype === 'function') {
            w.changeuploaddstype(0);
          }
        });
      }
    }

    await expect(this.uploadFileInput()).toBeAttached({ timeout: 15_000 });
    await expect(this.datasetNameInput()).toBeVisible({ timeout: 15_000 });
    await this.uploadFileInput().setInputFiles(absolutePath);
    await expect
      .poll(
        async () =>
          this.uploadFileInput().evaluate(
            (el: HTMLInputElement) => el.files?.length ?? 0,
          ),
        { timeout: 10_000 },
      )
      .toBeGreaterThan(0);
    await this.datasetNameInput().fill(options.datasetName);

    const dialogMessages: string[] = [];
    const onDialog = async (dialog: {
      message: () => string;
      accept: () => Promise<void>;
    }) => {
      dialogMessages.push(dialog.message());
      await dialog.accept();
    };
    this.page.on('dialog', onDialog);

    // Capture iframe upload result (header mismatch etc. returns HTTP 200 with ERROR JSON)
    let uploadError: string | undefined;
    let uploadOkMessage: string | undefined;
    let uploadResponseSeen = false;
    let lastRefreshAt = 0;
    const onUploadResponse = async (response: {
      url: () => string;
      text: () => Promise<string>;
    }) => {
      if (!/UploadDataFileExistingInitiative\.php/i.test(response.url())) return;
      uploadResponseSeen = true;
      const text = await response.text().catch(() => '');
      const match = text.match(/"returnmessage"\s*:\s*"((?:\\.|[^"\\])*)"/);
      if (match) {
        const message = match[1]
          .replace(/\\u003C/gi, '<')
          .replace(/\\u003E/gi, '>')
          .replace(/\\u002F/gi, '/')
          .replace(/\\"/g, '"')
          .replace(/<[^>]+>/g, '')
          .trim();
        if (/error/i.test(message)) {
          uploadError = message;
        } else if (message) {
          uploadOkMessage = message;
        }
      } else if (text && !/error/i.test(text)) {
        // Non-JSON / empty ERROR body — treat HTTP body without "error" as soft OK
        uploadOkMessage = uploadOkMessage ?? 'upload-response-ok';
      }
    };
    this.page.on('response', onUploadResponse);

    const successNotifyVisible = async (): Promise<boolean> => {
      const scopes = [this.dataManagerModal(), this.dataManagerFrameLocator().locator('body')];
      for (const scope of scopes) {
        const notify = scope
          .locator('.notifyjs-wrapper, .notifyjs-container, .alert, .alert-success')
          .filter({
            hasText: /success|uploaded|loaded|complete|created|saved/i,
          })
          .first();
        if (await notify.isVisible().catch(() => false)) return true;
      }
      // upload_target_data iframe often holds the post result HTML
      const target = this.dataManagerModal().frameLocator(
        'iframe[name="upload_target_data"], #upload_target_data',
      );
      const targetText = await target
        .locator('body')
        .innerText()
        .catch(() => '');
      if (
        targetText &&
        /success|uploaded|loaded|complete/i.test(targetText) &&
        !/error|fail|invalid|header/i.test(targetText)
      ) {
        return true;
      }
      return false;
    };

    try {
      // Frame readiness — Available Data Sets must be live before Upload
      await expect(
        this.dataManagerFrameLocator().getByRole('heading', {
          name: /Available Data Sets/i,
        }),
      ).toBeVisible({ timeout: 60_000 });

      // Submit New Dataset form (target=upload_target_data). Use DOM click —
      // Playwright's click waits on the iframe navigation / upload watch and can hang.
      await expect(this.uploadSubmitButton()).toBeVisible({ timeout: 15_000 });
      await this.uploadSubmitButton().evaluate((btn: HTMLButtonElement) => btn.click());

      const row = this.datasetRow(options.datasetName);
      await expect
        .poll(
          async () => {
            if (uploadError) return 'upload-error';
            if (dialogMessages.some((m) => /error|invalid|fail|header|empty/i.test(m))) {
              return 'dialog';
            }
            if (await row.first().isVisible().catch(() => false)) return 'row';
            // Soft-refresh the datasets grid once upload has returned (list lag)
            const now = Date.now();
            if (
              (uploadResponseSeen || uploadOkMessage) &&
              now - lastRefreshAt > 15_000
            ) {
              lastRefreshAt = now;
              await this.refreshListManagerDatasets();
              if (await row.first().isVisible().catch(() => false)) return 'row';
            }
            if (await successNotifyVisible()) {
              // Toast/target OK — keep polling briefly for the row; treat as success
              // once notify is clear even if Total/row lags (row assert below).
              if (await row.first().isVisible().catch(() => false)) return 'row';
              if (uploadOkMessage || uploadResponseSeen) return 'notify-ok';
            }
            // Response OK without notify — refresh sooner and accept soft success
            if (uploadOkMessage || uploadResponseSeen) {
              if (now - lastRefreshAt > 8_000) {
                lastRefreshAt = now;
                await this.refreshListManagerDatasets();
              }
              if (await row.first().isVisible().catch(() => false)) return 'row';
              if (uploadOkMessage && uploadResponseSeen) return 'response-ok';
            }
            return 'pending';
          },
          { timeout: 180_000 },
        )
        .not.toBe('pending');

      if (uploadError) {
        throw new Error(
          `List Manager upload failed: ${uploadError}. ` +
            `Align AXP_PREVIEW_DATASET_PATH CSV headers with Get Upload Template ` +
            `(exporttemplatefile.php) / Field Manager columns.`,
        );
      }
      if (dialogMessages.some((m) => /error|invalid|fail|header|empty/i.test(m))) {
        throw new Error(`List Manager upload dialog: ${dialogMessages.join(' | ')}`);
      }
      // Prefer row visibility; if only notify/response OK, refresh once more then assert
      if (!(await row.first().isVisible().catch(() => false))) {
        await this.refreshListManagerDatasets();
      }
      await expect(row.first()).toBeVisible({ timeout: 60_000 });
    } finally {
      this.page.off('dialog', onDialog);
      this.page.off('response', onUploadResponse);
    }

    let activated = false;
    const prefix = options.automationPrefix;
    const safeToActivate =
      options.activateIfSafe !== false &&
      !!prefix &&
      options.datasetName.toUpperCase().includes(prefix.toUpperCase());

    if (safeToActivate) {
      activated = await this.activateDatasetIfInactive(options.datasetName);
    }

    return { activated };
  }

  /**
   * 2.4 / suite cleanup naming: `` `${campaignName} LIST` `` (UI length cap 80).
   * Works with spaced automation names (`PW AUTO <stamp> LIST`), not only hyphenated prefixes.
   */
  static automationListDatasetName(campaignName: string): string {
    return `${campaignName} LIST`.slice(0, 80);
  }

  /**
   * Suite cleanup only — List Manager must already be open.
   * Trash the datasets-table row whose Dataset Name matches `datasetName`.
   * Absent row = no-op (returns false). Accepts browser confirm() if shown.
   */
  async trashDatasetIfPresent(datasetName: string): Promise<boolean> {
    const row = this.datasetRow(datasetName).first();
    if (!(await row.isVisible().catch(() => false))) {
      return false;
    }

    const clickTrashOnRow = async (): Promise<boolean> => {
      return row.evaluate((el) => {
        const matchesTrash = (node: HTMLElement) => {
          const onclick = (node.getAttribute('onclick') ?? '').toLowerCase();
          const text = (node.textContent ?? '').replace(/\s+/g, ' ').trim();
          return (
            onclick.includes('trashdataset') ||
            onclick.includes('deletedataset') ||
            /trash\s*dataset/i.test(text)
          );
        };
        const nodes = [...el.querySelectorAll<HTMLElement>('[onclick], a, button, li, span')];
        const target = nodes.find(matchesTrash);
        if (!target) return false;
        target.click();
        return true;
      });
    };

    const acceptDialogs = async (dialog: { accept: () => Promise<void> }) => {
      await dialog.accept();
    };
    this.page.on('dialog', acceptDialogs);
    try {
      let clicked = await clickTrashOnRow();
      if (!clicked) {
        // Controls kebab often hides Trash Dataset until opened
        const kebab = row.locator('.dropdown-toggle, [data-toggle="dropdown"]').last();
        if (await kebab.count()) {
          await kebab.evaluate((el: HTMLElement) => el.click());
        }
        clicked = await clickTrashOnRow();
      }
      if (!clicked) {
        const trash = row
          .getByText(/Trash Dataset/i)
          .or(row.locator('[onclick*="trashdataset"], [onclick*="deletedataset"]'))
          .first();
        if ((await trash.count()) === 0) {
          throw new Error(
            `List Manager dataset "${datasetName}" row is visible but no Trash Dataset control was found`,
          );
        }
        await trash.evaluate((el: HTMLElement) => el.click());
        clicked = true;
      }

      await expect(this.datasetRow(datasetName))
        .toHaveCount(0, { timeout: 60_000 })
        .catch(() => undefined);
      return clicked;
    } finally {
      this.page.off('dialog', acceptDialogs);
    }
  }

  /**
   * Suite cleanup: open List Manager on a still-existing campaign, trash one
   * automation-named dataset if present, then close. Missing campaign or
   * dataset row = no-op (returns false).
   */
  async trashDatasetOnCampaignIfPresent(
    campaignName: string,
    datasetName: string,
  ): Promise<boolean> {
    const search = this.searchInput();
    if (await search.isVisible().catch(() => false)) {
      await search.fill('');
      await search.fill(campaignName);
    }
    if ((await this.campaignRow(campaignName).count()) === 0) {
      if (await search.isVisible().catch(() => false)) {
        await search.fill('');
      }
      return false;
    }

    await this.openListManager(campaignName);
    try {
      return await this.trashDatasetIfPresent(datasetName);
    } finally {
      await this.closeListManager().catch(() => undefined);
    }
  }

  /**
   * Suite afterAll (campaign-administration): for each prefix campaign still on
   * the list, Trash Dataset for the 2.4 `` `${name} LIST` `` row only, then
   * leave campaigns for unmap+trash. Never touches non-prefix campaigns.
   */
  async trashAutomationListDatasetsForPrefixCampaigns(
    prefix: string,
    options?: { extraCampaignNames?: string[]; maxCampaigns?: number },
  ): Promise<number> {
    const normalizedPrefix = CampaignsPage.normalizeAutomationPrefix(prefix);
    if (!normalizedPrefix) {
      throw new Error('Refusing dataset purge: empty automation prefix');
    }

    const length = this.list().locator('select[name="initiativestable_length"]');
    if (await length.isVisible().catch(() => false)) {
      await length.selectOption('100').catch(() => undefined);
    }

    const search = this.searchInput();
    if (await search.isVisible().catch(() => false)) {
      await search.fill('');
      await search.fill(normalizedPrefix);
    }

    const names = new Set<string>();
    for (const extra of options?.extraCampaignNames ?? []) {
      const normalizedExtra = CampaignsPage.normalizeCampaignListName(extra);
      if (normalizedExtra.toUpperCase().startsWith(normalizedPrefix)) {
        names.add(normalizedExtra);
      }
    }

    const rows = this.list().locator('#initiativestable tbody tr');
    const count = await rows.count();
    for (let r = 0; r < count; r++) {
      const text = ((await rows.nth(r).locator('td').first().textContent()) ?? '').trim();
      if (!text || /no data|no matching/i.test(text)) continue;
      const name = CampaignsPage.normalizeCampaignListName(text);
      if (name.toUpperCase().startsWith(normalizedPrefix)) {
        names.add(name);
      }
    }

    if (await search.isVisible().catch(() => false)) {
      await search.fill('');
    }

    const max = options?.maxCampaigns ?? 20;
    let purged = 0;
    let processed = 0;
    for (const name of names) {
      if (processed >= max) break;
      processed += 1;
      const datasetName = CampaignsPage.automationListDatasetName(name);
      const ok = await this.trashDatasetOnCampaignIfPresent(name, datasetName);
      if (ok) purged += 1;
    }
    return purged;
  }

  /**
   * Activate List Manager dataset by display name
   * (`previewAssumptions().datasetUploadName`, e.g. `PW Auto Data <stamp>`).
   * Accepts confirm dialogs; asserts row shows Active when possible.
   */
  async activateDatasetByName(datasetName: string): Promise<void> {
    const row = this.datasetRow(datasetName);
    await expect(row).toBeVisible({ timeout: 30_000 });
    await this.activateDatasetIfInactive(datasetName);
    await expect(this.datasetActiveStatusCell(datasetName)).toHaveText(/^Active$/i, {
      timeout: 60_000,
    });
  }

  async activateDatasetIfInactive(datasetName: string): Promise<boolean> {
    const row = this.datasetRow(datasetName).first();
    await expect(row).toBeVisible({ timeout: 30_000 });
    const statusCell = this.datasetActiveStatusCell(datasetName);
    const status = ((await statusCell.textContent()) ?? '').trim();
    if (/^Active$/i.test(status)) {
      return false;
    }

    const clickChangestatusOne = async (): Promise<boolean> => {
      return row.evaluate((el) => {
        const nodes = [...el.querySelectorAll<HTMLElement>('[onclick*="changestatus"]')];
        const statusOne = nodes.find((node) =>
          /changestatus\s*\(\s*[^,]+,\s*1\s*\)/.test(node.getAttribute('onclick') ?? ''),
        );
        const target = statusOne ?? nodes[0];
        if (!target) return false;
        target.click();
        return true;
      });
    };

    const acceptDialogs = async (dialog: { accept: () => Promise<void> }) => {
      await dialog.accept();
    };
    this.page.on('dialog', acceptDialogs);
    try {
      let clicked = await clickChangestatusOne();
      if (!clicked) {
        // Controls kebab often hides changestatus (display:none) until opened
        const kebab = row.locator('.dropdown-toggle, [data-toggle="dropdown"]').last();
        if (await kebab.count()) {
          await kebab.evaluate((el: HTMLElement) => el.click());
        }
        clicked = await clickChangestatusOne();
      }
      if (!clicked) {
        throw new Error(
          `List Manager dataset "${datasetName}" is Inactive but no changestatus(..., 1) control was found on the row`,
        );
      }

      // Wait for Active; one retry if the grid lagged
      const becameActive = await expect
        .poll(
          async () => {
            const text = ((await statusCell.textContent()) ?? '').trim();
            return /^Active$/i.test(text) ? 'active' : 'pending';
          },
          { timeout: 45_000 },
        )
        .toBe('active')
        .then(() => true)
        .catch(() => false);

      if (!becameActive) {
        await clickChangestatusOne();
        await expect(statusCell).toHaveText(/^Active$/i, { timeout: 60_000 });
      }
      return true;
    } finally {
      this.page.off('dialog', acceptDialogs);
    }
  }
}

/**
 * Setup → Campaign Settings (`settings.php`) — Phone Numbers for CLI inventory.
 */
export class SetupSettingsPage extends BasePage {
  readonly outreach: OutreachAdminFrame;

  constructor(page: Page, outreach?: OutreachAdminFrame) {
    super(page);
    this.outreach = outreach ?? new OutreachAdminFrame(page);
  }

  settings(): FrameLocator {
    return this.outreach.nestedFrame();
  }

  async openCampaignSettings() {
    await this.outreach.openMenuLeaf({
      hrefPart: 'cs-setup-settings.html',
      group: 'sidebarSetup',
    });
    await expect(
      this.outreach.shellTitleText(/Setup\s*\|\s*Settings/i),
    ).toBeVisible({ timeout: 30_000 });
    await expect(this.outreach.nestedIframe().first()).toHaveAttribute(
      'src',
      /settings\.php/i,
    );
  }

  phoneNumbersNav(): Locator {
    return this.settings()
      .locator('#phonenumberspage, a[href="#phonenumbers"]')
      .or(this.settings().getByRole('link', { name: /Phone Numbers/i }));
  }

  phoneNumbersPane(): Locator {
    return this.settings().locator('#phonenumbers');
  }

  phoneNumbersHeading(): Locator {
    return this.settings().getByRole('heading', { name: /Phone Numbers/i });
  }

  addPhoneButton(): Locator {
    return this.settings().locator('#add_manual_phone_number');
  }

  phoneTable(): Locator {
    return this.settings().locator('#phonenumbertable');
  }

  addPhoneModal(): Locator {
    // Plan UI map: #addphonenumberModal (heading Add Phone number). Scope Save here only.
    return this.settings().locator('#addphonenumberModal');
  }

  phoneNumberInput(): Locator {
    return this.addPhoneModal().locator('input[name="phone_numbers[]"]');
  }

  /** Footer Save is onclick=savephonenumber() with no id — never unscoped Save.last(). */
  addPhoneModalSaveButton(): Locator {
    return this.addPhoneModal()
      .locator('button[onclick="savephonenumber()"]')
      .or(this.addPhoneModal().locator('button.btn-green', { hasText: /^Save$/i }));
  }

  phoneTableSearch(): Locator {
    return this.settings().locator('#phonenumbertable_filter input');
  }

  phoneTableLength(): Locator {
    return this.settings().locator('select[name="phonenumbertable_length"]');
  }

  async openPhoneNumbers() {
    const nav = this.phoneNumbersNav().first();
    await expect(nav).toBeAttached({ timeout: 30_000 });
    await nav.evaluate((el: HTMLElement) => {
      el.scrollIntoView({ block: 'nearest' });
      el.click();
    });
    await expect(this.phoneNumbersHeading()).toBeVisible({ timeout: 15_000 });
    await expect(this.addPhoneButton()).toBeVisible({ timeout: 15_000 });
    await expect(this.phoneTable()).toBeVisible({ timeout: 15_000 });
  }

  async findPhoneRow(phone: string): Promise<Locator | null> {
    const digits = phoneDigits(phone);
    const length = this.phoneTableLength();
    if (await length.isVisible().catch(() => false)) {
      await length.selectOption('100').catch(() => undefined);
    }

    const search = this.phoneTableSearch();
    // DataTables treats `+` as regex — clear filter and scan the full page first
    if (await search.isVisible().catch(() => false)) {
      await search.fill('');
    }

    const matchVisibleRows = async (): Promise<Locator | null> => {
      const rows = this.phoneTable().locator('tbody tr');
      const count = await rows.count();
      for (let i = 0; i < count; i++) {
        const row = rows.nth(i);
        const text = ((await row.textContent()) ?? '').trim();
        if (!text || /no data|no matching/i.test(text)) continue;
        if (
          text.includes(phone) ||
          (digits.length > 0 && phoneDigits(text).includes(digits))
        ) {
          return row;
        }
      }
      return null;
    };

    const unfiltered = await matchVisibleRows();
    if (unfiltered) return unfiltered;

    if (await search.isVisible().catch(() => false) && digits.length > 0) {
      await search.fill(digits);
      await search.press('Enter').catch(() => undefined);
      return matchVisibleRows();
    }
    return null;
  }

  /**
   * Reuse existing Setup phone when present; otherwise open #addphonenumberModal,
   * fill phone_numbers[] inside that modal, click modal Save (savephonenumber),
   * wait for hide, then re-scan #phonenumbertable.
   */
  async ensurePhoneNumber(phone: string) {
    await this.openPhoneNumbers();
    const existing = await this.findPhoneRow(phone);
    if (existing) {
      await expect(existing).toBeVisible();
      return;
    }

    // DOM click — Outreach chrome can swallow Playwright pointer clicks
    await this.addPhoneButton().evaluate((el: HTMLElement) => el.click());
    const modal = this.addPhoneModal();
    await expect(modal).toBeVisible({ timeout: 15_000 });
    await expect(
      modal.getByRole('heading', { name: /Add Phone number/i }),
    ).toBeVisible({ timeout: 15_000 });

    const input = this.phoneNumberInput().first();
    await expect(input).toBeVisible({ timeout: 15_000 });
    await input.evaluate((el: HTMLInputElement, value: string) => {
      el.focus();
      el.value = value;
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
    }, phone);

    const acceptDialogs = async (dialog: { accept: () => Promise<void> }) => {
      await dialog.accept();
    };
    this.page.on('dialog', acceptDialogs);
    try {
      const saveResponse = this.page.waitForResponse(
        (r) =>
          r.request().method() === 'POST' && /savephonenumbers\.php/i.test(r.url()),
        { timeout: 30_000 },
      );

      // Modal stays visible ~2s after POST (notify + hide timeout) — do not double-submit.
      const save = this.addPhoneModalSaveButton().first();
      if ((await save.count()) > 0) {
        await save.evaluate((el: HTMLElement) => el.click());
      } else {
        await this.settings().locator('body').evaluate(() => {
          const w = window as unknown as { savephonenumber?: () => void };
          if (typeof w.savephonenumber !== 'function') {
            throw new Error('savephonenumber() is not defined on the settings frame');
          }
          w.savephonenumber();
        });
      }

      const response = await saveResponse;
      const body = (await response.text().catch(() => '')).trim();
      if (!/success/i.test(body)) {
        throw new Error(
          `savephonenumbers.php rejected AXP_PREVIEW_PHONE_NUMBER ` +
            `(HTTP ${response.status()}, body "${body || '(empty)'}"). ` +
            `Client E.164 check passed; this party cannot add that CLI. ` +
            `Point AXP_PREVIEW_PHONE_NUMBER at a number already allowed in Setup → Phone Numbers ` +
            `(or provision it in Infinity). Do not hardcode a substitute.`,
        );
      }

      // CS hides the modal after 2s then location.reload() on hidden.bs.modal
      await expect(modal).toBeHidden({ timeout: 30_000 });
      await expect(this.addPhoneButton()).toBeVisible({ timeout: 60_000 });
      await this.openPhoneNumbers();
      await expect
        .poll(async () => !!(await this.findPhoneRow(phone)), { timeout: 60_000 })
        .toBeTruthy();
    } finally {
      this.page.off('dialog', acceptDialogs);
    }
  }

  /**
   * Delete Setup → Phone Numbers row matching env CLI (digits). No-op if absent.
   * Call only from suite afterAll after campaigns that map this CLI are trashed.
   *
   * Live CS: `deletecallerid(id)` → GET `trashcli.php?check=1`. If `inuse`, UI
   * notifies and never confirms. Otherwise `confirm()` then navigates to
   * `trashcli.php?id=<id>`.
   */
  async deletePhoneNumberIfPresent(phone: string) {
    await this.openPhoneNumbers();
    const row = await this.findPhoneRow(phone);
    if (!row) {
      return false;
    }

    const deleteBtn = row
      .locator('td')
      .last()
      .locator('button[onclick*="deletecallerid"]')
      .first();
    await expect(
      deleteBtn,
      'Setup Phone Numbers row for AXP_PREVIEW_PHONE_NUMBER has no deletecallerid control',
    ).toBeVisible({ timeout: 15_000 });

    const callerId = await deleteBtn.evaluate((el: HTMLElement) => {
      const match = (el.getAttribute('onclick') ?? '').match(/deletecallerid\s*\(\s*(\d+)\s*\)/);
      return match ? Number(match[1]) : null;
    });
    expect(
      callerId,
      'Could not parse deletecallerid(<id>) from Setup Phone Numbers Controls',
    ).toBeTruthy();

    const acceptDialogs = async (dialog: {
      type: () => string;
      message: () => string;
      accept: () => Promise<void>;
    }) => {
      if (/delete this Caller ID/i.test(dialog.message())) {
        await dialog.accept();
        return;
      }
      await dialog.accept();
    };
    this.page.on('dialog', acceptDialogs);

    try {
      const checkResponsePromise = this.page.waitForResponse(
        (r) =>
          r.request().method() === 'GET' &&
          /trashcli\.php/i.test(r.url()) &&
          /[?&]check=1\b/.test(r.url()),
        { timeout: 30_000 },
      );
      // Arm before deletecallerid — confirm() runs in the check callback and navigates immediately
      const trashNavPromise = this.page.waitForResponse(
        (r) =>
          /trashcli\.php/i.test(r.url()) &&
          /[?&]id=\d+/i.test(r.url()) &&
          !/[?&]check=1\b/.test(r.url()),
        { timeout: 45_000 },
      );

      await this.settings().locator('body').evaluate((body, id) => {
        const w = (body.ownerDocument.defaultView ?? window) as unknown as {
          deletecallerid?: (n: number) => void;
        };
        if (typeof w.deletecallerid !== 'function') {
          throw new Error('deletecallerid() is not defined on the settings frame');
        }
        w.deletecallerid(id);
      }, callerId as number);

      const checkResponse = await checkResponsePromise;
      const checkJson = (await checkResponse.json().catch(() => null)) as {
        inuse?: boolean;
        campaigns?: string[];
      } | null;

      if (checkJson?.inuse) {
        trashNavPromise.catch(() => undefined);
        const names = (checkJson.campaigns ?? []).join(', ') || '(unnamed)';
        throw new Error(
          `Cannot delete AXP_PREVIEW_PHONE_NUMBER: still assigned to campaign(s): ${names}. ` +
            `Trash those campaigns first (suite afterAll must remove them before phone delete).`,
        );
      }

      await trashNavPromise;

      // Frame reloads settings.php after trash; re-enter Phone Numbers before asserting
      await this.openCampaignSettings();
      await this.openPhoneNumbers();

      await expect
        .poll(async () => !(await this.findPhoneRow(phone)), { timeout: 60_000 })
        .toBeTruthy();
      return true;
    } finally {
      this.page.off('dialog', acceptDialogs);
    }
  }
}

/** Campaign Manager document inside `#editinitiativeFrame`. */
export class CampaignManagerFrame {
  constructor(private readonly campaigns: CampaignsPage) {}

  root(): FrameLocator {
    return this.campaigns.editFrameLocator();
  }

  tabLink(name: RegExp | string): Locator {
    return this.root().getByRole('link', { name });
  }

  dialerTab(): Locator {
    // href from plan UI map — role click is rejected as outside iframe viewport
    return this.root().locator('a[href="#dialersettings"], #dialernavbutton');
  }

  infinityTab(): Locator {
    return this.root().locator('a[href="#infinityconfig"]').or(this.tabLink(/Avaya Infinity/i));
  }

  openingHoursTab(): Locator {
    return this.root()
      .locator('a[href="#openinghours"]')
      .or(this.tabLink(/Opening Hours/i));
  }

  generalTab(): Locator {
    return this.root().locator('a[href="#general"]').or(this.tabLink(/^General$/i));
  }

  cliRotationTab(): Locator {
    return this.root()
      .locator('a[href="#climanager"]')
      .or(this.tabLink(/CLI Rotation/i));
  }

  productivityTab(): Locator {
    return this.root()
      .locator('a[href="#productivity"], #productivitynavbutton')
      .or(this.tabLink(/Productivity/i));
  }

  productivityPane(): Locator {
    return this.root().locator('#productivity');
  }

  filterSelect(): Locator {
    return this.generalPane().locator('#filterid');
  }

  autoWrapCheckbox(): Locator {
    return this.productivityPane()
      .getByRole('checkbox', { name: /Auto Wrap/i })
      .or(this.productivityPane().locator('#autowrap, input[name*="autowrap"], input[id*="autowrap"]'))
      .first();
  }

  callbackTimeControl(): Locator {
    return this.productivityPane()
      .getByLabel(/Call Back Time|Callback Time|Campaign Callback/i)
      .or(
        this.productivityPane().locator(
          '#callbacktime, #callbackaddition, #campaigncallback, input[name*="callback"], select[name*="callback"]',
        ),
      )
      .first();
  }

  // Native select ids from plan — no accessible name on Chosen-free dialer/queue
  dialerTypeSelect(): Locator {
    return this.root().locator('#dialertype');
  }

  infinityQueueSelect(): Locator {
    return this.root().locator('#InfinityQueueId');
  }

  /** Campaign timezone — Opening Hours `#initiativetimezone` (NOT Setup `#seltimezone`). */
  timezoneSelect(): Locator {
    return this.root().locator('#initiativetimezone');
  }

  callerIdSelect(): Locator {
    return this.root().locator('#callerid');
  }

  infinityPane(): Locator {
    return this.root().locator('#infinityconfig');
  }

  dialerPane(): Locator {
    return this.root().locator('#dialersettings');
  }

  openingHoursPane(): Locator {
    return this.root().locator('#openinghours');
  }

  generalPane(): Locator {
    return this.root().locator('#general');
  }

  cliRotationPane(): Locator {
    return this.root().locator('#climanager');
  }

  /**
   * Campaign Manager iframe is shorter than the tab strip; Playwright rejects
   * pointer clicks as "outside of the viewport". DOM click activates Bootstrap tabs.
   */
  private async activateTab(tab: Locator, pane: Locator) {
    await expect(tab.first()).toBeAttached({ timeout: 30_000 });
    await tab.first().evaluate((el: HTMLElement) => {
      el.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      el.click();
      // Nested Campaign Manager iframe sometimes leaves panes on `fade in` without
      // `active` (display:none). Force Bootstrap 3 show state for the target pane.
      const href = el.getAttribute('href');
      if (href && href.startsWith('#')) {
        const doc = el.ownerDocument;
        doc.querySelectorAll('.tab-pane').forEach((p) => {
          p.classList.remove('active', 'in');
        });
        doc.querySelectorAll('.nav-tabs li, .nav-pills li').forEach((li) => {
          li.classList.remove('active');
        });
        const target = doc.querySelector(href);
        if (target) {
          target.classList.add('active', 'in');
        }
        const li = el.closest('li');
        if (li) li.classList.add('active');
      }
    });
    await expect(pane).toHaveClass(/active/, { timeout: 15_000 });
  }

  async openDialerTab() {
    await this.activateTab(this.dialerTab(), this.dialerPane());
    await expect(this.dialerTypeSelect()).toBeVisible({ timeout: 15_000 });
  }

  /**
   * Open Avaya Infinity until `#infinityconfig` is active and `#InfinityQueueId` visible.
   * Prefer href tab — `.or(role)` can resolve twice after Save/reopen (Canonical 1.1 flake).
   * Polls with re-click / force-show until ready.
   */
  async openInfinityTab() {
    const tab = this.root().locator('a[href="#infinityconfig"]').first();
    const pane = this.infinityPane();
    const queue = this.infinityQueueSelect();
    await expect(tab).toBeAttached({ timeout: 30_000 });

    const forceInfinityPane = async () => {
      await tab.evaluate((el: HTMLElement) => {
        el.scrollIntoView({ block: 'nearest', inline: 'nearest' });
        el.click();
        const href = el.getAttribute('href');
        if (href && href.startsWith('#')) {
          const doc = el.ownerDocument;
          doc.querySelectorAll('.tab-pane').forEach((p) => {
            p.classList.remove('active', 'in');
            (p as HTMLElement).style.removeProperty('display');
          });
          doc.querySelectorAll('.nav-tabs li, .nav-pills li').forEach((li) => {
            li.classList.remove('active');
          });
          const target = doc.querySelector(href) as HTMLElement | null;
          if (target) {
            target.classList.add('active', 'in');
            target.style.display = 'block';
          }
          const li = el.closest('li');
          if (li) li.classList.add('active');
        }
      });
      await pane
        .evaluate((el: HTMLElement) => {
          if (!el.classList.contains('active')) {
            el.classList.add('active', 'in');
            el.style.display = 'block';
          }
        })
        .catch(() => undefined);
    };

    await expect
      .poll(
        async () => {
          const active = await pane
            .evaluate((el) => el.classList.contains('active'))
            .catch(() => false);
          const visible = await queue.isVisible().catch(() => false);
          if (active && visible) return 'ready';
          await forceInfinityPane();
          const activeAfter = await pane
            .evaluate((el) => el.classList.contains('active'))
            .catch(() => false);
          const visibleAfter = await queue.isVisible().catch(() => false);
          return activeAfter && visibleAfter ? 'ready' : 'pending';
        },
        { timeout: 45_000 },
      )
      .toBe('ready');

    await expect(pane).toHaveClass(/active/, { timeout: 5_000 });
    await expect(queue).toBeAttached({ timeout: 15_000 });
    await expect(queue).toBeVisible({ timeout: 15_000 });
  }

  async openOpeningHoursTab() {
    await this.activateTab(this.openingHoursTab(), this.openingHoursPane());
    await expect(this.timezoneSelect()).toBeVisible({ timeout: 15_000 });
  }

  async openGeneralTab() {
    await this.activateTab(this.generalTab(), this.generalPane());
    await expect(this.callerIdSelect()).toBeVisible({ timeout: 15_000 });
  }

  async openCliRotationTab() {
    await this.activateTab(this.cliRotationTab(), this.cliRotationPane());
    await expect(
      this.cliRotationPane().getByText(/Managing Caller IDs/i),
    ).toBeVisible({ timeout: 15_000 });
  }

  async openProductivityTab() {
    await this.activateTab(this.productivityTab(), this.productivityPane());
    await expect(this.productivityPane()).toBeVisible({ timeout: 15_000 });
  }

  async isProductivityTabPresent(timeoutMs = 3_000): Promise<boolean> {
    return this.productivityTab()
      .first()
      .isVisible({ timeout: timeoutMs })
      .catch(async () => (await this.productivityTab().count()) > 0);
  }

  /**
   * Enable Auto Wrap when checkbox present. Prefers next status Logout/Pause over Available.
   * Returns false when Auto Wrap control is absent.
   */
  async enableAutoWrapSafe(): Promise<boolean> {
    await this.openProductivityTab();
    const pane = this.productivityPane();
    const checkbox = pane
      .locator('input[type=checkbox]')
      .filter({ has: pane.locator('xpath=ancestor::*[contains(., "Auto Wrap") or contains(., "Autowrap")]') })
      .or(pane.locator('#autowrap, input[name*="autowrap" i], input[id*="autowrap" i]'))
      .first();

    // Fallback: find checkbox near Auto Wrap label text
    const found = await pane.evaluate(() => {
      const labels = [...document.querySelectorAll('label, span, td, th, div')].filter((n) =>
        /Auto\s*Wrap/i.test((n.textContent ?? '').replace(/\s+/g, ' ').trim()),
      );
      for (const label of labels) {
        const forId = (label as HTMLLabelElement).htmlFor;
        if (forId) {
          const input = document.getElementById(forId) as HTMLInputElement | null;
          if (input?.type === 'checkbox') {
            if (!input.checked) {
              input.checked = true;
              input.dispatchEvent(new Event('input', { bubbles: true }));
              input.dispatchEvent(new Event('change', { bubbles: true }));
              input.dispatchEvent(new Event('click', { bubbles: true }));
            }
            return true;
          }
        }
        const nearby = label
          .closest('tr, .form-group, .row, div')
          ?.querySelector('input[type=checkbox]') as HTMLInputElement | null;
        if (nearby) {
          if (!nearby.checked) {
            nearby.checked = true;
            nearby.dispatchEvent(new Event('input', { bubbles: true }));
            nearby.dispatchEvent(new Event('change', { bubbles: true }));
            nearby.dispatchEvent(new Event('click', { bubbles: true }));
          }
          return true;
        }
      }
      return false;
    });
    if (found) return true;
    if (await checkbox.isVisible().catch(() => false)) {
      if (!(await checkbox.isChecked().catch(() => false))) {
        await checkbox.check({ force: true });
      }
      return true;
    }
    return false;
  }

  async isAutoWrapEnabled(): Promise<boolean> {
    await this.openProductivityTab();
    return this.productivityPane().evaluate(() => {
      const labels = [...document.querySelectorAll('label, span, td, th, div')].filter((n) =>
        /Auto\s*Wrap/i.test((n.textContent ?? '').replace(/\s+/g, ' ').trim()),
      );
      for (const label of labels) {
        const forId = (label as HTMLLabelElement).htmlFor;
        if (forId) {
          const input = document.getElementById(forId) as HTMLInputElement | null;
          if (input?.type === 'checkbox') return input.checked;
        }
        const nearby = label
          .closest('tr, .form-group, .row, div')
          ?.querySelector('input[type=checkbox]') as HTMLInputElement | null;
        if (nearby) return nearby.checked;
      }
      const named = document.querySelector(
        '#autowrap, input[name*="autowrap"], input[id*="autowrap"]',
      ) as HTMLInputElement | null;
      return !!named?.checked;
    });
  }

  /**
   * Set Call Back Time Addition to a short lab-safe numeric value when control exists.
   * Returns the value written, or undefined when control absent.
   */
  async setCallbackTimeAddition(value: string): Promise<string | undefined> {
    await this.openProductivityTab();
    const written = await this.productivityPane().evaluate((pane, v) => {
      const candidates = [
        ...pane.querySelectorAll<HTMLInputElement | HTMLSelectElement>(
          'input, select',
        ),
      ];
      const match = candidates.find((el) => {
        const id = (el.id || el.name || '').toLowerCase();
        const label =
          (el.labels?.[0]?.textContent ?? '') +
          (el.closest('tr, .form-group, .row, div')?.textContent ?? '');
        return (
          /callback|call\s*back/i.test(id + label) &&
          !/autowrap|auto\s*wrap/i.test(id + (el.labels?.[0]?.textContent ?? ''))
        );
      });
      if (!match) return undefined;
      if (match instanceof HTMLSelectElement) {
        const opt =
          [...match.options].find((o) => o.value === v || (o.textContent ?? '').trim() === v) ??
          [...match.options].find((o) => (o.textContent ?? '').includes(v));
        if (!opt) return undefined;
        match.value = opt.value;
        opt.selected = true;
        match.dispatchEvent(new Event('input', { bubbles: true }));
        match.dispatchEvent(new Event('change', { bubbles: true }));
        return (opt.textContent ?? opt.value).trim();
      }
      match.value = v;
      match.dispatchEvent(new Event('input', { bubbles: true }));
      match.dispatchEvent(new Event('change', { bubbles: true }));
      return v;
    }, value);
    return written ?? undefined;
  }

  async readCallbackTimeAddition(): Promise<string | undefined> {
    await this.openProductivityTab();
    return this.productivityPane().evaluate((pane) => {
      const candidates = [
        ...pane.querySelectorAll<HTMLInputElement | HTMLSelectElement>('input, select'),
      ];
      const match = candidates.find((el) => {
        const id = (el.id || el.name || '').toLowerCase();
        const label =
          (el.labels?.[0]?.textContent ?? '') +
          (el.closest('tr, .form-group, .row, div')?.textContent ?? '');
        return /callback|call\s*back/i.test(id + label);
      });
      if (!match) return undefined;
      if (match instanceof HTMLSelectElement) {
        return (match.selectedOptions[0]?.textContent ?? match.value).trim();
      }
      return match.value.trim();
    });
  }

  /**
   * Select disposable filter on General `#filterid` by label prefix/name.
   * Returns selected label or undefined when control/option missing.
   */
  async selectGeneralFilter(filterNameOrPrefix: string): Promise<string | undefined> {
    await this.openGeneralTab();
    const select = this.filterSelect();
    if (!(await select.isVisible().catch(() => false))) {
      return undefined;
    }
    return select.evaluate((el: HTMLSelectElement, needle: string) => {
      const opt = [...el.options].find((o) => {
        const text = (o.textContent ?? '').trim();
        return (
          text === needle ||
          text.toUpperCase().startsWith(needle.toUpperCase()) ||
          text.toUpperCase().includes(needle.toUpperCase())
        );
      });
      if (!opt) return undefined;
      el.value = opt.value;
      opt.selected = true;
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
      return (opt.textContent ?? '').trim();
    }, filterNameOrPrefix);
  }

  async selectedGeneralFilterLabel(): Promise<string> {
    await this.openGeneralTab();
    const select = this.filterSelect();
    if (!(await select.isVisible().catch(() => false))) return '';
    return select.evaluate((el: HTMLSelectElement) => {
      const opt = el.selectedOptions[0];
      return (opt?.textContent ?? '').trim();
    });
  }

  /**
   * Select `#dialertype` by exact visible option label (e.g. Preview, Predictive).
   * Live values are numeric; always match on label text.
   */
  async selectDialerTypeByLabel(label: string) {
    const wanted = label.trim();
    await this.openDialerTab();
    await this.dialerTypeSelect().evaluate((el: HTMLSelectElement, text: string) => {
      const opt = [...el.options].find((o) => (o.textContent ?? '').trim() === text);
      if (!opt) {
        const available = [...el.options]
          .map((o) => (o.textContent ?? '').trim())
          .filter(Boolean)
          .join(' | ');
        throw new Error(
          `Dialer Type option "${text}" not found. Available: ${available || '(none)'}`,
        );
      }
      el.value = opt.value;
      opt.selected = true;
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
    }, wanted);
    await expect
      .poll(async () => this.selectedDialerTypeLabel(), { timeout: 10_000 })
      .toBe(wanted);
  }

  /** Default plan preference: plain Preview (not Recall Rules / Timed). Value is numeric ("1"). */
  async selectDialerTypePreview() {
    await this.selectDialerTypeByLabel('Preview');
  }

  /** Preview with Dialer Recall Rules (live value often "8"). */
  async selectDialerTypePreviewRecallRules() {
    await this.selectDialerTypeByLabel('Preview - Using Dialer Recall Rules');
  }

  /** Predictive dialer (live value often "3"). */
  async selectDialerTypePredictive() {
    await this.selectDialerTypeByLabel('Predictive');
  }

  /** Timed Preview dialer (live value often "2"). */
  async selectDialerTypeTimedPreview() {
    await this.selectDialerTypeByLabel('Timed Preview');
  }

  /** Timed Preview with Dialer Recall Rules (live value often "9"). */
  async selectDialerTypeTimedPreviewRecallRules() {
    await this.selectDialerTypeByLabel('Timed Preview - Using Dialer Recall Rules');
  }

  async selectedDialerTypeLabel(): Promise<string> {
    return this.dialerTypeSelect().evaluate((el: HTMLSelectElement) => {
      const opt = el.selectedOptions[0];
      return (opt?.textContent ?? '').trim();
    });
  }

  // --- Timed Preview Dialer (G1.7 / G1.8) ---

  /**
   * Dial Rate control — Timed Preview fixes this at 1 (often read-only).
   * Live CS: `#dialrate` (with `#dialrateinput` wrapper). Soft presence.
   */
  dialRateControl(): Locator {
    const pane = this.dialerPane();
    return pane
      .locator('#dialrate')
      .or(pane.getByLabel(/Dial Rate/i))
      .or(pane.locator('#dialRate, #DialRate, #dialrateinput input'))
      .first();
  }

  /** Target Number on Dialer. Live CS: `#targetnumberfieldid` select. Soft presence. */
  targetNumberControl(): Locator {
    const pane = this.dialerPane();
    return pane
      .locator('#targetnumberfieldid')
      .or(pane.getByLabel(/Target Number/i))
      .or(pane.locator('#targetnumber, #targetNumber, #TargetNumber'))
      .first();
  }

  /**
   * Dialer Outcome Settings chrome for Recall Rules dialer variants.
   * Prefer `#dialeroutcomesettingsdiv` — do NOT use getByText(/Recall Rules/) which
   * also matches hidden `#dialertype` option labels and fails isVisible().
   */
  recallRulesChrome(): Locator {
    const pane = this.dialerPane();
    return pane
      .locator('#dialeroutcomesettingsdiv')
      .or(pane.getByRole('heading', { name: /Dialer Outcome Settings/i }))
      .or(pane.locator('#recallrules, #dialeroutcomesettings, #outcomesettings'))
      .first();
  }

  /**
   * Spot-check No Contact outcome rows under Dialer Outcome Settings
   * (No Answer / Busy / Answer Machine — live labels only).
   */
  recallNoContactChrome(): Locator {
    const section = this.dialerPane().locator('#dialeroutcomesettingsdiv');
    return section
      .getByText(/^No Answer$/i)
      .or(section.getByText(/^Busy$/i))
      .or(section.getByText(/^Answer Machine$/i))
      .first();
  }

  async isDialRateVisible(timeoutMs = 3_000): Promise<boolean> {
    return this.dialRateControl()
      .isVisible({ timeout: timeoutMs })
      .catch(() => false);
  }

  async readDialRate(): Promise<string> {
    const control = this.dialRateControl();
    await expect(control).toBeVisible({ timeout: 10_000 });
    return control.evaluate((el: HTMLInputElement | HTMLSelectElement) => {
      if (el instanceof HTMLSelectElement) {
        const opt = el.selectedOptions[0];
        return (opt?.textContent ?? el.value ?? '').trim();
      }
      return (el.value ?? '').trim();
    });
  }

  async isRecallRulesChromeVisible(timeoutMs = 5_000): Promise<boolean> {
    return this.recallRulesChrome()
      .isVisible({ timeout: timeoutMs })
      .catch(() => false);
  }

  async isRecallNoContactChromeVisible(timeoutMs = 3_000): Promise<boolean> {
    return this.recallNoContactChrome()
      .isVisible({ timeout: timeoutMs })
      .catch(() => false);
  }

  // --- Predictive Dialer / AMD (G1.10) — soft presence; licenses may hide chrome ---

  /**
   * Overall Attempts control on Dialer (select or number input).
   * Prefer label association; fall back to common CS ids / name fragments.
   */
  overallAttemptsControl(): Locator {
    const pane = this.dialerPane();
    return pane
      .getByLabel(/Overall Attempts/i)
      .or(pane.locator('#overallattempts, #overallAttempts, #maxattempts'))
      .or(
        pane.locator(
          'select[name*="overallattempt"], input[name*="overallattempt"], select[name*="OverallAttempt"], input[name*="OverallAttempt"]',
        ),
      )
      .or(
        pane.locator(
          'select[name*="maxattempt"], input[name*="maxattempt"], select[name*="MaxAttempt"], input[name*="MaxAttempt"]',
        ),
      )
      .first();
  }

  /**
   * AMD / AM Detection enable control (checkbox, select, or toggle) when licensed.
   */
  amdEnableControl(): Locator {
    const pane = this.dialerPane();
    return pane
      .getByLabel(/AM Detection|Answer Machine Detection|^AMD$/i)
      .or(pane.getByRole('checkbox', { name: /AM Detection|AMD|Answer Machine/i }))
      .or(pane.locator('#amd, #amdetection, #am_detection'))
      .or(
        pane.locator(
          'input[name*="amd"], select[name*="amd"], input[name*="amdetection"], select[name*="amdetection"]',
        ),
      )
      .first();
  }

  /** Message Playback — Answer Machine Reached announcement select (lab-provisioned options). */
  answerMachineMessageSelect(): Locator {
    const pane = this.dialerPane();
    return pane
      .getByLabel(/Answer Machine Reached/i)
      .or(pane.locator('#answermachinemessage, #amdmessage, #ammessage'))
      .or(
        pane.locator(
          'select[name*="answermachine"], select[name*="AnswerMachine"], select[name*="amdmessage"]',
        ),
      )
      .first();
  }

  /** Message Playback — Dialer Abandoned announcement select. */
  dialerAbandonedMessageSelect(): Locator {
    const pane = this.dialerPane();
    return pane
      .getByLabel(/Dialer Abandoned/i)
      .or(pane.locator('#abandonedmessage, #dialerabandonedmessage'))
      .or(pane.locator('select[name*="abandon"], select[name*="Abandon"]'))
      .first();
  }

  async isOverallAttemptsVisible(timeoutMs = 3_000): Promise<boolean> {
    return this.overallAttemptsControl()
      .isVisible({ timeout: timeoutMs })
      .catch(() => false);
  }

  async isAmdChromeVisible(timeoutMs = 3_000): Promise<boolean> {
    const amd = await this.amdEnableControl()
      .isVisible({ timeout: timeoutMs })
      .catch(() => false);
    if (amd) return true;
    const amMsg = await this.answerMachineMessageSelect()
      .isVisible({ timeout: 1_000 })
      .catch(() => false);
    const abMsg = await this.dialerAbandonedMessageSelect()
      .isVisible({ timeout: 1_000 })
      .catch(() => false);
    return amMsg || abMsg;
  }

  /**
   * Set Overall Attempts to a lab-safe small integer (select option or fill input).
   * Returns the value written (as string) for persistence asserts.
   */
  async setOverallAttempts(value: number): Promise<string> {
    const wanted = String(value);
    const control = this.overallAttemptsControl();
    await expect(control).toBeVisible({ timeout: 10_000 });
    const tag = await control.evaluate((el) => el.tagName.toLowerCase());
    if (tag === 'select') {
      await control.evaluate((el: HTMLSelectElement, v: string) => {
        const opt =
          [...el.options].find((o) => o.value === v) ??
          [...el.options].find((o) => (o.textContent ?? '').trim() === v);
        if (!opt) {
          const available = [...el.options]
            .map((o) => `${o.value}:${(o.textContent ?? '').trim()}`)
            .join(' | ');
          throw new Error(`Overall Attempts option "${v}" not found. Available: ${available}`);
        }
        el.value = opt.value;
        opt.selected = true;
        el.dispatchEvent(new Event('input', { bubbles: true }));
        el.dispatchEvent(new Event('change', { bubbles: true }));
      }, wanted);
    } else {
      await control.fill(wanted);
      await control.dispatchEvent('change');
    }
    return wanted;
  }

  async readOverallAttempts(): Promise<string> {
    const control = this.overallAttemptsControl();
    return control.evaluate((el) => {
      if (el instanceof HTMLSelectElement) {
        const opt = el.selectedOptions[0];
        return (opt?.value || opt?.textContent || '').trim();
      }
      if (el instanceof HTMLInputElement) {
        return el.value.trim();
      }
      return ((el as HTMLElement).textContent ?? '').trim();
    });
  }

  /**
   * Enable AMD when a checkbox/select is present. No-op friendly — caller checks visibility.
   */
  async enableAmdIfPresent(): Promise<boolean> {
    const control = this.amdEnableControl();
    const visible = await control.isVisible({ timeout: 3_000 }).catch(() => false);
    if (!visible) return false;

    const kind = await control.evaluate((el) => {
      if (el instanceof HTMLInputElement && el.type === 'checkbox') return 'checkbox';
      if (el instanceof HTMLSelectElement) return 'select';
      return 'other';
    });

    if (kind === 'checkbox') {
      const checked = await control.isChecked();
      if (!checked) {
        await control.check({ force: true });
      }
      return true;
    }

    if (kind === 'select') {
      await control.evaluate((el: HTMLSelectElement) => {
        const opt = [...el.options].find((o) => {
          const t = (o.textContent ?? '').trim().toLowerCase();
          return t === 'on' || t === 'yes' || t === 'enabled' || o.value === '1';
        });
        if (!opt) return;
        el.value = opt.value;
        opt.selected = true;
        el.dispatchEvent(new Event('input', { bubbles: true }));
        el.dispatchEvent(new Event('change', { bubbles: true }));
      });
      return true;
    }

    await control.click({ force: true }).catch(() => undefined);
    return true;
  }

  /**
   * Select first non-empty / non-"None" option on a message select matching label pattern.
   * Returns selected option text, or undefined when control absent / no usable option.
   */
  async selectFirstProvisionedMessage(
    which: 'answerMachine' | 'dialerAbandoned',
  ): Promise<string | undefined> {
    const control =
      which === 'answerMachine'
        ? this.answerMachineMessageSelect()
        : this.dialerAbandonedMessageSelect();
    const visible = await control.isVisible({ timeout: 3_000 }).catch(() => false);
    if (!visible) return undefined;

    const selected = await control.evaluate((el: HTMLSelectElement) => {
      const usable = [...el.options].filter((o) => {
        const text = (o.textContent ?? '').trim();
        const value = o.value.trim();
        if (!text && !value) return false;
        if (/^[-–—]?\s*none\s*[-–—]?$/i.test(text)) return false;
        if (value === '0' || value === '' || value === '-1') return false;
        return true;
      });
      if (usable.length === 0) return undefined;
      const opt = usable[0];
      el.value = opt.value;
      opt.selected = true;
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
      return (opt.textContent ?? '').trim();
    });
    return selected ?? undefined;
  }

  async selectedMessageLabel(
    which: 'answerMachine' | 'dialerAbandoned',
  ): Promise<string | undefined> {
    const control =
      which === 'answerMachine'
        ? this.answerMachineMessageSelect()
        : this.dialerAbandonedMessageSelect();
    const visible = await control.isVisible({ timeout: 2_000 }).catch(() => false);
    if (!visible) return undefined;
    return control.evaluate((el: HTMLSelectElement) => {
      const opt = el.selectedOptions[0];
      return (opt?.textContent ?? '').trim();
    });
  }

  /**
   * Associate `#InfinityQueueId` with `AXP_PREVIEW_QUEUE1` only.
   * Never fall back to QUEUE2 — if the label is missing, fail with available option labels.
   */
  async selectInfinityQueue(queueLabel: string) {
    const wanted = queueLabel.trim();
    await this.openInfinityTab();
    const select = this.infinityQueueSelect();
    const options = (await select.locator('option').allTextContents()).map((t) =>
      t.trim(),
    );
    const match = options.find((t) => t === wanted);
    if (!match) {
      throw new Error(
        `AXP_PREVIEW_QUEUE1 "${wanted}" not found in #InfinityQueueId options ` +
          `(env label mismatch, lab Step 1 Outreach custom tab, or Infinity→CS sync lag). ` +
          `Do not fall back to AXP_PREVIEW_QUEUE2. ` +
          `Available options: ${options.filter(Boolean).join(' | ') || '(none)'}`,
      );
    }
    // Set via DOM — Playwright selectOption can report success while the Chosen-adjacent
    // native control still shows "-- None --" under this nested iframe.
    await select.evaluate((el: HTMLSelectElement, label: string) => {
      const opt = [...el.options].find((o) => (o.textContent ?? '').trim() === label);
      if (!opt) {
        throw new Error(`option not found: ${label}`);
      }
      el.value = opt.value;
      opt.selected = true;
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
    }, wanted);
    await expect
      .poll(async () => this.selectedInfinityQueueLabel(), { timeout: 10_000 })
      .toBe(wanted);
  }

  async selectedInfinityQueueLabel(): Promise<string> {
    return this.infinityQueueSelect().evaluate((el: HTMLSelectElement) => {
      const opt = el.selectedOptions[0];
      return (opt?.textContent ?? '').trim();
    });
  }

  /**
   * Select campaign timezone by value or visible label matching AXP_PREVIEW_TIMEZONE.
   * Uses Opening Hours `#initiativetimezone` only — never Setup `#seltimezone`.
   */
  async selectTimezone(timezone: string) {
    await this.openOpeningHoursTab();
    const select = this.timezoneSelect();
    const found = await select.evaluate((el: HTMLSelectElement, tz: string) => {
      const opt = [...el.options].find((o) => {
        const text = (o.textContent ?? '').trim();
        return o.value === tz || text === tz || text.includes(tz);
      });
      if (!opt) return false;
      el.value = opt.value;
      opt.selected = true;
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
      return true;
    }, timezone);
    if (!found) {
      throw new Error(
        `Timezone "${timezone}" not in #initiativetimezone options (misconfigured AXP_PREVIEW_TIMEZONE)`,
      );
    }
    await expect
      .poll(async () => this.selectedTimezoneMatches(timezone), { timeout: 10_000 })
      .toBeTruthy();
  }

  async selectedTimezoneLabel(): Promise<string> {
    return this.timezoneSelect().evaluate((el: HTMLSelectElement) => {
      const opt = el.selectedOptions[0];
      return (opt?.textContent ?? '').trim();
    });
  }

  async selectedTimezoneValue(): Promise<string> {
    return this.timezoneSelect().evaluate((el: HTMLSelectElement) => el.value);
  }

  async selectedTimezoneMatches(timezone: string): Promise<boolean> {
    const value = await this.selectedTimezoneValue();
    const label = await this.selectedTimezoneLabel();
    return value === timezone || label === timezone || label.includes(timezone);
  }

  private static readonly OPENING_HOUR_DAYS = [
    'monday',
    'tuesday',
    'wednesday',
    'thursday',
    'friday',
    'saturday',
    'sunday',
  ] as const;

  /**
   * Opening Hours: all seven days enabled with 00:00–23:59 (plan UI map).
   */
  async setOpeningHours24x7() {
    await this.openOpeningHoursTab();
    const days = CampaignManagerFrame.OPENING_HOUR_DAYS;
    for (const day of days) {
      const checkbox = this.root().locator(`input[type=checkbox][id="${day}"]`);
      await checkbox.evaluate((el: HTMLInputElement) => {
        if (!el.checked) {
          el.checked = true;
          el.dispatchEvent(new Event('input', { bubbles: true }));
          el.dispatchEvent(new Event('change', { bubbles: true }));
          el.dispatchEvent(new Event('click', { bubbles: true }));
        }
      });
      const start = this.root().locator(`#${day}start`);
      const end = this.root().locator(`#${day}end`);
      await start.evaluate((el: HTMLSelectElement) => {
        const opt =
          [...el.options].find((o) => (o.textContent ?? '').trim() === '00:00') ??
          el.options[0];
        if (!opt) return;
        el.value = opt.value;
        opt.selected = true;
        el.dispatchEvent(new Event('input', { bubbles: true }));
        el.dispatchEvent(new Event('change', { bubbles: true }));
      });
      await end.evaluate((el: HTMLSelectElement) => {
        const opt = [...el.options].find((o) => (o.textContent ?? '').trim() === '23:59');
        if (!opt) {
          const last = el.options[el.options.length - 1];
          if (last) {
            el.value = last.value;
            last.selected = true;
          }
        } else {
          el.value = opt.value;
          opt.selected = true;
        }
        el.dispatchEvent(new Event('input', { bubbles: true }));
        el.dispatchEvent(new Event('change', { bubbles: true }));
      });
    }
    await expect
      .poll(async () => this.openingHours24x7Configured(), { timeout: 15_000 })
      .toBeTruthy();
  }

  async openingHours24x7Configured(): Promise<boolean> {
    const days = CampaignManagerFrame.OPENING_HOUR_DAYS;
    return this.openingHoursPane().evaluate((pane, dayIds) => {
      const doc = pane.ownerDocument;
      for (const day of dayIds) {
        const cb = doc.querySelector(`input[type=checkbox][id="${day}"]`) as
          | HTMLInputElement
          | null;
        if (!cb?.checked) return false;
        const start = doc.querySelector(`#${day}start`) as HTMLSelectElement | null;
        const end = doc.querySelector(`#${day}end`) as HTMLSelectElement | null;
        if (!start || !end) return false;
        const startLabel = (start.selectedOptions[0]?.textContent ?? '').trim();
        const endLabel = (end.selectedOptions[0]?.textContent ?? '').trim();
        if (startLabel !== '00:00') return false;
        if (endLabel !== '23:59') return false;
      }
      return true;
    }, [...days]);
  }

  /**
   * Opening Hours: partial-week activation window (subset of days + open/close).
   * Unticked days stay disabled — deepens G2.2 beyond the canonical 24×7 path.
   * Documented defaults: Mon/Wed/Fri 09:00–17:00; Tue/Thu/Sat/Sun off.
   */
  async setOpeningHoursPartialWeek(options?: {
    enabledDays?: ReadonlyArray<(typeof CampaignManagerFrame.OPENING_HOUR_DAYS)[number]>;
    start?: string;
    end?: string;
  }) {
    const enabledDays = options?.enabledDays ?? (['monday', 'wednesday', 'friday'] as const);
    const startLabel = options?.start ?? '09:00';
    const endLabel = options?.end ?? '17:00';
    const enabled = new Set<string>(enabledDays);

    await this.openOpeningHoursTab();
    const days = CampaignManagerFrame.OPENING_HOUR_DAYS;
    for (const day of days) {
      const wantOn = enabled.has(day);
      const checkbox = this.root().locator(`input[type=checkbox][id="${day}"]`);
      await checkbox.evaluate((el: HTMLInputElement, on: boolean) => {
        if (el.checked === on) return;
        el.checked = on;
        el.dispatchEvent(new Event('input', { bubbles: true }));
        el.dispatchEvent(new Event('change', { bubbles: true }));
        el.dispatchEvent(new Event('click', { bubbles: true }));
      }, wantOn);

      if (!wantOn) continue;

      const start = this.root().locator(`#${day}start`);
      const end = this.root().locator(`#${day}end`);
      await start.evaluate((el: HTMLSelectElement, label: string) => {
        const opt =
          [...el.options].find((o) => (o.textContent ?? '').trim() === label) ??
          el.options[0];
        if (!opt) return;
        el.value = opt.value;
        opt.selected = true;
        el.dispatchEvent(new Event('input', { bubbles: true }));
        el.dispatchEvent(new Event('change', { bubbles: true }));
      }, startLabel);
      const endOk = await end.evaluate((el: HTMLSelectElement, label: string) => {
        const opt = [...el.options].find((o) => (o.textContent ?? '').trim() === label);
        if (!opt) return false;
        el.value = opt.value;
        opt.selected = true;
        el.dispatchEvent(new Event('input', { bubbles: true }));
        el.dispatchEvent(new Event('change', { bubbles: true }));
        return true;
      }, endLabel);
      if (!endOk) {
        throw new Error(`Opening Hours end option "${endLabel}" not found for ${day}`);
      }
    }

    await expect
      .poll(
        async () =>
          this.openingHoursPartialWeekConfigured({
            enabledDays: [...enabledDays],
            start: startLabel,
            end: endLabel,
          }),
        { timeout: 15_000 },
      )
      .toBeTruthy();
  }

  async openingHoursPartialWeekConfigured(options?: {
    enabledDays?: ReadonlyArray<(typeof CampaignManagerFrame.OPENING_HOUR_DAYS)[number]>;
    start?: string;
    end?: string;
  }): Promise<boolean> {
    const enabledDays = options?.enabledDays ?? (['monday', 'wednesday', 'friday'] as const);
    const startLabel = options?.start ?? '09:00';
    const endLabel = options?.end ?? '17:00';
    const enabled = new Set<string>(enabledDays);
    const days = CampaignManagerFrame.OPENING_HOUR_DAYS;

    return this.openingHoursPane().evaluate(
      (pane, args) => {
        const doc = pane.ownerDocument;
        for (const day of args.days) {
          const wantOn = args.enabled.includes(day);
          const cb = doc.querySelector(`input[type=checkbox][id="${day}"]`) as
            | HTMLInputElement
            | null;
          if (!cb) return false;
          if (!!cb.checked !== wantOn) return false;
          if (!wantOn) continue;
          const start = doc.querySelector(`#${day}start`) as HTMLSelectElement | null;
          const end = doc.querySelector(`#${day}end`) as HTMLSelectElement | null;
          if (!start || !end) return false;
          const startText = (start.selectedOptions[0]?.textContent ?? '').trim();
          const endText = (end.selectedOptions[0]?.textContent ?? '').trim();
          if (startText !== args.start) return false;
          if (endText !== args.end) return false;
        }
        return true;
      },
      { days: [...days], enabled: [...enabled], start: startLabel, end: endLabel },
    );
  }

  /**
   * General `#callerid` — match env phone by digits (options may append
   * "Avaya Infinity Number"). Fails clearly if 2.2 Setup phone is missing.
   */
  /**
   * Clear General `#callerid` to `- None -` / value `0`.
   * Required before trash when suite cleanup will delete the Setup phone —
   * otherwise trashcli.php keeps a ghost `inuse` on the campaign name.
   */
  async clearCallerIdNone() {
    await this.openGeneralTab();
    const select = this.callerIdSelect();
    const cleared = await select.evaluate((el: HTMLSelectElement) => {
      const none = [...el.options].find((o) => {
        const text = (o.textContent ?? '').trim();
        return (
          o.value === '0' ||
          o.value === '' ||
          /^-\s*None\s*-$/i.test(text) ||
          /^none$/i.test(text)
        );
      });
      if (!none) return false;
      el.value = none.value;
      none.selected = true;
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
      return true;
    });
    if (!cleared) {
      throw new Error('Could not select "- None -" on General #callerid');
    }
  }

  async selectCallerId(phone: string) {
    await this.openGeneralTab();
    const select = this.callerIdSelect();
    const digits = phoneDigits(phone);
    const found = await select.evaluate(
      (el: HTMLSelectElement, needle: { phone: string; digits: string }) => {
        const digitOnly = (s: string) => s.replace(/\D/g, '');
        const opt = [...el.options].find((o) => {
          const text = (o.textContent ?? '').trim();
          const val = o.value ?? '';
          return (
            text.includes(needle.phone) ||
            val.includes(needle.phone) ||
            (needle.digits.length > 0 &&
              (digitOnly(text).includes(needle.digits) ||
                digitOnly(val).includes(needle.digits)))
          );
        });
        if (!opt) return false;
        el.value = opt.value;
        opt.selected = true;
        el.dispatchEvent(new Event('input', { bubbles: true }));
        el.dispatchEvent(new Event('change', { bubbles: true }));
        return true;
      },
      { phone, digits },
    );
    if (!found) {
      const options = await select.locator('option').allTextContents();
      throw new Error(
        `Caller ID "${phone}" not in #callerid options — run/fix Setup Phone Numbers (2.2) first. ` +
          `Available: ${options.map((t) => t.trim()).filter(Boolean).join(', ')}`,
      );
    }
    await expect
      .poll(async () => this.selectedCallerIdMatches(phone), { timeout: 10_000 })
      .toBeTruthy();
  }

  async selectedCallerIdLabel(): Promise<string> {
    return this.callerIdSelect().evaluate((el: HTMLSelectElement) => {
      const opt = el.selectedOptions[0];
      return (opt?.textContent ?? '').trim();
    });
  }

  async selectedCallerIdMatches(phone: string): Promise<boolean> {
    const label = await this.selectedCallerIdLabel();
    const digits = phoneDigits(phone);
    return (
      label.includes(phone) ||
      (digits.length > 0 && phoneDigits(label).includes(digits))
    );
  }

  cliCallerIdSelects(): Locator {
    return this.cliRotationPane().locator(
      'select[name*="caller"], select.callerid, table select',
    );
  }

  addCallerIdButton(): Locator {
    return this.cliRotationPane()
      .getByRole('button', { name: /^Add$/i })
      .or(this.cliRotationPane().locator('[onclick*="addcallerid"]'));
  }

  /**
   * Ensure CLI Rotation has a row mapping the env phone; Add row if needed.
   */
  async ensureCliRotationCallerId(phone: string) {
    await this.openCliRotationTab();
    const digits = phoneDigits(phone);

    const alreadyMapped = await this.cliCallerIdSelects().evaluateAll(
      (els, needle: { phone: string; digits: string }) => {
        const digitOnly = (s: string) => s.replace(/\D/g, '');
        return els.some((el) => {
          const select = el as HTMLSelectElement;
          const opt = select.selectedOptions[0];
          const text = (opt?.textContent ?? '').trim();
          const val = opt?.value ?? '';
          return (
            text.includes(needle.phone) ||
            val.includes(needle.phone) ||
            (needle.digits.length > 0 &&
              (digitOnly(text).includes(needle.digits) ||
                digitOnly(val).includes(needle.digits)))
          );
        });
      },
      { phone, digits },
    );

    if (alreadyMapped) {
      return;
    }

    // Add a Caller ID row via addcallerid() when present
    const added = await this.root().locator('body').evaluate(() => {
      const w = window as unknown as { addcallerid?: () => void };
      if (typeof w.addcallerid === 'function') {
        w.addcallerid();
        return true;
      }
      return false;
    });
    if (!added) {
      const btn = this.addCallerIdButton().first();
      await expect(btn).toBeVisible({ timeout: 10_000 });
      await btn.click();
    }

    await expect
      .poll(async () => this.cliCallerIdSelects().count(), { timeout: 15_000 })
      .toBeGreaterThan(0);

    // Set the last (new) Caller ID select to the env phone
    const selects = this.cliCallerIdSelects();
    const last = selects.last();
    const found = await last.evaluate(
      (el: HTMLSelectElement, needle: { phone: string; digits: string }) => {
        const digitOnly = (s: string) => s.replace(/\D/g, '');
        const opt = [...el.options].find((o) => {
          const text = (o.textContent ?? '').trim();
          const val = o.value ?? '';
          return (
            text.includes(needle.phone) ||
            val.includes(needle.phone) ||
            (needle.digits.length > 0 &&
              (digitOnly(text).includes(needle.digits) ||
                digitOnly(val).includes(needle.digits)))
          );
        });
        if (!opt) return false;
        el.value = opt.value;
        opt.selected = true;
        el.dispatchEvent(new Event('input', { bubbles: true }));
        el.dispatchEvent(new Event('change', { bubbles: true }));
        return true;
      },
      { phone, digits },
    );
    if (!found) {
      throw new Error(
        `CLI Rotation Caller ID "${phone}" not available in row dropdown — fix Setup Phone Numbers (2.2)`,
      );
    }
    await expect
      .poll(async () => this.cliRotationHasPhone(phone), { timeout: 10_000 })
      .toBeTruthy();
  }

  async cliRotationHasPhone(phone: string): Promise<boolean> {
    const digits = phoneDigits(phone);
    return this.cliCallerIdSelects().evaluateAll(
      (els, needle: { phone: string; digits: string }) => {
        const digitOnly = (s: string) => s.replace(/\D/g, '');
        return els.some((el) => {
          const select = el as HTMLSelectElement;
          const opt = select.selectedOptions[0];
          const text = (opt?.textContent ?? '').trim();
          const val = opt?.value ?? '';
          return (
            text.includes(needle.phone) ||
            val.includes(needle.phone) ||
            (needle.digits.length > 0 &&
              (digitOnly(text).includes(needle.digits) ||
                digitOnly(val).includes(needle.digits)))
          );
        });
      },
      { phone, digits },
    );
  }
}
