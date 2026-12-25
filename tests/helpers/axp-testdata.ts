/**
 * Lab-fluid test data for Preview / campaign Admin scenarios.
 * Prefer env (`AXP_PREVIEW_*`); optional merge from testdata/local.json later.
 *
 * Naming: automation-owned defaults use prefix `PW Auto…` plus a readable
 * local date-time stamp (`YYYYMMDD HHMMSS`) so lab leftovers are attributable.
 * Override via `.env` or pin a whole run with `AXP_RUN_STAMP`.
 */
export function optionalEnv(name: string): string | undefined {
  const value = process.env[name];
  return value && value.trim() ? value.trim() : undefined;
}

function requireEnv(name: string): string {
  const value = optionalEnv(name);
  if (!value) {
    throw new Error(
      `Missing required env var ${name}. Copy .env.example → .env and fill Preview assumptions.`,
    );
  }
  return value;
}

/** Process-stable run stamp (shared by canonical campaign + dataset in one run). */
let _automationRunStamp: string | undefined;

/**
 * Readable local date-time for automation names: `YYYYMMDD HHMMSS`.
 * ContactSPACE campaign names allow `[A-Za-z0-9 ]+` only — no hyphens/colons.
 * Set `AXP_RUN_STAMP` to pin all auto-generated names for one run/CI job.
 */
export function automationRunStamp(): string {
  if (_automationRunStamp) return _automationRunStamp;
  const fromEnv = optionalEnv('AXP_RUN_STAMP');
  if (fromEnv) {
    _automationRunStamp = sanitizeCampaignName(fromEnv);
    return _automationRunStamp;
  }
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, '0');
  _automationRunStamp = [
    `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}`,
    `${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}`,
  ].join(' ');
  return _automationRunStamp;
}

/** Fresh stamp for one disposable resource (not shared across the process). */
export function newAutomationNameStamp(): string {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, '0');
  const ms = String(d.getMilliseconds()).padStart(3, '0');
  return [
    `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}`,
    `${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}${ms}`,
  ].join(' ');
}

/**
 * Disposable Internal DNC phone number (`AXP_DNC_TEST_NUMBER`).
 * Returns undefined when unset so specs can `test.skip` mutating DNC cases
 * without inventing digits. Never hardcode a number here.
 */
export function dncTestNumber(): string | undefined {
  return optionalEnv('AXP_DNC_TEST_NUMBER');
}

/**
 * Optional DNC upload worksheet path (`AXP_DNC_UPLOAD_PATH`).
 * Must contain only disposable lab numbers (e.g. `AXP_DNC_TEST_NUMBER`) — never invent PII.
 */
export function dncUploadPath(): string | undefined {
  return optionalEnv('AXP_DNC_UPLOAD_PATH');
}

/**
 * Prefix for disposable Data › Filters / Scheduling names (`AXP_DATA_FILTER_PREFIX`).
 * Default `PW-DataFilter` when unset.
 */
export function dataFilterPrefix(): string {
  return optionalEnv('AXP_DATA_FILTER_PREFIX') ?? 'PW-DataFilter';
}

/**
 * Prefix for disposable Import & Export Data Templates (`AXP_DATA_EXPORT_TEMPLATE_PREFIX`).
 * Default `PW-ExportTpl` when unset.
 */
export function dataExportTemplatePrefix(): string {
  return optionalEnv('AXP_DATA_EXPORT_TEMPLATE_PREFIX') ?? 'PW-ExportTpl';
}

/** Unique automation Export Data Template name for one run. */
export function uniqueDataExportTemplateName(prefix?: string): string {
  const base = (prefix ?? dataExportTemplatePrefix()).trim() || 'PW-ExportTpl';
  return `${base}-${newAutomationNameStamp().replace(/\s+/g, '')}`;
}

/**
 * Lab mailbox for Import & Export Schedule Email (`AXP_DATA_EXPORT_EMAIL`).
 * Returns undefined when unset so specs can `test.skip` — never invent an address.
 */
export function dataExportEmail(): string | undefined {
  return optionalEnv('AXP_DATA_EXPORT_EMAIL');
}

/**
 * Prefix for disposable Campaign Groups (`AXP_CAMPAIGN_GROUP_PREFIX`).
 * Default `PW-CampGroup` when unset. ContactSPACE names may be sanitized.
 */
export function campaignGroupPrefix(): string {
  return optionalEnv('AXP_CAMPAIGN_GROUP_PREFIX') ?? 'PW-CampGroup';
}

/** Unique automation Campaign Group name for one run. */
export function uniqueCampaignGroupName(prefix?: string): string {
  const base = sanitizeCampaignName(prefix ?? campaignGroupPrefix());
  return `${base} ${newAutomationNameStamp()}`.toUpperCase();
}

