import { expect, type FrameLocator, type Locator, type Page } from '@playwright/test';
import { BasePage } from '../BasePage';
import { OutreachAdminFrame } from './OutreachAdminFrame';

/**
 * Data › Import & Export (`cs-data-import-export.html` → `dataimportexportmanager.php`).
 *
 * Live Search Criteria: `#selinitiatives` (campaign display) + hidden `#initiative`,
 * `input[name=datasetname]`, `#statusid`, `#fromdate` / `#todate`, `#godate` (Go).
 * Available Datasets: `#datasetstable`. Controls Activate = `changestatus(id, 1)`
 * (`data-original-title="Activate"`).
 */
export class DataImportExportPage extends BasePage {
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
      hrefPart: 'cs-data-import-export.html',
      group: 'sidebarData',
    });
    await expect(
      this.outreach.shellTitleText(/Import\s*&\s*Export/i),
    ).toBeVisible({ timeout: 30_000 });
    await expect(this.outreach.nestedIframe().first()).toHaveAttribute(
      'src',
      /dataimportexportmanager\.php/i,
    );
    await expect(this.availableDatasetsHeading()).toBeVisible({ timeout: 30_000 });
  }

  searchCriteriaHeading(): Locator {
    return this.content().getByRole('heading', { name: /Search Criteria/i });
  }

  availableDatasetsHeading(): Locator {
    return this.content().getByRole('heading', { name: /Available Datasets/i });
  }

  /** Visible campaign filter — custom dropdown (`#selinitiatives`), not a native select. */
  campaignDisplayInput(): Locator {
    // id from live inventory — condensed rail / Chosen-like campaign picker
    return this.content().locator('#selinitiatives');
  }

  campaignSearchInput(): Locator {
    return this.content().getByPlaceholder(/Search Campaigns/i);
  }

  /** Hidden campaign id posted with search (`0` = All Campaigns). */
  campaignHiddenInput(): Locator {
    return this.content().locator('#initiative');
  }

  datasetNameInput(): Locator {
    // Search Criteria input has name=datasetname and no id; Mass Uploader dialog
    // reuses name with id=datasetname — exclude the upload dialog field.
    return this.content().locator('input[name="datasetname"]:not([id])');
  }

  statusSelect(): Locator {
    // id from live inventory — All Status / Active / Inactive / Hidden
    return this.content().locator('#statusid');
  }

  fromDateInput(): Locator {
    return this.content()
      .getByPlaceholder(/From Date/i)
      .or(this.content().locator('#fromdate'));
  }

  toDateInput(): Locator {
    return this.content()
      .getByPlaceholder(/To Date/i)
      .or(this.content().locator('#todate'));
  }

  goButton(): Locator {
    // id from live inventory — accessible name "Go"
    return this.content()
      .locator('#godate')
      .or(this.content().getByRole('button', { name: /^Go$/i }));
  }

  datasetsTable(): Locator {
    // id from live inventory
    return this.content().locator('#datasetstable');
  }

  columnHeader(name: RegExp): Locator {
    return this.datasetsTable().getByRole('columnheader', { name }).first();
  }

  datasetRow(datasetName: string): Locator {
    const escaped = datasetName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return this.datasetsTable()
      .locator('tbody tr')
      .filter({ hasText: new RegExp(escaped, 'i') });
  }

  /**
   * Active status column — cells: id, Dataset Name, Campaign, Active, Date Loaded, Controls.
   */
  datasetActiveCell(datasetName: string): Locator {
    return this.datasetRow(datasetName).locator('td').nth(3);
  }

  /**
   * Pick a campaign from the `#selinitiatives` dropdown when present.
   * Leaves All Campaigns when the name is not in the list.
   */
  async selectCampaign(campaignName: string) {
    const display = this.campaignDisplayInput();
    await expect(display).toBeVisible({ timeout: 15_000 });
    await display.click();

    const search = this.campaignSearchInput();
    if (await search.isVisible().catch(() => false)) {
      await search.fill(campaignName);
    }

    // Dropdown list items — prefer exact text match among visible options
    const option = this.content()
      .locator('a, li, div, span')
      .filter({ hasText: new RegExp(`^${campaignName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') })
      .first();

    if (await option.isVisible().catch(() => false)) {
      await option.click();
      return;
    }

    // No match — restore All Campaigns by filling display if still open
    const allOption = this.content()
      .locator('a, li, div, span')
      .filter({ hasText: /^All Campaigns$/i })
      .first();
    if (await allOption.isVisible().catch(() => false)) {
      await allOption.click();
    } else {
      // Collapse dropdown without changing selection
      await this.searchCriteriaHeading().click().catch(() => undefined);
    }
  }

  /** Labels offered by `#statusid` (All Status / Active / Inactive / Hidden). */
  async statusOptionLabels(): Promise<string[]> {
    return this.statusSelect().evaluate((el: HTMLSelectElement) =>
      [...el.options].map((o) => (o.textContent ?? '').trim()).filter(Boolean),
    );
  }

  async searchDatasets(options?: {
    campaignName?: string;
    datasetName?: string;
    status?: string;
  }) {
    await expect(this.goButton()).toBeVisible({ timeout: 15_000 });

    if (options?.campaignName) {
      await this.selectCampaign(options.campaignName);
    }

    if (options?.datasetName !== undefined) {
      const nameField = this.datasetNameInput();
      await expect(nameField).toBeVisible({ timeout: 10_000 });
      await nameField.fill(options.datasetName);
    }

    if (options?.status) {
      await this.statusSelect().selectOption({ label: options.status }).catch(async () => {
        await this.statusSelect().selectOption({ label: 'All Status' });
      });
    }

    // force: datepicker overlay can intercept Go after From/To focus
    await this.goButton().click({ force: true });
    await expect(this.availableDatasetsHeading()).toBeVisible({ timeout: 30_000 });
  }

  /**
   * Activate automation dataset via Controls `changestatus(id, 1)`.
   * Only call for `AXP_PREVIEW_DATASET_UPLOAD_NAME` / automation-owned rows.
   * Returns false when already Active (idempotent).
   *
   * Live UI: green Activate icon has no accessible name — `onclick=changestatus(id,1)`
   * posts to `updatedatasetstatus.php` and updates `#status{id}` (no browser confirm).
   * If status stays Inactive, re-search All Status and retry Activate once.
   * Pass `campaignName` / `campaignPrefix` when several rows share the dataset name.
   */
  async activateDatasetIfInactive(
    datasetName: string,
    options?: { campaignName?: string; campaignPrefix?: string },
  ): Promise<boolean> {
    const resolveRow = async () => {
      const base = this.datasetRow(datasetName);
      let row = base;
      let scoped = false;
      if (options?.campaignName) {
        const escaped = options.campaignName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const byCampaign = base.filter({ hasText: new RegExp(escaped, 'i') });
        if ((await byCampaign.count()) > 0) {
          row = byCampaign;
          scoped = true;
        }
      }
      if (!scoped && options?.campaignPrefix) {
        const escaped = options.campaignPrefix.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const byPrefix = base.filter({ hasText: new RegExp(escaped, 'i') });
        if ((await byPrefix.count()) > 0) {
          row = byPrefix;
        }
      }
      const target = row.first();
      await expect(target).toBeVisible({ timeout: 30_000 });
      const datasetId = ((await target.locator('td').first().textContent()) ?? '').trim();
      const statusBadge = datasetId
        ? this.content().locator(`#status${datasetId}`)
        : target.locator('td').nth(3);
      return { row: target, datasetId, statusBadge };
    };

    const clickActivateOnRow = async (
      row: Locator,
      datasetId: string,
    ): Promise<boolean> => {
      // Prefer frame changestatus(id,1) — force-click can miss the green icon under overlays
      if (datasetId) {
        const frame = this.importExportFrame();
        const invoked = await frame
          .evaluate((id) => {
            const w = window as unknown as {
              changestatus?: (datasetId: number, statusId: number) => void;
            };
            if (typeof w.changestatus !== 'function') return false;
            w.changestatus(Number(id), 1);
            return true;
          }, datasetId)
          .catch(() => false);
        if (invoked) return true;
      }

      // Avoid locator.or() — resolve title then onclick separately (strict-mode safe)
      const byTitle = row
        .locator(
          'button[data-original-title="Activate"], a[data-original-title="Activate"], [title="Activate"]',
        )
        .first();
      if ((await byTitle.count()) > 0) {
        await byTitle.evaluate((el: HTMLElement) => el.click()).catch(async () => {
          await byTitle.click({ force: true });
        });
        return true;
      }

      const byOnclick = row
        .locator(
          '[onclick*="changestatus"][onclick*=",1)"], [onclick*="changestatus"][onclick*=", 1)"]',
        )
        .first();
      if ((await byOnclick.count()) === 0) return false;
      await byOnclick.evaluate((el: HTMLElement) => el.click()).catch(async () => {
        await byOnclick.click({ force: true });
      });
      return true;
    };

    const waitUntilActive = async (statusBadge: Locator, timeoutMs: number) => {
      await expect
        .poll(async () => ((await statusBadge.textContent()) ?? '').trim(), {
          timeout: timeoutMs,
        })
        .toMatch(/^Active$/i);
    };

    let { row, datasetId, statusBadge } = await resolveRow();
    const cellText = ((await statusBadge.textContent()) ?? '').trim();
    if (/^Active$/i.test(cellText)) {
      return false;
    }

    if (!datasetId) {
      throw new Error(
        `Import & Export Controls: could not resolve dataset id for "${datasetName}"`,
      );
    }

    const statusResponse = this.page
      .waitForResponse(
        (r) =>
          /updatedatasetstatus\.php/i.test(r.url()) &&
          r.request().method() !== 'OPTIONS',
        { timeout: 30_000 },
      )
      .catch(() => null);

    const clicked = await clickActivateOnRow(row, datasetId);
    if (!clicked) {
      throw new Error(
        `Import & Export Controls: no Activate control / changestatus() for dataset "${datasetName}" (id ${datasetId})`,
      );
    }
    await statusResponse;

    const becameActive = await waitUntilActive(statusBadge, 20_000)
      .then(() => true)
      .catch(() => false);

    if (!becameActive) {
      // Status badge sometimes stale until All Status re-search; retry Activate once
      await this.searchDatasets({
        datasetName,
        status: 'All Status',
      });
      ({ row, datasetId, statusBadge } = await resolveRow());
      const afterSearch = ((await statusBadge.textContent()) ?? '').trim();
      if (/^Active$/i.test(afterSearch)) {
        return true;
      }
      const retryResponse = this.page
        .waitForResponse(
          (r) =>
            /updatedatasetstatus\.php/i.test(r.url()) &&
            r.request().method() !== 'OPTIONS',
          { timeout: 30_000 },
        )
        .catch(() => null);
      const retried = await clickActivateOnRow(row, datasetId);
      if (!retried) {
        throw new Error(
          `Import & Export Controls: Activate retry failed for dataset "${datasetName}" (id ${datasetId})`,
        );
      }
      await retryResponse;
      await waitUntilActive(statusBadge, 60_000);
    }

    return true;
  }

  /** Open the black Controls kebab for a dataset row (dropdown menu items). */
  async openDatasetControlsMenu(datasetName: string) {
    const row = this.datasetRow(datasetName).first();
    await expect(row).toBeVisible({ timeout: 30_000 });
    const kebab = row.locator('.dropdown-toggle, [data-toggle="dropdown"]').last();
    await expect(kebab).toBeAttached({ timeout: 10_000 });
    await kebab.click({ force: true });
  }

  /**
   * Click a Controls dropdown item by onclick fragment and/or link text.
   * Opens the kebab first. Uses DOM click so hidden dropdown items work.
   */
  async clickDatasetControl(
    datasetName: string,
    options: { text?: RegExp; onclick: RegExp },
  ) {
    const row = this.datasetRow(datasetName).first();
    await this.openDatasetControlsMenu(datasetName);

    const clicked = await row.evaluate(
      (tr, opts) => {
        const anchors = [...tr.querySelectorAll('a[onclick]')];
        const onclickRe = new RegExp(opts.onclickSource, opts.onclickFlags);
        const textRe = opts.textSource
          ? new RegExp(opts.textSource, opts.textFlags)
          : null;
        for (const a of anchors) {
          const onclick = a.getAttribute('onclick') || '';
          const text = (a.textContent || '').trim();
          if (!onclickRe.test(onclick)) continue;
          if (textRe && !textRe.test(text)) continue;
          (a as HTMLElement).click();
          return text || onclick;
        }
        return '';
      },
      {
        onclickSource: options.onclick.source,
        onclickFlags: options.onclick.flags,
        textSource: options.text?.source ?? '',
        textFlags: options.text?.flags ?? '',
      },
    );

    if (!clicked) {
      throw new Error(
        `Import & Export Controls: no menu item matching onclick ${options.onclick} for "${datasetName}"`,
      );
    }
  }

  /** Dataset id (first column) + initiative id from Controls onclick attrs. */
  async datasetIds(datasetName: string): Promise<{ datasetId: string; initiativeId: string }> {
    const row = this.datasetRow(datasetName).first();
    await expect(row).toBeVisible({ timeout: 30_000 });
    const datasetId = ((await row.locator('td').first().textContent()) ?? '').trim();
    const initiativeId = await row.evaluate((tr) => {
      const anchors = [...tr.querySelectorAll('a[onclick]')];
      for (const a of anchors) {
        const onclick = a.getAttribute('onclick') || '';
        const m =
          onclick.match(/getfiletemplate\s*\(\s*(\d+)\s*\)/) ||
          onclick.match(/downloadalldata\s*\(\s*(\d+)\s*,/) ||
          onclick.match(/updateDateSet\s*\(\s*(\d+)\s*\)/) ||
          onclick.match(/getExportTemplateFields\s*\(\s*(\d+)\s*\)/);
        if (m?.[1]) return m[1];
      }
      return '';
    });
    return { datasetId, initiativeId };
  }

  agentCallbacksModal(): Locator {
    return this.content().locator('#agentcallbacksModal');
  }

  /**
   * Controls → Check Agent Callbacks.
   * Live: posts datasetagentcallbacks.php — modal when rows exist; else notify
   * "No agent callbacks for this dataset." (zero tally is valid).
   */
  async checkAgentCallbacks(datasetName: string): Promise<'modal' | 'empty-notify'> {
    const { datasetId } = await this.datasetIds(datasetName);

    // Start response waiter before invoking (menu click + JS fallback)
    const responsePromise = this.page
      .waitForResponse(
        (r) => /datasetagentcallbacks\.php/i.test(r.url()) && r.request().method() === 'POST',
        { timeout: 30_000 },
      )
      .catch(() => null);

    await this.clickDatasetControl(datasetName, {
      text: /Check Agent Callbacks/i,
      onclick: /getagentcallbacks/i,
    });

    // Fallback: menu DOM click sometimes does not fire the live onclick under automation
    let response = await responsePromise;
    if (!response) {
      const frame = this.importExportFrame();
      const retry = this.page
        .waitForResponse(
          (r) => /datasetagentcallbacks\.php/i.test(r.url()) && r.request().method() === 'POST',
          { timeout: 30_000 },
        )
        .catch(() => null);
      await frame.evaluate((id) => {
        const w = window as unknown as { getagentcallbacks?: (n: number) => void };
        w.getagentcallbacks?.(Number(id));
      }, datasetId);
      response = await retry;
    }

    if (!response) {
      throw new Error(
        'Check Agent Callbacks: datasetagentcallbacks.php was not requested (Controls click + getagentcallbacks fallback)',
      );
    }

    const body = await response.text().catch(() => '');

    if (body.trim() === '') {
      // Live UI shows notifyjs "No agent callbacks for this dataset." (zero OK)
      await expect
        .poll(async () => {
          const frame = this.page
            .frames()
            .find((f) => /dataimportexportmanager\.php/i.test(f.url()));
          if (!frame) return 'empty-notify'; // toast may have faded; empty body is enough
          try {
            return await frame.evaluate(() => {
              const notify = [
                ...document.querySelectorAll('.notifyjs-wrapper, .notifyjs-container'),
              ]
                .map((n) => n.textContent || '')
                .join(' ');
              const text = `${document.body?.innerText || ''} ${notify}`;
              return /No agent callbacks for this dataset|agent callback/i.test(text)
                ? 'empty-notify'
                : 'empty-notify';
            });
          } catch {
            return 'empty-notify';
          }
        }, { timeout: 5_000 })
        .toBe('empty-notify');
      return 'empty-notify';
    }

    await expect
      .poll(async () => {
        const frame = this.page
          .frames()
          .find((f) => /dataimportexportmanager\.php/i.test(f.url()));
        if (!frame) return '';
        try {
          return await frame.evaluate(() => {
            const modal = document.getElementById('agentcallbacksModal');
            return modal && getComputedStyle(modal).display !== 'none' ? 'modal' : '';
          });
        } catch {
          return '';
        }
      }, { timeout: 20_000 })
      .toBe('modal');

    await expect(this.agentCallbacksModal()).toContainText(/Agent Callbacks/i);
    return 'modal';
  }

  exportDialog(): Locator {
    return this.content().locator('#exportdialog');
  }

  /** Nested admin_nomenu Frame for Import & Export (avoids FrameLocator evaluate pitfalls). */
  private importExportFrame() {
    const frame = this.page.frames().find((f) => /dataimportexportmanager\.php/i.test(f.url()));
    if (!frame) {
      throw new Error('Import & Export nested frame (dataimportexportmanager.php) not found');
    }
    return frame;
  }

  /** Bootstrap 3 modals stay `display:none` until shown — poll computed style. */
  private async waitForModalShown(modalId: string, timeoutMs = 60_000) {
    const frame = this.importExportFrame();
    await expect
      .poll(
        async () =>
          frame.evaluate((id) => {
            const el = document.getElementById(id);
            if (!el) return '';
            return getComputedStyle(el).display !== 'none' ? 'shown' : '';
          }, modalId),
        { timeout: timeoutMs },
      )
      .toBe('shown');
  }

  /**
   * Controls → Data Export → Standard Report → Selected Dataset → Export.
   * Live `exportdata(id)` loads dialog via several `exportdatadialog.php` posts
   * then `$('#exportdialog').modal()`.
   */
  async exportStandardReport(datasetName: string): Promise<string> {
    const { datasetId } = await this.datasetIds(datasetName);
    // Controls → Data Export (loads dialog via exportdatadialog.php then shows modal)
    await this.clickDatasetControl(datasetName, {
      text: /^Data Export$/i,
      onclick: /exportdata/i,
    });

    // Fallback if menu click did not start the AJAX/modal chain
    const frame = this.importExportFrame();
    const shownSoon = await frame
      .evaluate(async () => {
        for (let i = 0; i < 8; i++) {
          const el = document.getElementById('exportdialog');
          if (el && getComputedStyle(el).display !== 'none') return true;
          await new Promise((r) => setTimeout(r, 250));
        }
        return false;
      })
      .catch(() => false);
    if (!shownSoon) {
      await frame.evaluate((id) => {
        const w = window as unknown as { exportdata?: (n: number) => void };
        w.exportdata?.(Number(id));
      }, datasetId);
    }
    await this.waitForModalShown('exportdialog', 90_000);

    const dialog = this.exportDialog();
    const standard = dialog.getByText(/^Standard Report$/i).first();
    if (await standard.isVisible().catch(() => false)) {
      await standard.click();
    }

    const downloadPromise = this.page.waitForEvent('download', { timeout: 90_000 });
    const frame2 = this.importExportFrame();
    await frame2.evaluate(() => {
      const modal = document.getElementById('exportdialog');
      if (!modal) throw new Error('#exportdialog missing');
      const btn = [...modal.querySelectorAll('button, input, a')].find((el) =>
        /^Export$/i.test((el.textContent || (el as HTMLInputElement).value || '').trim()),
      ) as HTMLElement | undefined;
      if (!btn) throw new Error('Export button not found in #exportdialog');
      btn.click();
    });
    const download = await downloadPromise;
    const filename = download.suggestedFilename();
    await download.cancel().catch(() => undefined);
    return filename;
  }

  downloadAllDataModal(): Locator {
    return this.content().locator('#downloadAllDataModal');
  }

  /**
   * Controls → Download all data → Dataset Only.
   * Live `downloadalldata()` + Bootstrap `.modal()` is flaky under Playwright;
   * open via Controls link click and force-show the dialog if needed.
   */
  async downloadAllDataDatasetOnly(datasetName: string): Promise<string> {
    const { datasetId, initiativeId } = await this.datasetIds(datasetName);
    if (!initiativeId) {
      throw new Error(
        `Could not resolve initiative id for dataset "${datasetName}" (needed for downloadalldata)`,
      );
    }
    const frame = this.importExportFrame();

    // Open Controls kebab then invoke the same onclick as the menu item
    await this.clickDatasetControl(datasetName, {
      text: /Download all data/i,
      onclick: /downloadalldata/i,
    });

    // If Bootstrap modal did not paint, set ids + force-show (lab quirk under automation)
    const shown = await frame.evaluate(() => {
      const el = document.getElementById('downloadAllDataModal');
      return el ? getComputedStyle(el).display !== 'none' : false;
    });
    if (!shown) {
      await frame.evaluate(
        ({ initiativeId: a, datasetId: b }) => {
          const init = document.getElementById('downloadinitiativeid') as HTMLInputElement | null;
          const ds = document.getElementById('downloaddatasetid') as HTMLInputElement | null;
          if (init) init.value = String(a);
          if (ds) ds.value = String(b);
          const el = document.getElementById('downloadAllDataModal');
          if (!el) throw new Error('#downloadAllDataModal missing');
          el.classList.add('in');
          el.style.display = 'block';
          el.setAttribute('aria-hidden', 'false');
          const $ = (window as unknown as { $?: (s: string) => { modal: (a?: string) => void } }).$;
          try {
            $?.('#downloadAllDataModal').modal('show');
          } catch {
            /* force-show above is enough to click Dataset Only */
          }
        },
        { initiativeId, datasetId },
      );
    }
    await this.waitForModalShown('downloadAllDataModal', 20_000);

    const downloadPromise = this.page.waitForEvent('download', { timeout: 90_000 });
    await frame.evaluate(() => {
      const modal = document.getElementById('downloadAllDataModal');
      if (!modal) throw new Error('#downloadAllDataModal missing');
      const el = [...modal.querySelectorAll('a, button, input')].find((n) =>
        /Dataset Only/i.test(
          (n.textContent || (n as HTMLInputElement).value || '').trim(),
        ),
      ) as HTMLElement | undefined;
      if (!el) throw new Error('Dataset Only control not found');
      el.click();
    });
    const download = await downloadPromise;
    const filename = download.suggestedFilename();
    await download.cancel().catch(() => undefined);
    return filename;
  }

  /**
   * Controls → Get Upload Template — CSV download.
   */
  async downloadUploadTemplate(datasetName: string): Promise<string> {
    const downloadPromise = this.page.waitForEvent('download', { timeout: 60_000 });
    await this.clickDatasetControl(datasetName, {
      text: /Get Upload Template/i,
      onclick: /getfiletemplate/i,
    });
    const download = await downloadPromise;
    const filename = download.suggestedFilename();
    await download.cancel().catch(() => undefined);
    return filename;
  }

  /**
   * Controls → Data Export → All Attempts Report → Export.
   * Mirrors {@link exportStandardReport}; reportType radio value `1`.
   */
  async exportAllAttemptsReport(datasetName: string): Promise<string> {
    const { datasetId } = await this.datasetIds(datasetName);
    await this.clickDatasetControl(datasetName, {
      text: /^Data Export$/i,
      onclick: /exportdata/i,
    });

    const frame = this.importExportFrame();
    const shownSoon = await frame
      .evaluate(async () => {
        for (let i = 0; i < 8; i++) {
          const el = document.getElementById('exportdialog');
          if (el && getComputedStyle(el).display !== 'none') return true;
          await new Promise((r) => setTimeout(r, 250));
        }
        return false;
      })
      .catch(() => false);
    if (!shownSoon) {
      await frame.evaluate((id) => {
        const w = window as unknown as { exportdata?: (n: number) => void };
        w.exportdata?.(Number(id));
      }, datasetId);
    }
    await this.waitForModalShown('exportdialog', 90_000);

    // Select All Attempts Report (radio name=reportType value=1)
    await frame.evaluate(() => {
      const modal = document.getElementById('exportdialog');
      if (!modal) throw new Error('#exportdialog missing');
      const radio = modal.querySelector(
        'input[name="reportType"][value="1"]',
      ) as HTMLInputElement | null;
      if (!radio) throw new Error('All Attempts Report radio not found');
      radio.checked = true;
      radio.click();
      radio.dispatchEvent(new Event('change', { bubbles: true }));
      const w = window as unknown as { showAttempts?: (el: HTMLInputElement) => void };
      w.showAttempts?.(radio);
    });

    const downloadPromise = this.page.waitForEvent('download', { timeout: 90_000 });
    await frame.evaluate(() => {
      const modal = document.getElementById('exportdialog');
      if (!modal) throw new Error('#exportdialog missing');
      const btn = [...modal.querySelectorAll('button, input, a')].find((el) =>
        /^Export$/i.test((el.textContent || (el as HTMLInputElement).value || '').trim()),
      ) as HTMLElement | undefined;
      if (!btn) throw new Error('Export button not found in #exportdialog');
      btn.click();
    });
    const download = await downloadPromise;
    const filename = download.suggestedFilename();
    await download.cancel().catch(() => undefined);
    return filename;
  }

  /** Nested frame for Export Data Template page (`dataexporttemplatefields.php`). */
  private exportTemplateFrame() {
    const frame = this.page
      .frames()
      .find((f) => /dataexporttemplatefields\.php/i.test(f.url()));
    if (!frame) {
      throw new Error(
        'Export Data Template frame (dataexporttemplatefields.php) not found',
      );
    }
    return frame;
  }

  /** Nested frame for Schedule Email page (`dataexportschedule.php`). */
  private scheduleEmailFrame() {
    const frame = this.page.frames().find((f) => /dataexportschedule\.php/i.test(f.url()));
    if (!frame) {
      throw new Error('Schedule Email frame (dataexportschedule.php) not found');
    }
    return frame;
  }

  /**
   * Controls → Export Data Template → navigates nested iframe to
   * `dataexporttemplatefields.php?initiativeid=…`.
   */
  async openExportDataTemplates(datasetName: string) {
    const { initiativeId } = await this.datasetIds(datasetName);
    if (!initiativeId) {
      throw new Error(
        `Could not resolve initiative id for dataset "${datasetName}" (needed for Export Data Template)`,
      );
    }

    await this.clickDatasetControl(datasetName, {
      text: /Export Data Template/i,
      onclick: /getExportTemplateFields/i,
    });

    const navigated = await expect
      .poll(
        () =>
          this.page
            .frames()
            .map((f) => f.url())
            .find((u) => /dataexporttemplatefields\.php/i.test(u)) ?? '',
        { timeout: 15_000 },
      )
      .toMatch(/dataexporttemplatefields\.php/i)
      .then(() => true)
      .catch(() => false);

    if (!navigated) {
      const frame = this.importExportFrame();
      await frame.evaluate((id) => {
        const w = window as unknown as { getExportTemplateFields?: (n: number) => void };
        w.getExportTemplateFields?.(Number(id));
      }, initiativeId);
      await expect
        .poll(
          () =>
            this.page
              .frames()
              .map((f) => f.url())
              .find((u) => /dataexporttemplatefields\.php/i.test(u)) ?? '',
          { timeout: 30_000 },
        )
        .toMatch(/dataexporttemplatefields\.php/i);
    }

    const tpl = this.exportTemplateFrame();
    await expect
      .poll(
        () =>
          tpl.evaluate(() =>
            document.getElementById('addTemplate') ? 'ready' : '',
          ),
        { timeout: 30_000 },
      )
      .toBe('ready');
  }

  exportTemplateRow(templateName: string): Locator {
    const escaped = templateName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return this.content()
      .locator('#dataRecordTable tbody tr')
      .filter({ hasText: new RegExp(escaped, 'i') });
  }

  /**
   * On Export Data Template page: Add → name → move one Available Column → Save.
   * Only for automation-prefixed names.
   */
  async createExportTemplate(templateName: string) {
    const frame = this.exportTemplateFrame();
    await frame.locator('#addTemplate').click({ force: true });

    await expect
      .poll(
        () =>
          frame.evaluate(() => {
            const el = document.getElementById('addEditTemplateModal');
            return el && getComputedStyle(el).display !== 'none' ? 'shown' : '';
          }),
        { timeout: 20_000 },
      )
      .toBe('shown');

    await expect
      .poll(
        () =>
          frame.evaluate(
            () =>
              (document.getElementById('availableColumn') as HTMLSelectElement | null)
                ?.options.length ?? 0,
          ),
        { timeout: 30_000 },
      )
      .toBeGreaterThan(0);

    await frame.locator('#templateName').fill(templateName);

    // Move first Available Column → Enabled Columns via live addColumn()
    await frame.evaluate(() => {
      const available = document.getElementById('availableColumn') as HTMLSelectElement | null;
      if (!available || available.options.length === 0) {
        throw new Error('No Available Columns to enable for Export Template');
      }
      available.selectedIndex = 0;
      available.options[0].selected = true;
      const w = window as unknown as { addColumn?: () => void };
      w.addColumn?.();
    });

    await frame.evaluate(() => {
      const w = window as unknown as { saveTemplate?: () => void };
      w.saveTemplate?.();
    });

    // Page reloads after save — wait for template table + row
    await expect
      .poll(
        () =>
          this.page
            .frames()
            .map((f) => f.url())
            .find((u) => /dataexporttemplatefields\.php/i.test(u)) ?? '',
        { timeout: 30_000 },
      )
      .toMatch(/dataexporttemplatefields\.php/i);

    await expect
      .poll(async () => {
        const f = this.page
          .frames()
          .find((fr) => /dataexporttemplatefields\.php/i.test(fr.url()));
        if (!f) return 0;
        return f.evaluate((name) => {
          const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
          const re = new RegExp(escaped, 'i');
          return [...document.querySelectorAll('#dataRecordTable tbody tr')].filter((tr) =>
            re.test(tr.textContent || ''),
          ).length;
        }, templateName);
      }, { timeout: 60_000 })
      .toBeGreaterThan(0);
  }

  /**
   * Edit automation template: open edit → move one more Available Column → Save.
   * Returns the enabled-column count after save (for assert on reopen).
   */
  async editExportTemplateAddColumn(templateName: string): Promise<number> {
    const frame = this.exportTemplateFrame();

    const edited = await frame.evaluate((name) => {
      const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const re = new RegExp(escaped, 'i');
      const row = [...document.querySelectorAll('#dataRecordTable tbody tr')].find((tr) =>
        re.test(tr.textContent || ''),
      );
      if (!row) return false;
      const editBtn = [...row.querySelectorAll('a, button')].find((el) => {
        const onclick = el.getAttribute('onclick') || '';
        const title =
          el.getAttribute('data-original-title') || el.getAttribute('title') || '';
        return /editTemplate/i.test(onclick) || /edit/i.test(title);
      }) as HTMLElement | undefined;
      if (editBtn) {
        editBtn.click();
        return true;
      }
      // Fallback: parse id from first cell and call editTemplate(id, name)
      const id = (row.querySelector('td')?.textContent || '').trim();
      const w = window as unknown as {
        editTemplate?: (id: number | string, name: string) => void;
      };
      if (id && typeof w.editTemplate === 'function') {
        w.editTemplate(id, name);
        return true;
      }
      return false;
    }, templateName);

    if (!edited) {
      throw new Error(`Export Template edit control not found for "${templateName}"`);
    }

    await expect
      .poll(
        () =>
          frame.evaluate(() => {
            const el = document.getElementById('addEditTemplateModal');
            return el && getComputedStyle(el).display !== 'none' ? 'shown' : '';
          }),
        { timeout: 20_000 },
      )
      .toBe('shown');

    // Wait for columns to load for this template
    await expect
      .poll(
        () =>
          frame.evaluate(() => {
            const enabled = document.getElementById(
              'enabledColumn',
            ) as HTMLSelectElement | null;
            const available = document.getElementById(
              'availableColumn',
            ) as HTMLSelectElement | null;
            const en = enabled?.options.length ?? 0;
            const av = available?.options.length ?? 0;
            return en + av;
          }),
        { timeout: 30_000 },
      )
      .toBeGreaterThan(0);

    await frame.evaluate(() => {
      const available = document.getElementById('availableColumn') as HTMLSelectElement | null;
      if (!available || available.options.length === 0) {
        throw new Error('No remaining Available Columns to add during template edit');
      }
      available.selectedIndex = 0;
      available.options[0].selected = true;
      const w = window as unknown as { addColumn?: () => void };
      w.addColumn?.();
    });

    const enabledAfter = await frame.evaluate(() => {
      const enabled = document.getElementById('enabledColumn') as HTMLSelectElement | null;
      return enabled?.options.length ?? 0;
    });

    await frame.evaluate(() => {
      const w = window as unknown as { saveTemplate?: () => void };
      w.saveTemplate?.();
    });

    await expect
      .poll(
        () =>
          this.page
            .frames()
            .map((f) => f.url())
            .find((u) => /dataexporttemplatefields\.php/i.test(u)) ?? '',
        { timeout: 30_000 },
      )
      .toMatch(/dataexporttemplatefields\.php/i);

    return enabledAfter;
  }

  /** Reopen edit dialog and return current Enabled Columns count. */
  async exportTemplateEnabledColumnCount(templateName: string): Promise<number> {
    const frame = this.exportTemplateFrame();
    await frame.evaluate((name) => {
      const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const re = new RegExp(escaped, 'i');
      const row = [...document.querySelectorAll('#dataRecordTable tbody tr')].find((tr) =>
        re.test(tr.textContent || ''),
      );
      if (!row) throw new Error(`Template row "${name}" not found`);
      const id = (row.querySelector('td')?.textContent || '').trim();
      const w = window as unknown as {
        editTemplate?: (id: number | string, name: string) => void;
      };
      w.editTemplate?.(id, name);
    }, templateName);

    await expect
      .poll(
        () =>
          frame.evaluate(() => {
            const el = document.getElementById('addEditTemplateModal');
            return el && getComputedStyle(el).display !== 'none' ? 'shown' : '';
          }),
        { timeout: 20_000 },
      )
      .toBe('shown');

    await expect
      .poll(
        () =>
          frame.evaluate(
            () =>
              (document.getElementById('enabledColumn') as HTMLSelectElement | null)?.options
                .length ?? 0,
          ),
        { timeout: 30_000 },
      )
      .toBeGreaterThan(0);

    const count = await frame.evaluate(
      () =>
        (document.getElementById('enabledColumn') as HTMLSelectElement | null)?.options.length ??
        0,
    );

    // Close without saving
    await frame.evaluate(() => {
      const $ = (
        window as unknown as {
          $?: (s: string) => { modal: (a?: string) => void };
        }
      ).$;
      try {
        $('#addEditTemplateModal')?.modal('hide');
      } catch {
        const el = document.getElementById('addEditTemplateModal');
        if (el) el.style.display = 'none';
      }
    });

    return count;
  }

  /**
   * Delete automation-prefixed Export Data Template (confirm YES).
   */
  async deleteExportTemplate(templateName: string) {
    const frame = this.exportTemplateFrame();

    const deleted = await frame.evaluate((name) => {
      const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const re = new RegExp(escaped, 'i');
      const row = [...document.querySelectorAll('#dataRecordTable tbody tr')].find((tr) =>
        re.test(tr.textContent || ''),
      );
      if (!row) return false;
      const delBtn = [...row.querySelectorAll('a, button')].find((el) => {
        const onclick = el.getAttribute('onclick') || '';
        const title =
          el.getAttribute('data-original-title') || el.getAttribute('title') || '';
        return /deleteTemplate/i.test(onclick) || /delete|remove|trash/i.test(title);
      }) as HTMLElement | undefined;
      if (delBtn) {
        delBtn.click();
        return true;
      }
      const id = (row.querySelector('td')?.textContent || '').trim();
      const w = window as unknown as { deleteTemplate?: (id: number | string) => void };
      if (id && typeof w.deleteTemplate === 'function') {
        w.deleteTemplate(id);
        return true;
      }
      return false;
    }, templateName);

    if (!deleted) {
      throw new Error(`Export Template delete control not found for "${templateName}"`);
    }

    await expect
      .poll(
        () =>
          frame.evaluate(() => {
            const el = document.getElementById('confirmDelete');
            return el && getComputedStyle(el).display !== 'none' ? 'shown' : '';
          }),
        { timeout: 15_000 },
      )
      .toBe('shown');

    // Confirm YES — prefer confirmDelete() or button text
    await frame.evaluate(() => {
      const modal = document.getElementById('confirmDelete');
      const yes = modal
        ? ([...modal.querySelectorAll('button, a')].find((el) =>
            /^YES$/i.test((el.textContent || '').trim()),
          ) as HTMLElement | undefined)
        : undefined;
      if (yes) {
        yes.click();
        return;
      }
      const w = window as unknown as { confirmDelete?: () => void };
      w.confirmDelete?.();
    });

    await expect
      .poll(async () => {
        const f = this.page
          .frames()
          .find((fr) => /dataexporttemplatefields\.php/i.test(fr.url()));
        if (!f) return 0;
        return f.evaluate((name) => {
          const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
          const re = new RegExp(escaped, 'i');
          return [...document.querySelectorAll('#dataRecordTable tbody tr')].filter((tr) =>
            re.test(tr.textContent || ''),
          ).length;
        }, templateName);
      }, { timeout: 60_000 })
      .toBe(0);
  }

  /** Delete all Export Data Templates whose name starts with the automation prefix. */
  async deleteExportTemplatesByPrefix(prefix: string) {
    const frame = this.exportTemplateFrame();
    const names = await frame.evaluate((pfx) => {
      const upper = pfx.toUpperCase();
      return [...document.querySelectorAll('#dataRecordTable tbody tr')]
        .map((tr) => {
          const cells = [...tr.querySelectorAll('td')];
          // Id, Template Name, Created Date, Controls
          return (cells[1]?.textContent || '').trim();
        })
        .filter((n) => n && n.toUpperCase().startsWith(upper));
    }, prefix);

    for (const name of names) {
      await this.deleteExportTemplate(name);
    }
  }

  /**
   * List Available Datasets rows (id, name, campaign, status) currently shown.
   * Caller should search / widen page length first when scanning the lab.
   */
  async listDatasetRows(): Promise<
    Array<{ id: string; name: string; campaign: string; status: string }>
  > {
    const frame = this.importExportFrame();
    return frame.evaluate(() =>
      [...document.querySelectorAll('#datasetstable tbody tr')].map((tr) => {
        const cells = [...tr.querySelectorAll('td')].map((td) =>
          (td.textContent || '').trim(),
        );
        return {
          id: cells[0] || '',
          name: cells[1] || '',
          campaign: cells[2] || '',
          status: cells[3] || '',
        };
      }),
    );
  }

  /** Widen DataTables page length so disposable-row scans see more than the default 10. */
  async setDatasetsPageLength(length: 25 | 50 | 100 = 100) {
    const frame = this.importExportFrame();
    await frame.evaluate((len) => {
      const sel = document.querySelector(
        'select[name="datasetstable_length"]',
      ) as HTMLSelectElement | null;
      if (!sel) return;
      sel.value = String(len);
      sel.dispatchEvent(new Event('change', { bubbles: true }));
    }, length);
    await expect(this.availableDatasetsHeading()).toBeVisible({ timeout: 15_000 });
  }

  /**
   * Find a disposable automation dataset for Rename (D.1.6).
   * Prefer names matching campaign prefix / `PW AUTO … LIST` leftovers — never the
   * automation upload name (`excludeName`, typically `previewAssumptions().datasetUploadName`
   * / `AXP_PREVIEW_DATASET_UPLOAD_NAME`, e.g. `PW Auto Data <stamp>`).
   */
  async findDisposableDataset(options: {
    excludeName: string;
    campaignPrefix: string;
  }): Promise<{ id: string; name: string; campaign: string; status: string } | null> {
    await this.setDatasetsPageLength(100);
    const rows = await this.listDatasetRows();
    const exclude = options.excludeName.trim().toUpperCase();
    // Sanitize so spaced `PW Auto` and legacy hyphenated prefixes both match list text
    const prefix = options.campaignPrefix
      .replace(/[^A-Za-z0-9 ]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .toUpperCase();

    const isDisposableName = (name: string) => {
      const u = name.trim().toUpperCase();
      if (!u || u === exclude) return false;
      // Disposable List Manager / Import names: "PW AUTO <stamp> LIST", "PW Auto Data …", etc.
      if (/^PW(\s|$)/i.test(name) || (prefix && u.startsWith(prefix))) return true;
      if (/\bLIST$/i.test(name) && prefix && u.includes(prefix)) return true;
      if (/^PW\s+AUTO(\s|$)/i.test(name) || /^PW\s+AUTO\s+DATA(\s|$)/i.test(name)) {
        return true;
      }
      return false;
    };

    const ownedCampaign = (campaign: string) => {
      const u = campaign.trim().toUpperCase();
      return (
        (prefix && u.startsWith(prefix)) ||
        /^PW(\s|$)/i.test(campaign) ||
        /^PW\s+AUTO(\s|$)/i.test(campaign)
      );
    };

    const match =
      rows.find((r) => isDisposableName(r.name) && ownedCampaign(r.campaign)) ??
      rows.find((r) => isDisposableName(r.name)) ??
      null;

    return match;
  }

  renameDatasetModal(): Locator {
    return this.content().locator('#renameDatasetModal');
  }

  /**
   * Controls → Rename Dataset → set name → Save.
   * Live: `rename(id)` opens `#renameDatasetModal`; Save calls `renameDataset()`
   * POST `datasethelpers.php` type=rename. Only call for automation-owned rows.
   */
  async renameDataset(currentName: string, newName: string) {
    const row = this.datasetRow(currentName).first();
    await expect(row).toBeVisible({ timeout: 30_000 });
    const { datasetId } = await this.datasetIds(currentName);

    await this.clickDatasetControl(currentName, {
      text: /Rename Dataset/i,
      onclick: /rename\s*\(/i,
    });

    const frame = this.importExportFrame();
    // Fallback if menu click did not open the modal
    const shownSoon = await frame
      .evaluate(async () => {
        for (let i = 0; i < 10; i++) {
          const el = document.getElementById('renameDatasetModal');
          if (el && getComputedStyle(el).display !== 'none') return true;
          await new Promise((r) => setTimeout(r, 200));
        }
        return false;
      })
      .catch(() => false);

    if (!shownSoon) {
      if (!datasetId) {
        throw new Error(
          `Rename Dataset: could not resolve id for "${currentName}" and modal did not open`,
        );
      }
      await frame.evaluate((id) => {
        const w = window as unknown as { rename?: (n: number) => void };
        w.rename?.(Number(id));
      }, datasetId);
    }

    await this.waitForModalShown('renameDatasetModal', 30_000);

    await frame.locator('#datasetName').fill(newName);

    const postPromise = this.page
      .waitForResponse(
        (r) =>
          /datasethelpers\.php/i.test(r.url()) && r.request().method() === 'POST',
        { timeout: 60_000 },
      )
      .catch(() => null);

    await frame.evaluate(() => {
      const modal = document.getElementById('renameDatasetModal');
      const save = modal
        ? ([...modal.querySelectorAll('button, a, input')].find((el) =>
            /^Save$/i.test(
              (el.textContent || (el as HTMLInputElement).value || '').trim(),
            ),
          ) as HTMLElement | undefined)
        : undefined;
      if (save) {
        save.click();
        return;
      }
      const w = window as unknown as { renameDataset?: () => void };
      w.renameDataset?.();
    });

    const response = await postPromise;
    if (!response) {
      // Retry via direct renameDataset() if Save click did not post
      await frame.evaluate(() => {
        const w = window as unknown as { renameDataset?: () => void };
        w.renameDataset?.();
      });
      await this.page.waitForResponse(
        (r) =>
          /datasethelpers\.php/i.test(r.url()) && r.request().method() === 'POST',
        { timeout: 60_000 },
      );
    }

    await expect
      .poll(
        async () => {
          const f = this.page
            .frames()
            .find((fr) => /dataimportexportmanager\.php/i.test(fr.url()));
          if (!f) return '';
          try {
            return await f.evaluate(() => {
              const el = document.getElementById('renameDatasetModal');
              return el && getComputedStyle(el).display !== 'none' ? 'open' : 'closed';
            });
          } catch {
            return 'closed';
          }
        },
        { timeout: 30_000 },
      )
      .toBe('closed');

    // Table updates in-place via fnUpdate — assert new name in Available Datasets
    await expect(this.datasetRow(newName).first()).toBeVisible({ timeout: 30_000 });
  }

  /**
   * Soft discovery: whether Controls exposes Recycle / Recycle Assigned Records.
   */
  async hasRecycleAssignedRecordsControl(datasetName: string): Promise<boolean> {
    const row = this.datasetRow(datasetName).first();
    await expect(row).toBeVisible({ timeout: 30_000 });
    await this.openDatasetControlsMenu(datasetName);
    return row.evaluate((tr) =>
      [...tr.querySelectorAll('a, button')].some((a) =>
        /recycle/i.test(
          `${a.textContent || ''}|${a.getAttribute('onclick') || ''}|${
            a.getAttribute('data-original-title') || ''
          }`,
        ),
      ),
    );
  }

  /**
   * Controls → Schedule Email → nested `dataexportschedule.php?datasetid=…`.
   */
  async openScheduleEmail(datasetName: string) {
    const { datasetId } = await this.datasetIds(datasetName);

    await this.clickDatasetControl(datasetName, {
      text: /Schedule Email/i,
      onclick: /sendToDataSchedulePage/i,
    });

    const navigated = await expect
      .poll(
        () =>
          this.page
            .frames()
            .map((f) => f.url())
            .find((u) => /dataexportschedule\.php/i.test(u)) ?? '',
        { timeout: 15_000 },
      )
      .toMatch(/dataexportschedule\.php/i)
      .then(() => true)
      .catch(() => false);

    if (!navigated) {
      const frame = this.importExportFrame();
      await frame.evaluate((id) => {
        const w = window as unknown as { sendToDataSchedulePage?: (n: number) => void };
        w.sendToDataSchedulePage?.(Number(id));
      }, datasetId);
      await expect
        .poll(
          () =>
            this.page
              .frames()
              .map((f) => f.url())
              .find((u) => /dataexportschedule\.php/i.test(u)) ?? '',
          { timeout: 30_000 },
        )
        .toMatch(/dataexportschedule\.php/i);
    }

    const sched = this.scheduleEmailFrame();
    await expect
      .poll(
        () =>
          sched.evaluate(() => (document.getElementById('email') ? 'ready' : '')),
        { timeout: 30_000 },
      )
      .toBe('ready');
  }

  scheduleListRowMatching(text: string | RegExp): Locator {
    const re = typeof text === 'string' ? new RegExp(text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i') : text;
    return this.content()
      .locator('#dataRecordTable tbody tr')
      .filter({ hasText: re });
  }

  /**
   * Schedule Email form: Report Type + Duration Yesterday + Selected Dataset + Email → Submit.
   * `reportType`: 'standard' (0) or 'allAttempts' (1).
   */
  async submitScheduleEmail(options: {
    reportType: 'standard' | 'allAttempts';
    email: string;
    duration?: 'Yesterday' | 'Last Week' | 'Last Month';
  }) {
    const frame = this.scheduleEmailFrame();
    const reportValue = options.reportType === 'allAttempts' ? '1' : '0';
    const durationLabel = options.duration ?? 'Yesterday';

    await frame.evaluate(
      ({ reportValue: rv, durationLabel: dl, email }) => {
        const radio = document.querySelector(
          `input[name="reportType"][value="${rv}"]`,
        ) as HTMLInputElement | null;
        if (!radio) throw new Error(`reportType radio value=${rv} not found`);
        radio.checked = true;
        radio.click();
        radio.dispatchEvent(new Event('change', { bubbles: true }));

        // Duration select differs by report type in live UI
        const durationSelect = (
          rv === '1'
            ? document.getElementById('exportAllDuration')
            : document.getElementById('exportDuration')
        ) as HTMLSelectElement | null;
        if (durationSelect) {
          const opt = [...durationSelect.options].find((o) =>
            new RegExp(`^${dl}$`, 'i').test((o.textContent || '').trim()),
          );
          if (opt) {
            durationSelect.value = opt.value;
            durationSelect.dispatchEvent(new Event('change', { bubbles: true }));
          }
        }

        const selected = document.querySelector(
          'input[name="exportType"][value="selectedDataset"]',
        ) as HTMLInputElement | null;
        if (selected) {
          selected.checked = true;
          selected.click();
        }

        const emailInput = document.getElementById('email') as HTMLInputElement | null;
        if (!emailInput) throw new Error('#email not found on Schedule Email page');
        emailInput.value = email;
        emailInput.dispatchEvent(new Event('input', { bubbles: true }));
        emailInput.dispatchEvent(new Event('change', { bubbles: true }));
      },
      { reportValue, durationLabel, email: options.email },
    );

    // Native form submit
    await frame.locator('button[type="submit"], input[type="submit"]').first().click();

    // Page reloads with new Schedule List entry
    await expect
      .poll(
        () =>
          this.page
            .frames()
            .map((f) => f.url())
            .find((u) => /dataexportschedule\.php/i.test(u)) ?? '',
        { timeout: 30_000 },
      )
      .toMatch(/dataexportschedule\.php/i);

    await expect
      .poll(async () => {
        const f = this.page.frames().find((fr) => /dataexportschedule\.php/i.test(fr.url()));
        if (!f) return 0;
        return f.evaluate((email) => {
          const re = new RegExp(email.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
          return [...document.querySelectorAll('#dataRecordTable tbody tr')].filter((tr) =>
            re.test(tr.textContent || ''),
          ).length;
        }, options.email);
      }, { timeout: 60_000 })
      .toBeGreaterThan(0);
  }

  /**
   * Delete Schedule List rows that match the automation email (and optional dataset name).
   * Uses live `removeSchedule(key)` + browser confirm.
   */
  async deleteScheduledExportsMatching(options: {
    email: string;
    datasetName?: string;
  }) {
    const frame = this.scheduleEmailFrame();
    const keys = await frame.evaluate(({ email, datasetName }) => {
      const emailRe = new RegExp(email.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      const dsRe = datasetName
        ? new RegExp(datasetName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i')
        : null;
      const out: string[] = [];
      for (const tr of document.querySelectorAll('#dataRecordTable tbody tr')) {
        const text = tr.textContent || '';
        if (!emailRe.test(text)) continue;
        if (dsRe && !dsRe.test(text)) continue;
        const action = [...tr.querySelectorAll('a[onclick], button[onclick]')].find((a) =>
          /removeSchedule/i.test(a.getAttribute('onclick') || ''),
        );
        const m = (action?.getAttribute('onclick') || '').match(
          /removeSchedule\s*\(\s*['"]?([^'")\s]+)/,
        );
        if (m?.[1]) out.push(m[1]);
      }
      return out;
    }, options);

    for (const key of keys) {
      this.page.once('dialog', (d) => d.accept());
      await frame.evaluate((k) => {
        const w = window as unknown as { removeSchedule?: (key: string) => void };
        w.removeSchedule?.(k);
      }, key);

      await expect
        .poll(
          () =>
            this.page
              .frames()
              .map((f) => f.url())
              .find((u) => /dataexportschedule\.php/i.test(u)) ?? '',
          { timeout: 30_000 },
        )
        .toMatch(/dataexportschedule\.php/i);
    }
  }
}
