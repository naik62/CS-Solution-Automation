import { expect, type FrameLocator, type Locator, type Page } from '@playwright/test';
import { BasePage } from '../BasePage';
import { OutreachAdminFrame } from './OutreachAdminFrame';

/**
 * Data › Internal DNC (`cs-data-dnc.html` → `internaldncregister.php`).
 */
export class InternalDncPage extends BasePage {
  readonly outreach: OutreachAdminFrame;

  constructor(page: Page, outreach?: OutreachAdminFrame) {
    super(page);
    this.outreach = outreach ?? new OutreachAdminFrame(page);
  }

  content(): FrameLocator {
    return this.outreach.nestedFrame();
  }

  async open() {
    await this.outreach.openMenuLeaf({
      hrefPart: 'cs-data-dnc.html',
      group: 'sidebarData',
    });
    await expect(this.outreach.nestedIframe().first()).toHaveAttribute(
      'src',
      /internaldncregister\.php/i,
    );
    await expect(this.content().getByText(/DNC/i).first()).toBeVisible({ timeout: 30_000 });
  }

  downloadTemplateControl(): Locator {
    return this.content()
      .getByRole('button', { name: /Download DNC Template/i })
      .or(this.content().getByRole('link', { name: /Download DNC Template/i }))
      .or(this.content().getByText(/Download DNC Template/i).first());
  }

  /** Upload Data Now file input (`#uploaddatafile`). */
  uploadFileInput(): Locator {
    return this.content()
      .locator('#uploaddatafile')
      .or(this.content().locator('input[type="file"][name="uploaddatafile"]'))
      .first();
  }

  uploadButton(): Locator {
    return this.content()
      .getByRole('button', { name: /^Upload$/i })
      .or(this.content().locator('button[onclick*="uploadData"]'))
      .first();
  }

  /**
   * Soft discovery: whether Upload Data Now file input + Upload control are present.
   * File inputs are often opacity/size-hidden — use attached, not visible.
   */
  async hasUploadControls(): Promise<boolean> {
    const fileOk = (await this.uploadFileInput().count()) > 0;
    const btnOk =
      (await this.uploadButton().count()) > 0 ||
      (await this.content().getByText(/Upload Data Now/i).count()) > 0;
    return fileOk && btnOk;
  }

  /**
   * Choose File → Upload. Expects success copy when lab accepts the worksheet.
   * Caller must supply a disposable fixture path (env) — never invent phone digits here.
   */
  async uploadDncWorksheet(filePath: string): Promise<void> {
    const input = this.uploadFileInput();
    await expect(input).toBeAttached({ timeout: 15_000 });
    await input.setInputFiles(filePath);

    const btn = this.uploadButton();
    await expect(btn).toBeVisible({ timeout: 10_000 });
    await btn.click();

    await expect(
      this.content().getByText(/Success!.*uploaded|has been uploaded|upload(?:ed)? successfully/i).first(),
    ).toBeVisible({ timeout: 60_000 });
  }

  /**
   * Click Download DNC Template and return the download suggested filename.
   */
  async downloadTemplate(): Promise<string> {
    const control = this.downloadTemplateControl();
    await expect(control).toBeVisible({ timeout: 15_000 });

    const downloadPromise = this.page.waitForEvent('download', { timeout: 60_000 });
    await control.click();
    const download = await downloadPromise;
    const filename = download.suggestedFilename();
    await download.cancel().catch(() => undefined);
    return filename;
  }

  addButton(): Locator {
    return this.content()
      .getByRole('button', { name: /^Add\s*\+?$/i })
      .or(this.content().getByRole('link', { name: /^Add\s*\+?$/i }))
      .or(this.content().getByText(/^Add\s*\+$/i))
      .first();
  }

  searchInput(): Locator {
    return this.content()
      .getByPlaceholder(/Search/i)
      .or(this.content().getByLabel(/Search DNC Register|Search/i))
      .or(this.content().locator('input[name*="search" i], input[id*="search" i]'))
      .first();
  }

  searchButton(): Locator {
    return this.content()
      .getByRole('button', { name: /^Search$/i })
      .or(this.content().locator('button[onclick*="search" i], input[type="button"][value*="Search" i]'))
      .first();
  }

  displayAllButton(): Locator {
    return this.content()
      .getByRole('button', { name: /Display\s+All\s+DNC\s+Records/i })
      .or(this.content().getByRole('link', { name: /Display\s+All\s+DNC\s+Records/i }))
      .or(this.content().getByText(/Display\s+All\s+DNC\s+Records/i))
      .first();
  }

  exportAllButton(): Locator {
    return this.content()
      .getByRole('button', { name: /Export\s*all/i })
      .or(this.content().getByRole('link', { name: /Export\s*all/i }))
      .or(this.content().getByText(/^Export\s*all$/i))
      .first();
  }

  /** Lower-pane rows that contain the given phone number text. */
  phoneNumberRow(phoneNumber: string): Locator {
    const escaped = phoneNumber.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return this.content()
      .locator('table tbody tr, #dnctable tbody tr, tr')
      .filter({ hasText: new RegExp(escaped) });
  }

