import { expect, type FrameLocator, type Locator, type Page } from '@playwright/test';
import { BasePage } from '../BasePage';
import { OutreachAdminFrame } from './OutreachAdminFrame';

/**
 * Data › Scheduling (`cs-data-scheduling.html` → `datatargetfilterstime.php`).
 *
 * Live Add dialog: `#timefiltername`, `#initiativeid`, `#filterid`,
 * `#sthour`/`#stmin`/`#stsec`, `#ethour`/`#etmin`/`#etsec`.
 */
export class DataSchedulingPage extends BasePage {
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
      hrefPart: 'cs-data-scheduling.html',
      group: 'sidebarData',
    });
    await expect(this.outreach.nestedIframe().first()).toHaveAttribute(
      'src',
      /datatargetfilterstime\.php/i,
    );
    await expect
      .poll(
        () =>
          this.page
            .frames()
            .map((f) => f.url())
            .find((u) => /datatargetfilterstime\.php/i.test(u)) ?? '',
        { timeout: 30_000 },
      )
      .toMatch(/datatargetfilterstime\.php/i);
    await expect(this.addButton()).toBeVisible({ timeout: 30_000 });
  }

  addButton(): Locator {
    return this.content()
      .locator('button[onclick*="addfilter"], a[onclick*="addfilter"]')
      .or(this.content().getByRole('button', { name: /^Add\+?$/i }))
      .first();
  }

  schedulesTable(): Locator {
    return this.content()
      .locator('#datafilterstable')
      .or(
        this.content()
          .locator('table')
          .filter({ hasText: /Time Filter Name/i })
          .first(),
      );
  }

  columnHeader(name: RegExp): Locator {
    return this.content().getByRole('columnheader', { name }).first();
  }

  scheduleRow(timeFilterName: string): Locator {
    const escaped = timeFilterName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return this.schedulesTable()
      .locator('tbody tr')
      .filter({ hasText: new RegExp(escaped, 'i') });
  }

  addScheduleModal(): Locator {
    return this.content()
      .locator('.modal')
      .filter({ has: this.content().locator('#timefiltername') })
      .or(this.content().locator('.modal').filter({ hasText: /Add Data Filter/i }))
      .first();
  }

  /**
   * Add schedule for disposable filter. Uses a far off-hours window to avoid overlap
   * (Start 03:00:00 → End 03:05:00).
   */
  async addSchedule(options: {
    timeFilterName: string;
    campaignName: string;
    filterName: string;
    start?: { h: string; m: string; s: string };
    end?: { h: string; m: string; s: string };
  }) {
    const {
      timeFilterName,
      campaignName,
      filterName,
      start = { h: '3', m: '0', s: '0' },
      end = { h: '3', m: '5', s: '0' },
    } = options;

    await expect(this.addButton()).toBeVisible({ timeout: 15_000 });
    await this.addButton().click();

    const nameInput = this.content().locator('#timefiltername');
    await expect(nameInput).toBeVisible({ timeout: 15_000 });
    await nameInput.fill(timeFilterName);

    const campaignSelect = this.content().locator('#initiativeid');
    await expect(campaignSelect).toBeAttached({ timeout: 10_000 });
    await this.selectByLabelLoose(campaignSelect, campaignName);

    const filterSelect = this.content().locator('#filterid');
    await expect(filterSelect).toBeAttached({ timeout: 10_000 });
    // Filters list may reload after campaign select
    await expect
      .poll(async () => filterSelect.locator('option').count(), { timeout: 15_000 })
      .toBeGreaterThan(0);
    await this.selectByLabelLoose(filterSelect, filterName);

    await this.content().locator('#sthour').selectOption({ label: start.h }).catch(async () => {
      await this.content().locator('#sthour').selectOption(start.h);
    });
    await this.content().locator('#stmin').selectOption({ label: start.m }).catch(async () => {
      await this.content().locator('#stmin').selectOption(start.m);
    });
    await this.content().locator('#stsec').selectOption({ label: start.s }).catch(async () => {
      await this.content().locator('#stsec').selectOption(start.s);
    });
    await this.content().locator('#ethour').selectOption({ label: end.h }).catch(async () => {
      await this.content().locator('#ethour').selectOption(end.h);
    });
    await this.content().locator('#etmin').selectOption({ label: end.m }).catch(async () => {
      await this.content().locator('#etmin').selectOption(end.m);
    });
    await this.content().locator('#etsec').selectOption({ label: end.s }).catch(async () => {
      await this.content().locator('#etsec').selectOption(end.s);
    });

    const save = this.content()
      .getByRole('button', { name: /^Save$/i })
      .or(this.content().locator('input[type="submit"][value*="Save" i], button[onclick*="save"]'))
      .or(
        this.content()
          .locator('.modal:visible')
          .getByRole('button', { name: /^Save$/i }),
      )
      .first();
    await expect(save).toBeVisible({ timeout: 10_000 });
    await save.click({ force: true });

    await expect(this.scheduleRow(timeFilterName).first()).toBeVisible({ timeout: 30_000 });
  }

  /**
   * Controls → Edit Filter Rules (schedule) → change End Time → Save.
   * Live edit modal uses `#stimefiltername`, `#stzstarthr`/`#stzendhr` (not Add dialog `#timefiltername`).
   */
  async editScheduleEndTime(
    timeFilterName: string,
    end: { h: string; m: string; s: string },
  ) {
    const row = this.scheduleRow(timeFilterName).first();
    await expect(row).toBeVisible({ timeout: 15_000 });

    const edit = row
      .locator(
        'button[data-original-title*="Edit" i], button[title*="Edit" i], [onclick*="editfilterrules"]',
      )
      .first();
    await edit.click({ force: true });

    const nameInput = this.content().locator('#stimefiltername');
    await expect(nameInput).toBeVisible({ timeout: 15_000 });
    await expect(nameInput).toHaveValue(new RegExp(timeFilterName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i'));

    await this.content().locator('#stzendhr').selectOption(end.h);
    await this.content().locator('#stzendmin').selectOption(end.m);
    await this.content().locator('#stzendsec').selectOption(end.s);

    const save = this.content()
      .locator('.modal.in, .modal.show')
      .getByRole('button', { name: /^Save$/i })
      .or(this.content().locator('button[onclick*="savetzfilters"]'))
      .first();
    await expect(save).toBeVisible({ timeout: 10_000 });
    await save.click({ force: true });

    await expect(this.scheduleRow(timeFilterName).first()).toBeVisible({ timeout: 30_000 });
    // List concatenates StartHr/Min/Sec EndHr/Min/Sec without separators (e.g. 3003100).
    // Word-boundary checks like \b10\b fail inside digit runs — match EndH+EndM+EndS at end.
    await expect
      .poll(async () => {
        const text = (await this.scheduleRow(timeFilterName).first().innerText()).replace(
          /\s+/g,
          '',
        );
        return text;
      }, { timeout: 15_000 })
      .toMatch(new RegExp(`${end.h}${end.m}${end.s}$`));
  }

  async deleteSchedule(timeFilterName: string) {
    const row = this.scheduleRow(timeFilterName).first();
    await expect(row).toBeVisible({ timeout: 15_000 });

    const acceptDialogs = async (dialog: { accept: () => Promise<void> }) => {
      await dialog.accept();
    };
    this.page.on('dialog', acceptDialogs);

    try {
      const del = row
        .locator(
          'button[data-original-title*="Delete" i], a[data-original-title*="Delete" i], button[title*="Delete" i], a[title*="Trash" i]',
        )
        .or(row.locator('[onclick*="delete"], [onclick*="trash"]'))
        .or(row.locator('i.fa-trash, i.glyphicon-trash, .glyphicon-trash').locator('..'))
        .first();

      if ((await del.count()) > 0) {
        await del.click({ force: true });
      } else {
        const invoked = await row.evaluate((tr) => {
          const btn = tr.querySelector(
            '[onclick*="delete"], [onclick*="trash"], [onclick*="remove"]',
          ) as HTMLElement | null;
          if (btn) {
            btn.click();
            return true;
          }
          return false;
        });
        if (!invoked) {
          throw new Error(`Scheduling delete control not found for "${timeFilterName}"`);
        }
      }

      await expect(this.scheduleRow(timeFilterName)).toHaveCount(0, { timeout: 30_000 });
    } finally {
      this.page.off('dialog', acceptDialogs);
    }
  }

  /** Delete leftover automation-prefixed schedules. */
  async deleteSchedulesByPrefix(prefix: string) {
    const escaped = prefix.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    for (let i = 0; i < 10; i++) {
      const rows = this.schedulesTable()
        .locator('tbody tr')
        .filter({ hasText: new RegExp(escaped, 'i') });
      if ((await rows.count()) === 0) return;
      const name = ((await rows.first().locator('td').nth(3).textContent()) ?? '').trim();
      if (!name || !new RegExp(escaped, 'i').test(name)) return;
      await this.deleteSchedule(name);
    }
  }

  private async selectByLabelLoose(select: Locator, label: string) {
    await select.selectOption({ label }).catch(async () => {
      await select.evaluate((el: HTMLSelectElement, name: string) => {
        const wanted = name.trim().toUpperCase();
        const opt = [...el.options].find((o) =>
          (o.textContent ?? '').trim().toUpperCase().includes(wanted),
        );
        if (!opt) {
          const sample = [...el.options]
            .map((o) => (o.textContent ?? '').trim())
            .filter(Boolean)
            .slice(0, 15)
            .join(' | ');
          throw new Error(`Option "${name}" not found. Sample: ${sample || '(none)'}`);
        }
        el.value = opt.value;
        el.dispatchEvent(new Event('change', { bubbles: true }));
      }, label);
    });
  }
}