/** Unique automation filter / schedule name for one run. */
export function uniqueDataFilterName(prefix?: string): string {
  const base = (prefix ?? dataFilterPrefix()).trim() || 'PW-DataFilter';
  return `${base}-${newAutomationNameStamp().replace(/\s+/g, '')}`;
}

/**
 * Temporary Import & Export dataset display name for Rename (D.1.6).
 * Prefixed so leftover scans stay automation-owned; never invent shared `autodata`.
 */
export function uniqueDisposableDatasetRenameName(prefix = 'PW DATA REN'): string {
  const base = prefix.trim() || 'PW DATA REN';
  return `${base} ${newAutomationNameStamp()}`;
}

/** Require `AXP_DNC_TEST_NUMBER` — throws a clear Missing env message. */
export function requireDncTestNumber(): string {
  const value = dncTestNumber();
  if (!value) {
    throw new Error(
      'Missing required env var AXP_DNC_TEST_NUMBER. Copy .env.example → .env and set a disposable lab DNC number (do not invent digits in specs).',
    );
  }
  return value;
}

export type PreviewAssumptions = {
  user1: string;
  user2: string;
  queue1: string;
  queue2: string;
  campaignNamePrefix: string;
  /**
   * Canonical Preview campaign for delete/recreate E2E (uppercase in CS list).
   * Default: `PW Auto Canon <YYYYMMDD HHMMSS>` (process run stamp) — not shared lab names.
   */
  canonicalCampaignName: string;
  /**
   * List Manager / Import & Export dataset display name owned by automation.
   * Default: `PW Auto Data <same run stamp>` — not shared `autodata`.
   */
  datasetUploadName: string;
  timezone: string;
  phoneNumber: string;
  datasetPath: string;
};

/** Preview dial-mode assumptions (ContactSPACE Campaign Admin). */
export function previewAssumptions(): PreviewAssumptions {
  const stamp = automationRunStamp();
  const campaignFromEnv = optionalEnv('AXP_PREVIEW_CAMPAIGN_NAME');
  const datasetFromEnv = optionalEnv('AXP_PREVIEW_DATASET_UPLOAD_NAME');
  return {
    user1: requireEnv('AXP_PREVIEW_USER1'),
    user2: requireEnv('AXP_PREVIEW_USER2'),
    queue1: requireEnv('AXP_PREVIEW_QUEUE1'),
    queue2: requireEnv('AXP_PREVIEW_QUEUE2'),
    campaignNamePrefix: optionalEnv('AXP_PREVIEW_CAMPAIGN_PREFIX') ?? 'PW Auto',
    canonicalCampaignName: sanitizeCampaignName(
      campaignFromEnv && campaignFromEnv.trim()
        ? campaignFromEnv
        : `PW Auto Canon ${stamp}`,
    ).toUpperCase(),
    datasetUploadName: (
      datasetFromEnv && datasetFromEnv.trim()
        ? datasetFromEnv
        : `PW Auto Data ${stamp}`
    ).trim(),
    timezone: optionalEnv('AXP_PREVIEW_TIMEZONE') ?? 'Asia/Kolkata',
    phoneNumber: requireEnv('AXP_PREVIEW_PHONE_NUMBER'),
    datasetPath:
      optionalEnv('AXP_PREVIEW_DATASET_PATH') ??
      'testdata/fixtures/DS_WithoutTZ.csv',
  };
}

/**
 * ContactSPACE Create Campaign name field only allows `[A-Za-z0-9 ]+`.
 * Env prefixes like `PW-Preview` must be sanitized before use.
 */
