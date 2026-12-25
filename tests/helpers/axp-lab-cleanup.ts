/**
 * Shared lab cleanup for automation-owned ContactSPACE leftovers.
 *
 * Ghost `trashcli` `inuse`: a PW* campaign already gone from `#initiativestable`
 * can still block Setup phone delete. Recovery: recreate exact name → trash LIST
 * dataset if present → unmap `#callerid` → trash → retry phone delete once.
 *
 * Never hardcodes hosts/creds. Never Start/Play. Never acts on non-`PW*` names.
 */

import { expect } from '@playwright/test';
import {
  CampaignsPage,
  SetupSettingsPage,
} from '../../src/pages/admin/CampaignsPage';

/**
 * Prefixes historically used by this suite. Order: oldest leftovers first,
 * then current `PW Auto` / Predictive / Timed. Never include shared lab names.
 */
export const LEGACY_AUTOMATION_PREFIXES = [
  'PW PREVIEW',
  'PW-Preview',
  'PW Auto',
  'PW AUTO',
  'PW Predictive',
  'PW PREDICTIVE',
  'PW TimedPreview',
  'PW TIMEDPREVIEW',
] as const;

/** Parse campaign names from deletePhone / trashcli `inuse` error text. */
export function parseInuseCampaignBlockers(error: unknown): string[] | null {
  const msg = String(error);
  const inuseMatch = msg.match(/still assigned to campaign\(s\):\s*(.+?)(?:\.|$)/i);
  if (!inuseMatch) return null;
  return inuseMatch[1]
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

/**
 * Ghost `inuse` recovery for named PW* blockers only.
 * For each name: reset group filter → recreate if missing → trash LIST dataset
 * → unmapCallerIdBeforeTrash → trashCampaignIfPrefix.
 */
export async function clearGhostPhoneBlockers(
  campaigns: CampaignsPage,
  blockers: string[],
  logPrefix = '[lab-cleanup]',
): Promise<void> {
  await campaigns.openCampaignsList();
  await campaigns.resetCampaignGroupFilter().catch(() => undefined);

  for (const blocker of blockers) {
    const name = CampaignsPage.normalizeCampaignListName(blocker);
    if (!/^PW\b/i.test(name)) {
      console.warn(`${logPrefix} refusing non-PW blocker: ${name}`);
      continue;
    }
    const token = name.split(/\s+/).slice(0, 2).join(' ');
    console.log(`${logPrefix} clearing blocker "${name}" (prefix token "${token}")`);

    if ((await campaigns.campaignRow(name).count()) === 0) {
      await campaigns.createCampaign(name).catch((err) => {
        console.warn(
          `${logPrefix} recreate "${name}" failed: ${String(err).slice(0, 200)}`,
        );
      });
    }

    await campaigns
      .trashDatasetOnCampaignIfPresent(
        name,
        CampaignsPage.automationListDatasetName(name),
      )
      .catch(() => undefined);

    await campaigns.unmapCallerIdBeforeTrash(name).catch(() => undefined);
    const trashed = await campaigns
      .trashCampaignIfPrefix(name, token)
      .catch(() => false);
    console.log(`${logPrefix} blocker "${name}" trashed=${trashed}`);
  }
}

/**
 * Sweep datasets + campaigns for all known automation prefixes
 * (`normalizeAutomationPrefix` dedupe).
 */
export async function trashAllLegacyAutomationPrefixes(
  campaigns: CampaignsPage,
  options?: { maxCampaigns?: number; logPrefix?: string },
): Promise<{ prefix: string; datasets: number; campaigns: number }[]> {
  const maxCampaigns = options?.maxCampaigns ?? 30;
  const logPrefix = options?.logPrefix ?? '[lab-cleanup]';
  const summary: { prefix: string; datasets: number; campaigns: number }[] = [];

  const seen = new Set<string>();
  for (const raw of LEGACY_AUTOMATION_PREFIXES) {
    const normalized = CampaignsPage.normalizeAutomationPrefix(raw);
    if (!normalized || seen.has(normalized)) continue;
    seen.add(normalized);

    const datasets = await campaigns.trashAutomationListDatasetsForPrefixCampaigns(
      normalized,
      { maxCampaigns },
    );
    const trashed = await campaigns.trashAllCampaignsWithPrefix(
      normalized,
      maxCampaigns,
    );
    summary.push({ prefix: normalized, datasets, campaigns: trashed });
    console.log(
      `${logPrefix} prefix="${normalized}" datasetsPurged=${datasets} campaignsTrashed=${trashed}`,
    );
  }

  return summary;
}

/**
 * Delete Setup phone; on ghost `inuse`, clear PW* blockers then retry once.
 * Throws if the phone is still present after the retry.
 */
export async function deletePhoneAfterClearingPwBlockers(
  campaigns: CampaignsPage,
  setup: SetupSettingsPage,
  phone: string,
  options?: { logPrefix?: string },
): Promise<void> {
  const logPrefix = options?.logPrefix ?? '[lab-cleanup]';

  await setup.openCampaignSettings();
  try {
    await setup.deletePhoneNumberIfPresent(phone);
    await expect
      .poll(async () => !(await setup.findPhoneRow(phone)), { timeout: 60_000 })
      .toBeTruthy();
    console.log(`${logPrefix} Setup phone deleted`);
  } catch (err) {
    const blockers = parseInuseCampaignBlockers(err);
    if (!blockers) throw err;

    console.warn(
      `${logPrefix} phone delete blocked by: ${blockers.join(', ')} — clearing PW* ghosts`,
    );
    await clearGhostPhoneBlockers(campaigns, blockers, logPrefix);

    await setup.openCampaignSettings();
    await setup.deletePhoneNumberIfPresent(phone);
    await expect
      .poll(async () => !(await setup.findPhoneRow(phone)), { timeout: 60_000 })
      .toBeTruthy();
    console.log(`${logPrefix} Setup phone deleted after ghost recreate/unmap/trash`);
  }
}
