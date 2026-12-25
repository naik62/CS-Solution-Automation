import { expect, type FrameLocator, type Locator, type Page } from '@playwright/test';
import { BasePage } from '../BasePage';
import { OutreachAdminFrame } from './OutreachAdminFrame';

/**
 * Data › Filters (`cs-data-filters.html` → `datatargetfilters.php`).
 *
 * Live: heading "Data Filters", Add → `addfilter()`, table columns Filter ID /
 * Campaign Name / Filter Name / Active / Controls. Add dialog: `filtername`,
 * `filterinitiativeid`, `#addfilterbtn`.
 */
export class DataFiltersPage extends BasePage {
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
      hrefPart: 'cs-data-filters.html',
      group: 'sidebarData',
    });
    await expect(this.outreach.nestedIframe().first()).toHaveAttribute(
      'src',
      /datatargetfilters\.php/i,
    );
    // Nested iframe can take a beat to leave about:blank
    await expect
      .poll(
        () =>
          this.page
            .frames()
            .map((f) => f.url())
            .find((u) => /datatargetfilters\.php/i.test(u)) ?? '',
        { timeout: 30_000 },
      )
      .toMatch(/datatargetfilters\.php/i);
    await expect(this.heading()).toBeVisible({ timeout: 30_000 });
    await expect(this.addButton()).toBeVisible({ timeout: 15_000 });
  }

  heading(): Locator {
    return this.content()
      .getByRole('heading', { name: /Data Filters/i })
      .or(this.content().getByText(/^Data Filters$/i))
      .first();
  }

  addButton(): Locator {
    // Live label is "Add" (onclick=addfilter()); guide says Add+
    return this.content()
      .locator('button[onclick*="addfilter"], a[onclick*="addfilter"]')
      .or(this.content().getByRole('button', { name: /^Add\+?$/i }))
      .first();
  }

  filtersTable(): Locator {
    return this.content()
      .locator('#datafilterstable')
      .or(this.content().locator('table').filter({ hasText: /Filter Name/i }).first());
  }

  columnHeader(name: RegExp): Locator {
    return this.content().getByRole('columnheader', { name }).first();
  }

  filterRow(filterName: string): Locator {
    const escaped = filterName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return this.filtersTable()
      .locator('tbody tr')
      .filter({ hasText: new RegExp(escaped, 'i') });
  }

  addFilterModal(): Locator {
    return this.content()
      .locator('.modal')
      .filter({ hasText: /Add Data Filter/i })
      .or(this.content().locator('#addfilter, #addFilterModal'))
      .first();
  }

  /**
   * Add+ → New Filter Name + Campaign → Add.
   * Only for automation-prefixed names.
   */
  async addFilter(options: { filterName: string; campaignName: string }) {
    const { filterName, campaignName } = options;
    await expect(this.addButton()).toBeVisible({ timeout: 15_000 });
    await this.addButton().click();

    // Live Add dialog: Filter Name + Campaign select; visible Add triggers #addfilterbtn
    const nameInput = this.content()
      .locator('.modal.in input[name="filtername"], .modal.show input[name="filtername"]')
      .or(this.content().locator('input[name="filtername"][placeholder*="Filter" i]'))
      .or(this.content().getByPlaceholder(/Filter Name/i))
      .first();
    await expect(nameInput).toBeVisible({ timeout: 15_000 });
    await nameInput.fill(filterName);

    const campaignSelect = this.content()
      .locator('.modal.in select[name="filterinitiativeid"], .modal.show select[name="filterinitiativeid"]')
      .or(this.content().locator('select[name="filterinitiativeid"]'))
      .first();
    await expect(campaignSelect).toBeAttached({ timeout: 10_000 });
    await campaignSelect.selectOption({ label: campaignName }).catch(async () => {
      await campaignSelect.evaluate((el: HTMLSelectElement, name: string) => {
        const wanted = name.trim().toUpperCase();
        const opt = [...el.options].find((o) =>
          (o.textContent ?? '').trim().toUpperCase().includes(wanted),
        );
        if (!opt) {
          throw new Error(`Filters Campaign "${name}" not found in add dialog`);
        }
        el.value = opt.value;
        el.dispatchEvent(new Event('change', { bubbles: true }));
      }, campaignName);
    });

    // Prefer requestSubmit(submitter) — avoid jQuery $('#addfilterbtn').click() (backdrop errors)
    // and form.submit() (input[name=submit] shadows HTMLFormElement.submit).
    const escapedName = filterName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    await this.content().locator('#addfilterbtn').evaluate((el: HTMLInputElement) => {
      const form = el.closest('form');
      if (form && typeof form.requestSubmit === 'function') {
        form.requestSubmit(el);
        return;
      }
      el.style.display = 'block';
      el.click();
    });

    // Server redirects to datatargetfilters.php?last=<name>
    await expect
      .poll(
        () =>
          this.page
            .frames()
            .map((f) => f.url())
            .find((u) => /datatargetfilters\.php/i.test(u)) ?? '',
        { timeout: 30_000 },
      )
      .toMatch(new RegExp(`datatargetfilters\\.php.*${escapedName}`, 'i'));
    await expect(this.heading()).toBeVisible({ timeout: 30_000 });

    // Confirm create via frame URL/body (FrameLocator can lag after iframe POST navigation)
    await expect
      .poll(
        async () => {
          const f = this.page.frames().find((fr) => /datatargetfilters\.php/i.test(fr.url()));
          if (!f) return false;
          return f.evaluate(
            (n) => document.body?.innerText?.includes(n) ?? false,
            filterName,
          );
        },
        { timeout: 30_000 },
      )
      .toBeTruthy();

    // Re-open leaf so FrameLocator rebinds to the post-navigation nested document
    await this.open();
    await this.ensureFilterRowVisible(filterName);
  }

  /** Type into Filters list search (DataTables). Avoid unrelated `#searchbar`. */
  async searchFiltersList(query: string) {
    const search = this.content()
      .locator('.dataTables_filter input')
      .or(this.content().locator('#datafilterstable_filter input'))
      .or(this.content().locator('label:has-text("Search") input'))
      .first();
    if ((await search.count()) === 0) return;
    await search.fill('');
    await search.fill(query);
  }

  /**
   * Ensure an automation filter row is visible (search + show 100 + paginate).
   * Use after open() in serial tests that share a filter created earlier.
   */
  async ensureFilterRowVisible(filterName: string) {
    const length = this.content().locator('select[name="datafilterstable_length"]');
    if (await length.count()) {
      await length.selectOption('100').catch(() => undefined);
    }
    await this.searchFiltersList(filterName);
    const row = this.filterRow(filterName).first();
    if (await row.isVisible({ timeout: 10_000 }).catch(() => false)) {
      return;
    }
    // Clear search and paginate
    await this.searchFiltersList('');
    for (let i = 0; i < 8; i++) {
      if (await row.isVisible({ timeout: 2_000 }).catch(() => false)) return;
      const next = this.content().locator('#datafilterstable_next:not(.disabled)');
      if (!(await next.count()) || (await next.getAttribute('class'))?.includes('disabled')) {
        break;
      }
      await next.click();
    }
    await expect(row).toBeVisible({ timeout: 15_000 });
  }

  /**
   * Open Edit Filter Rules for a filter row (Controls pencil / edit onclick).
   */
  async openEditFilterRules(filterName: string) {
    await this.searchFiltersList(filterName);
    const row = this.filterRow(filterName).first();
    await expect(row).toBeVisible({ timeout: 15_000 });

    // Live Controls: pencil / editfilter(id) — prefer onclick/title over first green button
    const edit = row
      .locator(
        'button[data-original-title*="Edit" i], a[data-original-title*="Edit" i], button[title*="Edit" i], a[title*="Edit" i], button[data-original-title*="Rule" i]',
      )
      .or(row.locator('[onclick*="editfilter"], [onclick*="editrule"], [onclick*="filterrule"], [onclick*="edittarget"]'))
      .first();

    if ((await edit.count()) > 0) {
      await edit.click({ force: true });
    } else {
      const clicked = await row.evaluate((tr) => {
        const nodes = [...tr.querySelectorAll<HTMLElement>('[onclick], button, a')];
        const match = nodes.find((n) => {
          const onclick = (n.getAttribute('onclick') || '').toLowerCase();
          const title =
            n.getAttribute('data-original-title') || n.getAttribute('title') || '';
          return (
            /editfilter|editrule|filterrule|edittarget/.test(onclick) ||
            /edit|rule/i.test(title)
          );
        });
        if (match) {
          match.click();
          return true;
        }
        return false;
      });
      if (!clicked) {
        throw new Error(`Edit Filter Rules control not found for "${filterName}"`);
      }
    }

    await expect(this.content().getByText(/Edit Filter Rules/i).first()).toBeVisible({
      timeout: 30_000,
    });
  }

  /** Edit Filter Rules modal (`#editfilterrulesModal`). */
  editRulesModal(): Locator {
    return this.content().locator('#editfilterrulesModal');
  }

  rulesTable(): Locator {
    return this.editRulesModal().locator('#filtertable');
  }

  ruleRows(): Locator {
    return this.rulesTable().locator('tbody tr');
  }

  /**
   * On Edit Filter Rules: ATTEMPTS Equal To 0 (low coupling) → Add.
   * Live ids: `#filterfieldid` (-1 = ATTEMPTS), `#filteroperatorid`, `#filtervalue`, `#addfilteroption`.
   */
  async addAttemptsZeroRule(): Promise<void> {
    const modal = this.editRulesModal();
    await expect(modal).toBeVisible({ timeout: 15_000 });

    // ATTEMPTS option value is -1; label is " --ATTEMPTS -- "
    const field = modal.locator('#filterfieldid');
    await field.selectOption('-1');
    // Live onchange=checkoptiontype() enables value input + Add
    await field.dispatchEvent('change');
    await modal.locator('#filteroperatorid').selectOption('1'); // Equal To
    await modal.locator('#filtervalue').fill('0');
    const addRule = modal.locator('#addfilteroption');
    await expect(addRule).toBeEnabled({ timeout: 10_000 });
    // DOM click in page context fires onclick=addfilterrule()
    await addRule.evaluate((el: HTMLElement) => el.click());
    await expect(this.ruleRows().first()).toBeVisible({ timeout: 20_000 });
  }

  /**
   * On Edit Filter Rules: ATTEMPTS Equal To 0 → Add → optional Test Filter.
   */
  async addAttemptsZeroRuleAndTest(): Promise<'tested' | 'rule-only'> {
    await this.addAttemptsZeroRule();
    const modal = this.editRulesModal();
    const testBtn = modal.locator('#testfiler');
    if (await testBtn.isVisible().catch(() => false)) {
      // Optional — testfilterrules may open a popup; do not stall the suite
      await testBtn
        .evaluate((el: HTMLElement) => {
          try {
            el.click();
          } catch {
            /* ignore */
          }
        })
        .catch(() => undefined);
      const tested = await this.content()
        .getByText(/Test Target Filters/i)
        .first()
        .isVisible({ timeout: 8_000 })
        .catch(() => false);
      if (tested) {
        const close = this.content()
          .locator('.modal:visible')
          .filter({ hasText: /Test Target Filters/i })
          .locator('.close, button:has-text("Close")')
          .first();
        if (await close.isVisible().catch(() => false)) {
          await close.click({ force: true }).catch(() => undefined);
        }
        return 'tested';
      }
    }
    return 'rule-only';
  }

  /**
   * Edit first rule in `#filtertable`: change operator Equal→Not Equal (and value) → Save.
   * Preconditions: Edit Filter Rules modal open with at least one rule.
   * Returns the operator label expected in the Operator column after save.
   */
  async editFirstRuleValue(newValue: string): Promise<string> {
    const modal = this.editRulesModal();
    await expect(modal).toBeVisible({ timeout: 15_000 });
    await expect(this.ruleRows().first()).toBeVisible({ timeout: 15_000 });

    const editBtn = this.ruleRows()
      .first()
      .locator('[onclick*="editinitfilterrule"]')
      .or(this.ruleRows().first().locator('button.btn-orange'))
      .first();
    await editBtn.evaluate((el: HTMLElement) => el.click());

    const valueInput = modal.locator('#filtervalue');
    await expect
      .poll(async () => valueInput.inputValue(), { timeout: 15_000 })
      .not.toEqual('');

    // Flip operator Equal To (1) → Not Equal To (2) — binds reliably via select
    const op = modal.locator('#filteroperatorid');
    await op.selectOption('2');
    await valueInput.fill(newValue);
    await valueInput.evaluate((el: HTMLInputElement, v: string) => {
      el.value = v;
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
    }, newValue);

    const frame = () => this.page.frames().find((f) => /datatargetfilters\.php/i.test(f.url()));
    // Confirm field state in page context before save
    await expect
      .poll(async () => {
        const f = frame();
        if (!f) return '';
        return f.evaluate(() => {
          const op = (document.querySelector('#filteroperatorid') as HTMLSelectElement)?.value;
          const val = (document.querySelector('#filtervalue') as HTMLInputElement)?.value;
          return `${op}:${val}`;
        });
      }, { timeout: 10_000 })
      .toBe(`2:${newValue}`);

    await frame()!.evaluate(() => {
      const btn = document.querySelector('#editfilteroption') as HTMLElement | null;
      const onclick = btn?.getAttribute('onclick') || '';
      const m = onclick.match(/savefilterrule\s*\(\s*(\d+)\s*\)/);
      const w = window as unknown as { savefilterrule?: (id: number) => void };
      if (m && typeof w.savefilterrule === 'function') {
        w.savefilterrule(Number(m[1]));
        return;
      }
      btn?.click();
    });

    // Assert via frame evaluate — FrameLocator can lag inside the open modal
    await expect
      .poll(async () => {
        const f = frame();
        if (!f) return '';
        return f.evaluate(
          () => document.querySelector('#filtertable tbody tr')?.textContent?.trim() ?? '',
        );
      }, { timeout: 20_000 })
      .toMatch(/NOT EQUAL/i);

    await expect
      .poll(async () => {
        const f = frame();
        if (!f) return '';
        return f.evaluate(
          () =>
            document.querySelector('#filtertable tbody tr td:nth-child(4)')?.textContent?.trim() ??
            '',
        );
      }, { timeout: 10_000 })
      .toBe(newValue);

    const cancel = this.content().locator('#canceleditfilteroption');
    if (await cancel.isVisible().catch(() => false)) {
      await cancel.evaluate((el: HTMLElement) => el.click()).catch(() => undefined);
    }
    return 'NOT EQUAL TO';
  }

  /**
   * Count rules that still have a trash control in the visible Edit Filter Rules modal.
   * Scope to `#editfilterrulesModal` — duplicate `#filtertable` nodes can exist after clone/edit.
   */
  async ruleTrashCount(): Promise<number> {
    const frame = this.page.frames().find((f) => /datatargetfilters\.php/i.test(f.url()));
    if (!frame) return 0;
    return frame.evaluate(() => {
      const modal =
        (document.querySelector('#editfilterrulesModal.modal.in') as HTMLElement | null) ||
        (document.querySelector('#editfilterrulesModal.modal.show') as HTMLElement | null) ||
        (document.querySelector('#editfilterrulesModal') as HTMLElement | null);
      const root = modal ?? document;
      return root.querySelectorAll('#filtertable tbody tr [onclick*="trashinitfilterrule"]').length;
    });
  }

  /** Snapshot trashinitfilterrule(filterid, initiativeid, filtercompid) args from the visible modal. */
  async listRuleTrashArgs(): Promise<
    Array<{ filterid: number; initiativeid: number; filtercompid: number }>
  > {
    const frame = this.page.frames().find((f) => /datatargetfilters\.php/i.test(f.url()));
    if (!frame) return [];
    return frame.evaluate(() => {
      const modalEl =
        (document.querySelector('#editfilterrulesModal.modal.in') as HTMLElement | null) ||
        (document.querySelector('#editfilterrulesModal.modal.show') as HTMLElement | null) ||
        (document.querySelector('#editfilterrulesModal') as HTMLElement | null);
      const root = modalEl ?? document;
      return Array.from(
        root.querySelectorAll('#filtertable tbody tr [onclick*="trashinitfilterrule"]'),
      )
        .map((el) => {
          const onclick = el.getAttribute('onclick') || '';
          const m = onclick.match(/trashinitfilterrule\s*\(\s*([^)]+)\s*\)/);
          if (!m) return null;
          const parts = m[1].split(',').map((s) => Number(s.trim()));
          if (parts.length < 3 || parts.some((n) => Number.isNaN(n))) return null;
          return { filterid: parts[0], initiativeid: parts[1], filtercompid: parts[2] };
        })
        .filter((x): x is { filterid: number; initiativeid: number; filtercompid: number } => !!x);
    });
  }

  /**
   * Delete one rule by filtercompid via trashinitfilterrule (confirm accepted) or direct $.get.
   * Refreshes the rules pane with editfilterrules after SUCCESS.
   */
  async deleteRuleByArgs(args: {
    filterid: number;
    initiativeid: number;
    filtercompid: number;
  }): Promise<void> {
    const frame = this.page.frames().find((f) => /datatargetfilters\.php/i.test(f.url()));
    if (!frame) throw new Error('datatargetfilters frame not found for rule delete');

    const acceptDialogs = async (dialog: { accept: () => Promise<void> }) => {
      await dialog.accept();
    };
    this.page.on('dialog', acceptDialogs);

    try {
      const trashResp = this.page.waitForResponse(
        (r) =>
          /TrashInitiativeFilterComp\.php/i.test(r.url()) &&
          r.url().includes(`filtercompid=${args.filtercompid}`),
        { timeout: 30_000 },
      );

      await frame.evaluate((a) => {
        const w = window as unknown as {
          trashinitfilterrule?: (fid: number, iid: number, cid: number) => void;
          jQuery?: { get: (u: string, cb: (d: string) => void) => void };
        };
        if (typeof w.trashinitfilterrule === 'function') {
          w.trashinitfilterrule(a.filterid, a.initiativeid, a.filtercompid);
          return;
        }
        const q = `TrashInitiativeFilterComp.php?initiativeid=${a.initiativeid}&filterid=${a.filterid}&filtercompid=${a.filtercompid}`;
        w.jQuery?.get(q, () => undefined);
      }, args);

      const resp = await trashResp;
      const body = (await resp.text()).trim();
      if (body !== 'SUCCESS') {
        throw new Error(
          `TrashInitiativeFilterComp expected SUCCESS, got: ${body.slice(0, 200)} (comp=${args.filtercompid})`,
        );
      }

      const reload = this.page.waitForResponse(
        (r) =>
          /initiativefilteroptions\.php/i.test(r.url()) &&
          r.url().includes(`filterid=${args.filterid}`),
        { timeout: 20_000 },
      );
      await frame.evaluate((a) => {
        const w = window as unknown as {
          editfilterrules?: (
            fid: number,
            iid: number,
            a0: number,
            b: number,
            c: number,
            d: number,
            e: number,
            f: number,
          ) => void;
        };
        w.editfilterrules?.(a.filterid, a.initiativeid, 0, 0, 0, 0, 0, 0);
      }, args);
      await reload.catch(() => undefined);
    } finally {
      this.page.off('dialog', acceptDialogs);
    }
  }

  /**
   * Delete first rule via trashinitfilterrule → confirm → refresh.
   * Asserts the targeted filtercompid is gone from the rules pane (not merely count--).
   */
  async deleteFirstRule() {
    const modal = this.editRulesModal();
    await expect(modal).toBeVisible({ timeout: 15_000 });
    const listed = await this.listRuleTrashArgs();
    if (listed.length === 0) return;
    const target = listed[0];
    await this.deleteRuleByArgs(target);
    await expect
      .poll(async () => {
        const left = await this.listRuleTrashArgs();
        return left.some((r) => r.filtercompid === target.filtercompid);
      }, { timeout: 30_000 })
      .toBe(false);
  }

  /**
   * Delete every rule currently listed — snapshot ids first so AJAX reloads cannot
   * leave orphans when count-based loops race the table refresh.
   */
  async deleteAllRules() {
    const modal = this.editRulesModal();
    await expect(modal).toBeVisible({ timeout: 15_000 });
    // Wait briefly for async rule rows after openEditFilterRules
    await expect
      .poll(async () => this.listRuleTrashArgs(), { timeout: 10_000 })
      .not.toEqual([])
      .catch(() => undefined);

    const snapshot = await this.listRuleTrashArgs();
    for (const args of snapshot) {
      await this.deleteRuleByArgs(args);
    }
    if (snapshot.length > 0) {
      await expect
        .poll(async () => (await this.listRuleTrashArgs()).length, { timeout: 30_000 })
        .toBe(0);
    }
    // Drain any rows that appeared during reload
    for (let i = 0; i < 10; i++) {
      const left = await this.listRuleTrashArgs();
      if (left.length === 0) return;
      await this.deleteRuleByArgs(left[0]);
    }
    await expect.poll(async () => (await this.listRuleTrashArgs()).length, { timeout: 10_000 }).toBe(0);
  }

  async closeEditRulesModal() {
    const modal = this.editRulesModal();
    if (await modal.isVisible().catch(() => false)) {
      await modal.locator('.close').first().click({ force: true }).catch(() => undefined);
      await expect(modal).toBeHidden({ timeout: 15_000 }).catch(() => undefined);
    }
  }

  /**
   * Controls → Clone Filter → New Filter Name + Campaign → Copy.
   * Live: openclonefilterwindow / `#clonefilterModal` / Copy → `#clonefilterbtn`.
   */
  async cloneFilter(options: {
    sourceFilterName: string;
    newFilterName: string;
    campaignName: string;
  }) {
    const { sourceFilterName, newFilterName, campaignName } = options;
    await this.searchFiltersList(sourceFilterName);
    const row = this.filterRow(sourceFilterName).first();
    await expect(row).toBeVisible({ timeout: 15_000 });

    const cloneBtn = row
      .locator(
        'button[data-original-title*="Clone" i], a[data-original-title*="Clone" i], button[title*="Clone" i]',
      )
      .or(row.locator('[onclick*="openclonefilterwindow"], [onclick*="clonefilter"]'))
      .first();
    await cloneBtn.click({ force: true });

    const cloneModal = this.content()
      .locator('#clonefilterModal')
      .or(this.content().locator('.modal').filter({ hasText: /Clone Filter/i }))
      .first();
    await expect(cloneModal).toBeVisible({ timeout: 15_000 });

    const nameInput = cloneModal
      .locator('input[name="filtername"]')
      .or(this.content().locator('.modal.in input[name="filtername"], .modal.show input[name="filtername"]'))
      .first();
    await expect(nameInput).toBeVisible({ timeout: 10_000 });
    await nameInput.fill(newFilterName);

    const campaignSelect = cloneModal
      .locator('select[name="filterinitiativeid"]')
      .or(this.content().locator('.modal.in select[name="filterinitiativeid"]'))
      .first();
    await campaignSelect.selectOption({ label: campaignName }).catch(async () => {
      await campaignSelect.evaluate((el: HTMLSelectElement, name: string) => {
        const wanted = name.trim().toUpperCase();
        const opt = [...el.options].find((o) =>
          (o.textContent ?? '').trim().toUpperCase().includes(wanted),
        );
        if (!opt) {
          throw new Error(`Clone Filter Campaign "${name}" not found`);
        }
        el.value = opt.value;
        el.dispatchEvent(new Event('change', { bubbles: true }));
      }, campaignName);
    });

    const copy = cloneModal
      .getByRole('button', { name: /^Copy$/i })
      .or(this.content().locator('.modal.in, .modal.show').getByRole('button', { name: /^Copy$/i }))
      .first();
    if (await copy.isVisible().catch(() => false)) {
      await copy.click();
    } else {
      await this.content().locator('#clonefilterbtn').evaluate((el: HTMLElement) => el.click());
    }

    // Clone uses jQuery submit — wait for clone name in frame body, then rebind + find row
    await expect
      .poll(
        async () => {
          const f = this.page.frames().find((fr) => /datatargetfilters\.php/i.test(fr.url()));
          if (!f) return false;
          return f.evaluate((n) => document.body?.innerText?.includes(n) ?? false, newFilterName);
        },
        { timeout: 30_000 },
      )
      .toBeTruthy();
    await this.open();
    await this.ensureFilterRowVisible(newFilterName);
  }

  /**
   * Toggle Active checkbox (`input.statustoggle`) on disposable filter only.
   * Bootstrap-toggle may hide the input — force click / toggle widget.
   */
  async setFilterActive(filterName: string, active: boolean) {
    await this.searchFiltersList(filterName);
    const row = this.filterRow(filterName).first();
    await expect(row).toBeVisible({ timeout: 15_000 });
    const checkbox = row.locator('input.statustoggle').first();
    await expect(checkbox).toBeAttached({ timeout: 10_000 });

    const currently = await checkbox.isChecked();
    if (currently === active) {
      return;
    }

    const toggleWidget = row.locator('.toggle, .toggle-group').first();
    if (await toggleWidget.isVisible().catch(() => false)) {
      await toggleWidget.click();
    } else {
      await checkbox.click({ force: true });
    }

    await expect(checkbox).toBeChecked({ checked: active, timeout: 15_000 });
  }

  async isFilterActive(filterName: string): Promise<boolean> {
    await this.searchFiltersList(filterName);
    const row = this.filterRow(filterName).first();
    await expect(row).toBeVisible({ timeout: 15_000 });
    return row.locator('input.statustoggle').first().isChecked();
  }

  /**
   * Delete automation-prefixed filter only (Controls trash → confirm).
   * Uses row.evaluate click — nested-iframe Playwright clicks often hang off-viewport.
   */
  async deleteFilter(filterName: string) {
    await this.ensureFilterRowVisible(filterName);
    const row = this.filterRow(filterName).first();
    await expect(row).toBeVisible({ timeout: 15_000 });

    const acceptDialogs = async (dialog: { accept: () => Promise<void> }) => {
      await dialog.accept();
    };
    this.page.on('dialog', acceptDialogs);

    try {
      const invoked = await row.evaluate((tr) => {
        const nodes = [...tr.querySelectorAll<HTMLElement>('[onclick], button, a')];
        const match = nodes.find((n) => {
          const onclick = (n.getAttribute('onclick') || '').toLowerCase();
          const title =
            n.getAttribute('data-original-title') || n.getAttribute('title') || '';
          return (
            /trash|delete|removefilter/.test(onclick) ||
            /trash|delete/i.test(title)
          );
        });
        // Prefer red / trash over clone/edit when titles are ambiguous
        const red =
          nodes.find((n) => /btn-red|trash/i.test(n.className + (n.getAttribute('onclick') || ''))) ||
          match;
        if (red) {
          red.click();
          return true;
        }
        return false;
      });
      if (!invoked) {
        throw new Error(`Filters delete control not found for "${filterName}"`);
      }

      await expect(this.filterRow(filterName)).toHaveCount(0, { timeout: 45_000 });
    } finally {
      this.page.off('dialog', acceptDialogs);
    }
  }

  /** Delete all rows whose Filter Name starts with the automation prefix. */
  async deleteFiltersByPrefix(prefix: string) {
    const escaped = prefix.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    await this.searchFiltersList(prefix);
    for (let i = 0; i < 25; i++) {
      const rows = this.filtersTable()
        .locator('tbody tr')
        .filter({ hasText: new RegExp(escaped, 'i') });
      const count = await rows.count();
      if (count === 0) return;
      const name =
        ((await rows.first().locator('td').nth(2).textContent()) ?? '').trim() ||
        ((await rows.first().textContent()) ?? '').trim();
      if (!name || !new RegExp(escaped, 'i').test(name)) {
        // Avoid infinite loop on non-matching residual
        return;
      }
      // Prefer exact filter name cell
      const filterName =
        ((await rows.first().locator('td').nth(2).textContent()) ?? '').trim() || name;
      await this.deleteFilter(filterName);
      await this.searchFiltersList(prefix);
    }
  }
}