export function sanitizeCampaignName(raw: string): string {
  return raw.replace(/[^A-Za-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
}

/** Sanitized prefix used for create + cleanup matching (uppercase like CS list). */
export function previewCampaignNamePrefix(): string {
  return sanitizeCampaignName(previewAssumptions().campaignNamePrefix).toUpperCase();
}

/**
 * Unique campaign name for one run — avoids collisions across labs/runs.
 * ContactSPACE stores / displays names in uppercase; return uppercase so list
 * assertions match without case gymnastics.
 */
export function uniquePreviewCampaignName(prefix?: string): string {
  const base = sanitizeCampaignName(prefix ?? previewAssumptions().campaignNamePrefix);
  return `${base} ${newAutomationNameStamp()}`.toUpperCase();
}

export type PredictiveAssumptions = {
  /** Associated Infinity Queue label for Predictive campaigns. */
  queue1: string;
  campaignNamePrefix: string;
  /** Optional CLI; falls back to Preview phone when unset. */
  phoneNumber?: string;
  timezone: string;
};

/**
 * Predictive dial-mode assumptions (ContactSPACE Campaign Admin).
 *
 * Queue: prefer `AXP_PREDICTIVE_QUEUE1`. If unset, fall back to `AXP_PREVIEW_QUEUE1`
 * only when the lab documents they are the same queue (shared Infinity→CS mapping).
 * Phone/timezone: optional Predictive keys fall back to Preview equivalents.
 */
export function predictiveAssumptions(): PredictiveAssumptions {
  const queue1 =
    optionalEnv('AXP_PREDICTIVE_QUEUE1') ?? optionalEnv('AXP_PREVIEW_QUEUE1');
  if (!queue1) {
    throw new Error(
      'Missing AXP_PREDICTIVE_QUEUE1 (preferred) or AXP_PREVIEW_QUEUE1 fallback. ' +
        'Set a Predictive queue label, or document reuse of the Preview queue key.',
    );
  }

  const phoneNumber =
    optionalEnv('AXP_PREDICTIVE_PHONE_NUMBER') ??
    optionalEnv('AXP_PREVIEW_PHONE_NUMBER');

  return {
    queue1,
    campaignNamePrefix:
      optionalEnv('AXP_PREDICTIVE_CAMPAIGN_PREFIX') ?? 'PW Predictive',
    phoneNumber,
    timezone:
      optionalEnv('AXP_PREDICTIVE_TIMEZONE') ??
      optionalEnv('AXP_PREVIEW_TIMEZONE') ??
      'Asia/Kolkata',
  };
}

/** Sanitized Predictive prefix used for create + cleanup matching (uppercase like CS list). */
export function predictiveCampaignNamePrefix(): string {
  return sanitizeCampaignName(predictiveAssumptions().campaignNamePrefix).toUpperCase();
}

/**
 * Unique Predictive campaign name for one run.
 * ContactSPACE Create Campaign only allows `[A-Za-z0-9 ]+`; returns uppercase.
 */
export function uniquePredictiveCampaignName(prefix?: string): string {
  const base = sanitizeCampaignName(
    prefix ?? predictiveAssumptions().campaignNamePrefix,
  );
  return `${base} ${newAutomationNameStamp()}`.toUpperCase();
}

export type TimedPreviewAssumptions = {
  /** Associated Infinity Queue label for Timed Preview campaigns. */
  queue1: string;
  campaignNamePrefix: string;
  /** Optional CLI; falls back to Preview phone when unset. */
  phoneNumber?: string;
  timezone: string;
};

/**
 * Timed Preview dial-mode assumptions (ContactSPACE Campaign Admin).
 *
 * Queue: prefer `AXP_TIMED_PREVIEW_QUEUE1`. If unset, fall back to `AXP_PREVIEW_QUEUE1`
 * only when the lab documents they are the same queue (shared Infinity→CS mapping).
 * Phone/timezone: optional Timed Preview keys fall back to Preview equivalents.
 */
export function timedPreviewAssumptions(): TimedPreviewAssumptions {
  const queue1 =
    optionalEnv('AXP_TIMED_PREVIEW_QUEUE1') ?? optionalEnv('AXP_PREVIEW_QUEUE1');
  if (!queue1) {
    throw new Error(
      'Missing AXP_TIMED_PREVIEW_QUEUE1 (preferred) or AXP_PREVIEW_QUEUE1 fallback. ' +
        'Set a Timed Preview queue label, or document reuse of the Preview queue key.',
    );
  }

  const phoneNumber =
    optionalEnv('AXP_TIMED_PREVIEW_PHONE_NUMBER') ??
    optionalEnv('AXP_PREVIEW_PHONE_NUMBER');

  return {
    queue1,
    campaignNamePrefix:
      optionalEnv('AXP_TIMED_PREVIEW_CAMPAIGN_PREFIX') ?? 'PW TimedPreview',
    phoneNumber,
    timezone:
      optionalEnv('AXP_TIMED_PREVIEW_TIMEZONE') ??
      optionalEnv('AXP_PREVIEW_TIMEZONE') ??
      'Asia/Kolkata',
  };
}

/** Sanitized Timed Preview prefix used for create + cleanup matching (uppercase like CS list). */
export function timedPreviewCampaignNamePrefix(): string {
  return sanitizeCampaignName(timedPreviewAssumptions().campaignNamePrefix).toUpperCase();
}

/**
 * Unique Timed Preview campaign name for one run.
 * ContactSPACE Create Campaign only allows `[A-Za-z0-9 ]+`; returns uppercase.
 */
export function uniqueTimedPreviewCampaignName(prefix?: string): string {
  const base = sanitizeCampaignName(
    prefix ?? timedPreviewAssumptions().campaignNamePrefix,
  );
  return `${base} ${newAutomationNameStamp()}`.toUpperCase();
}