  /**
   * Add phone number under Add to DNC Register for a campaign.
   * Opens Add+, picks campaign by label when possible, fills phone, Saves.
   */
  async addDncEntry(options: { campaignName: string; phoneNumber: string }) {
    const { campaignName, phoneNumber } = options;
    await expect(this.addButton()).toBeVisible({ timeout: 15_000 });
    await this.addButton().click();

    const dialog = this.content()
      .locator('.modal:visible, .ui-dialog:visible, #editdnc, [id*="dnc" i]:visible')
      .filter({ has: this.content().getByText(/Phone Number|Campaign/i) })
      .first()
      .or(this.content());

    // Campaign Name select — prefer visible select near Add/Edit dialog
    const campaignSelect = dialog
      .getByLabel(/Campaign Name/i)
      .or(dialog.locator('select').filter({ has: this.content().locator('option') }).first())
      .or(this.content().locator('select[name*="campaign" i], select[id*="campaign" i], select[name*="initiative" i]'))
      .first();

    if (await campaignSelect.isVisible({ timeout: 5_000 }).catch(() => false)) {
      const tag = await campaignSelect.evaluate((el) => el.tagName.toLowerCase());
      if (tag === 'select') {
        await campaignSelect.selectOption({ label: campaignName }).catch(async () => {
          // Partial label match when CS truncates or uppercases names
          await campaignSelect.evaluate((el: HTMLSelectElement, name: string) => {
            const wanted = name.trim().toUpperCase();
            const opt = [...el.options].find((o) =>
              (o.textContent ?? '').trim().toUpperCase().includes(wanted),
            );
            if (!opt) {
              const available = [...el.options]
                .map((o) => (o.textContent ?? '').trim())
                .filter(Boolean)
                .slice(0, 20)
                .join(' | ');
              throw new Error(
                `DNC Campaign Name "${name}" not found. Sample options: ${available || '(none)'}`,
              );
            }
            el.value = opt.value;
            opt.selected = true;
            el.dispatchEvent(new Event('input', { bubbles: true }));
            el.dispatchEvent(new Event('change', { bubbles: true }));
          }, campaignName);
        });
      }
    }

    const phoneInput = dialog
      .getByLabel(/Phone Number/i)
      .or(dialog.getByPlaceholder(/Phone/i))
      .or(this.content().locator('input[name*="phone" i], input[id*="phone" i]'))
      .first();
    await expect(phoneInput).toBeVisible({ timeout: 10_000 });
    await phoneInput.fill(phoneNumber);

    const save = dialog
      .getByRole('button', { name: /^Save$/i })
      .or(this.content().getByRole('button', { name: /^Save$/i }))
      .first();
    await expect(save).toBeVisible({ timeout: 10_000 });
    await save.click();

    // Row appears in lower pane (may need Display All / brief settle)
    await expect(this.phoneNumberRow(phoneNumber).first()).toBeVisible({ timeout: 30_000 });
  }

  /**
   * Type into Search DNC Register and optionally click Search.
   * Empty results OK when asserting absence after delete.
   */
  async searchDnc(phoneNumber: string) {
    const input = this.searchInput();
    await expect(input).toBeVisible({ timeout: 15_000 });
    await input.fill('');
    await input.fill(phoneNumber);

    const btn = this.searchButton();
    if (await btn.isVisible({ timeout: 2_000 }).catch(() => false)) {
      await btn.click();
    } else {
      await input.press('Enter');
    }
  }

  async displayAllRecords() {
    const btn = this.displayAllButton();
    await expect(btn).toBeVisible({ timeout: 15_000 });
    await btn.click();
    await expect(this.content().getByText(/DNC/i).first()).toBeVisible({ timeout: 15_000 });
  }

  /**
   * Click Export all and return the download suggested filename.
   */
  async exportAll(): Promise<string> {
    const control = this.exportAllButton();
    await expect(control).toBeVisible({ timeout: 15_000 });

    const downloadPromise = this.page.waitForEvent('download', { timeout: 60_000 });
    await control.click();
    const download = await downloadPromise;
    const filename = download.suggestedFilename();
    await download.cancel().catch(() => undefined);
    return filename;
  }

  /**
   * Delete DNC row(s) matching phoneNumber only. Accepts confirm dialogs.
   * Returns number of delete clicks attempted.
   */
  async deleteDncEntry(phoneNumber: string): Promise<number> {
    const acceptDialogs = async (dialog: { accept: () => Promise<void> }) => {
      await dialog.accept();
    };
    this.page.on('dialog', acceptDialogs);

    try {
      let deleted = 0;
      // Loop in case search returns multiple campaign rows for the same number
      for (let i = 0; i < 5; i++) {
        await this.searchDnc(phoneNumber);
        const rows = this.phoneNumberRow(phoneNumber);
        const before = await rows.count();
        if (before === 0) {
          break;
        }

        const row = rows.first();
        await expect(row).toBeVisible({ timeout: 10_000 });

        const deleteControl = row
          .locator(
            'button[data-original-title*="Delete" i], a[data-original-title*="Delete" i], button[title*="Delete" i], a[title*="Delete" i]',
          )
          .or(row.locator('button[onclick*="delete" i], a[onclick*="delete" i]'))
          .or(row.getByRole('button', { name: /Delete|Trash|Remove/i }))
          .or(row.locator('i.fa-trash, i.icon-trash, .glyphicon-trash').locator('..'))
          .first();

        if ((await deleteControl.count()) === 0) {
          const invoked = await row.evaluate((tr) => {
            const btn = tr.querySelector(
              'button[onclick*="delete"], a[onclick*="delete"], [onclick*="Delete"]',
            ) as HTMLElement | null;
            if (btn) {
              btn.click();
              return true;
            }
            return false;
          });
          if (!invoked) {
            throw new Error(
              `DNC delete control not found for phone number ending …${phoneNumber.slice(-4)}`,
            );
          }
        } else {
          await deleteControl.click({ force: true });
        }

        deleted += 1;
        await expect
          .poll(async () => this.phoneNumberRow(phoneNumber).count(), { timeout: 15_000 })
          .toBeLessThan(before);
      }

      await this.searchDnc(phoneNumber);
      await expect(this.phoneNumberRow(phoneNumber)).toHaveCount(0, { timeout: 15_000 });
      return deleted;
    } finally {
      this.page.off('dialog', acceptDialogs);
    }
  }
}
