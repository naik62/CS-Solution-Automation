import fs from 'fs';
import path from 'path';
import type {
  FullConfig,
  FullResult,
  Reporter,
  Suite,
  TestCase,
  TestResult,
} from '@playwright/test/reporter';

type ScenarioRow = {
  status: TestResult['status'];
  scenario: string;
  scenarioId: string;
  plan: string;
  title: string;
  file: string;
  durationMs: number;
  error?: string;
  retry: number;
};

type Counts = {
  passed: number;
  failed: number;
  timedOut: number;
  skipped: number;
  interrupted: number;
};

/**
 * Writes a scenario report next to the HTML report:
 * - Summary on top (counts, pass rate, failed/skipped lists)
 * - Detailed execution in a separate section (full matrix, grouped by plan)
 *
 * Output:
 * - playwright-report/scenarios.md
 * - playwright-report/scenarios.html
 * - console summary + detail on onEnd
 */
class ScenarioSummaryReporter implements Reporter {
  private rows: ScenarioRow[] = [];
  private outputDir = 'playwright-report';

  onBegin(config: FullConfig, _suite: Suite) {
    const html = config.reporter.find(
      (r) => Array.isArray(r) && (r[0] === 'html' || String(r[0]).includes('html')),
    );
    const opts =
      html && Array.isArray(html) && html[1] && typeof html[1] === 'object'
        ? (html[1] as { outputFolder?: string })
        : undefined;
    this.outputDir = opts?.outputFolder ?? 'playwright-report';
  }

  onTestEnd(test: TestCase, result: TestResult) {
    const annotations = [...test.annotations, ...result.annotations];
    const plan =
      annotations.find((a) => a.type === 'plan')?.description?.trim() ||
      describePlanHint(test) ||
      '—';
    const scenario =
      annotations.find((a) => a.type === 'scenario')?.description?.trim() ||
      test.title.replace(/\s+@[\w-]+/g, '').trim();
    const scenarioId =
      annotations.find((a) => a.type === 'scenarioId')?.description?.trim() ||
      scenario.split(/\s+[—–-]\s+/)[0]?.trim() ||
      scenario;

    const error =
      result.errors
        ?.map((e) => (e.message || e.value || '').split('\n')[0]?.trim())
        .filter(Boolean)
        .join(' · ') || undefined;

    this.rows.push({
      status: result.status,
      scenario,
      scenarioId,
      plan,
      title: test.title,
      file: path.relative(process.cwd(), test.location.file).replace(/\\/g, '/'),
      durationMs: result.duration,
      error: error || undefined,
      retry: result.retry,
    });
  }

  async onEnd(result: FullResult) {
    // Prefer final attempt when retries exist (keep last row per file|title)
    const byKey = new Map<string, ScenarioRow>();
    for (const row of this.rows) {
      const key = `${row.file}|${row.title}`;
      const prev = byKey.get(key);
      if (!prev || row.retry >= prev.retry) byKey.set(key, row);
    }
    const rows = [...byKey.values()].sort((a, b) =>
      `${a.plan}|${a.scenario}`.localeCompare(`${b.plan}|${b.scenario}`),
    );

    const counts = tally(rows);
    const total = rows.length;
    const executed = counts.passed + counts.failed + counts.timedOut + counts.interrupted;
    const passRate =
      executed > 0 ? `${((counts.passed / executed) * 100).toFixed(1)}%` : 'n/a';

    fs.mkdirSync(this.outputDir, { recursive: true });
    const mdPath = path.join(this.outputDir, 'scenarios.md');
    const htmlPath = path.join(this.outputDir, 'scenarios.html');

    fs.writeFileSync(mdPath, toMarkdown(rows, counts, result, total, passRate), 'utf8');
    fs.writeFileSync(htmlPath, toHtml(rows, counts, result, total, passRate), 'utf8');

    printConsole(rows, counts, result, total, passRate, htmlPath, mdPath);
  }
}

function tally(rows: ScenarioRow[]): Counts {
  return {
    passed: rows.filter((r) => r.status === 'passed').length,
    failed: rows.filter((r) => r.status === 'failed').length,
    timedOut: rows.filter((r) => r.status === 'timedOut').length,
    skipped: rows.filter((r) => r.status === 'skipped').length,
    interrupted: rows.filter((r) => r.status === 'interrupted').length,
  };
}

function describePlanHint(test: TestCase): string | undefined {
  for (const title of test.titlePath()) {
    const m = title.match(/^Plan:\s*(.+)$/i);
    if (m) return m[1].trim();
  }
  return undefined;
}

function statusMark(status: TestResult['status']): string {
  switch (status) {
    case 'passed':
      return 'PASS';
    case 'failed':
      return 'FAIL';
    case 'timedOut':
      return 'TIME';
    case 'skipped':
      return 'SKIP';
    case 'interrupted':
      return 'INT ';
    default:
      return status.toUpperCase().slice(0, 4);
  }
}

function formatDuration(ms: number): string {
  if (ms < 1000) return `${ms}ms`;
  const s = ms / 1000;
  if (s < 60) return `${s.toFixed(1)}s`;
  const m = Math.floor(s / 60);
  const rem = s - m * 60;
  return `${m}m ${rem.toFixed(0)}s`;
}

function groupByPlan(rows: ScenarioRow[]): Map<string, ScenarioRow[]> {
  const map = new Map<string, ScenarioRow[]>();
  for (const row of rows) {
    const list = map.get(row.plan) ?? [];
    list.push(row);
    map.set(row.plan, list);
  }
  return map;
}

function failedOrTimedOut(rows: ScenarioRow[]): ScenarioRow[] {
  return rows.filter((r) => r.status === 'failed' || r.status === 'timedOut');
}

function skippedRows(rows: ScenarioRow[]): ScenarioRow[] {
  return rows.filter((r) => r.status === 'skipped');
}

function toMarkdown(
  rows: ScenarioRow[],
  counts: Counts,
  result: FullResult,
  total: number,
  passRate: string,
): string {
  const failed = failedOrTimedOut(rows);
  const skipped = skippedRows(rows);
  const byPlan = groupByPlan(rows);
  const lines: string[] = [
    '# AXP scenario report',
    '',
    '## Summary',
    '',
    `| | |`,
    `| --- | ---: |`,
    `| Run status | **${result.status}** |`,
    `| Duration | ${formatDuration(result.duration)} |`,
    `| Total scenarios | ${total} |`,
    `| Passed | ${counts.passed} |`,
    `| Failed | ${counts.failed} |`,
    `| Timed out | ${counts.timedOut} |`,
    `| Skipped | ${counts.skipped} |`,
    `| Interrupted | ${counts.interrupted} |`,
    `| Pass rate (excl. skipped) | ${passRate} |`,
    '',
  ];

  if (failed.length) {
    lines.push('### Failed / timed out', '');
    for (const row of failed) {
      lines.push(`- **${escapeMd(row.scenario)}** (\`${escapeMd(row.plan)}\`)`);
      if (row.error) lines.push(`  - ${escapeMd(row.error.slice(0, 240))}`);
    }
    lines.push('');
  } else {
    lines.push('### Failed / timed out', '', '_None_', '');
  }

  if (skipped.length) {
    lines.push('### Skipped', '');
    for (const row of skipped) {
      lines.push(`- ${escapeMd(row.scenario)} (\`${escapeMd(row.plan)}\`)`);
    }
    lines.push('');
  }

  lines.push(
    '---',
    '',
    '## Detailed execution',
    '',
    'Scenarios grouped by plan. Durations are wall time for the final attempt.',
    '',
  );

  for (const [plan, planRows] of byPlan) {
    const p = tally(planRows);
    lines.push(
      `### \`${escapeMd(plan)}\``,
      '',
      `_passed ${p.passed} · failed ${p.failed} · timedOut ${p.timedOut} · skipped ${p.skipped}_`,
      '',
      `| Status | Scenario | Spec | Duration | Notes |`,
      `| --- | --- | --- | ---: | --- |`,
    );
    for (const row of planRows) {
      const notes = row.error ? escapeMd(row.error.slice(0, 160)) : '';
      lines.push(
        `| ${row.status} | ${escapeMd(row.scenario)} | ${escapeMd(row.file)} | ${formatDuration(row.durationMs)} | ${notes} |`,
      );
    }
    lines.push('');
  }

  return lines.join('\n');
}

function toHtml(
  rows: ScenarioRow[],
  counts: Counts,
  result: FullResult,
  total: number,
  passRate: string,
): string {
  const failed = failedOrTimedOut(rows);
  const skipped = skippedRows(rows);
  const byPlan = groupByPlan(rows);

  const failedList =
    failed.length === 0
      ? '<p class="empty">None</p>'
      : `<ul class="compact">${failed
          .map(
            (r) =>
              `<li><strong>${escapeHtml(r.scenario)}</strong> <span class="muted">(${escapeHtml(r.plan)})</span>${
                r.error
                  ? `<div class="err">${escapeHtml(r.error.slice(0, 240))}</div>`
                  : ''
              }</li>`,
          )
          .join('')}</ul>`;

  const skippedList =
    skipped.length === 0
      ? '<p class="empty">None</p>'
      : `<ul class="compact">${skipped
          .map(
            (r) =>
              `<li>${escapeHtml(r.scenario)} <span class="muted">(${escapeHtml(r.plan)})</span></li>`,
          )
          .join('')}</ul>`;

  const detailSections: string[] = [];
  for (const [plan, planRows] of byPlan) {
    const p = tally(planRows);
    const body = planRows
      .map(
        (row) => `<tr class="${row.status}">
  <td><span class="badge">${row.status}</span></td>
  <td>${escapeHtml(row.scenario)}</td>
  <td><code>${escapeHtml(row.file)}</code></td>
  <td class="num">${formatDuration(row.durationMs)}</td>
  <td class="notes">${row.error ? escapeHtml(row.error.slice(0, 200)) : ''}</td>
</tr>`,
      )
      .join('\n');
    detailSections.push(`<section class="plan-block">
  <h3><code>${escapeHtml(plan)}</code></h3>
  <p class="plan-meta">passed ${p.passed} · failed ${p.failed} · timedOut ${p.timedOut} · skipped ${p.skipped}</p>
  <table>
    <thead>
      <tr><th>Status</th><th>Scenario</th><th>Spec</th><th>Duration</th><th>Notes</th></tr>
    </thead>
    <tbody>
${body}
    </tbody>
  </table>
</section>`);
  }

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>AXP scenario report</title>
  <style>
    :root { color-scheme: light; font-family: ui-sans-serif, system-ui, sans-serif; }
    body { margin: 0 auto; max-width: 1100px; padding: 1.5rem 1.75rem 3rem; color: #111; background: #f7f7f8; }
    h1 { font-size: 1.45rem; margin: 0 0 0.35rem; }
    h2 { font-size: 1.15rem; margin: 1.75rem 0 0.75rem; padding-bottom: 0.35rem; border-bottom: 1px solid #ddd; }
    h3 { font-size: 0.98rem; margin: 1.25rem 0 0.35rem; word-break: break-all; }
    .meta { color: #444; margin: 0 0 1rem; font-size: 0.95rem; }
    .summary-card {
      background: #fff; border: 1px solid #e2e2e4; border-radius: 10px;
      padding: 1rem 1.15rem; margin-bottom: 1rem;
    }
    .counts { display: flex; gap: 0.6rem; flex-wrap: wrap; margin: 0.75rem 0 0; }
    .counts span {
      background: #fafafa; border: 1px solid #e0e0e0; border-radius: 6px;
      padding: 0.4rem 0.75rem; font-size: 0.9rem;
    }
    .counts .pass { border-color: #b7e0c0; background: #f0fff3; }
    .counts .fail { border-color: #f0b4b4; background: #fff5f5; }
    .counts .skip { border-color: #d0d0d0; background: #f5f5f5; }
    .summary-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; margin-top: 1rem; }
    @media (max-width: 800px) { .summary-grid { grid-template-columns: 1fr; } }
    .panel { background: #fff; border: 1px solid #e2e2e4; border-radius: 10px; padding: 0.85rem 1rem; }
    .panel h3 { margin-top: 0; font-size: 0.95rem; border: 0; }
    ul.compact { margin: 0.35rem 0 0; padding-left: 1.15rem; }
    ul.compact li { margin: 0.35rem 0; font-size: 0.9rem; }
    .muted { color: #666; font-size: 0.82rem; }
    .err { color: #8b1e1e; font-size: 0.82rem; margin-top: 0.2rem; font-family: ui-monospace, monospace; }
    .empty { color: #777; font-style: italic; margin: 0.25rem 0 0; font-size: 0.9rem; }
    .plan-block { margin-bottom: 1.5rem; }
    .plan-meta { color: #555; font-size: 0.85rem; margin: 0 0 0.5rem; }
    table { width: 100%; border-collapse: collapse; background: #fff; border: 1px solid #e5e5e5; }
    th, td { text-align: left; padding: 0.5rem 0.6rem; border-bottom: 1px solid #eee; vertical-align: top; font-size: 0.88rem; }
    th { background: #f3f3f3; font-weight: 600; }
    tr.failed, tr.timedOut { background: #fff5f5; }
    tr.skipped { background: #f7f7f7; color: #555; }
    tr.passed { background: #f4fff6; }
    .badge { font-family: ui-monospace, monospace; font-size: 0.75rem; text-transform: uppercase; }
    code { font-size: 0.78rem; }
    .num { text-align: right; white-space: nowrap; }
    .notes { font-size: 0.78rem; color: #6a1a1a; max-width: 28rem; }
    a { color: #0b57d0; }
    .toc a { margin-right: 0.85rem; font-size: 0.9rem; }
  </style>
</head>
<body>
  <h1>AXP scenario report</h1>
  <p class="meta">Also see <a href="./index.html">Playwright HTML report</a> · <a href="./scenarios.md">scenarios.md</a></p>
  <p class="toc"><a href="#summary">Summary</a><a href="#detail">Detailed execution</a></p>

  <h2 id="summary">Summary</h2>
  <div class="summary-card">
    <p class="meta" style="margin:0">
      Run status: <strong>${escapeHtml(result.status)}</strong>
      · Duration: <strong>${formatDuration(result.duration)}</strong>
      · Total: <strong>${total}</strong>
      · Pass rate (excl. skipped): <strong>${escapeHtml(passRate)}</strong>
    </p>
    <div class="counts">
      <span class="pass">passed: ${counts.passed}</span>
      <span class="fail">failed: ${counts.failed}</span>
      <span class="fail">timedOut: ${counts.timedOut}</span>
      <span class="skip">skipped: ${counts.skipped}</span>
      <span>interrupted: ${counts.interrupted}</span>
    </div>
  </div>

  <div class="summary-grid">
    <div class="panel">
      <h3>Failed / timed out</h3>
      ${failedList}
    </div>
    <div class="panel">
      <h3>Skipped</h3>
      ${skippedList}
    </div>
  </div>

  <h2 id="detail">Detailed execution</h2>
  <p class="meta">Grouped by plan. Durations are wall time for the final attempt.</p>
${detailSections.join('\n')}
</body>
</html>
`;
}

function printConsole(
  rows: ScenarioRow[],
  counts: Counts,
  result: FullResult,
  total: number,
  passRate: string,
  htmlPath: string,
  mdPath: string,
) {
  const failed = failedOrTimedOut(rows);
  const skipped = skippedRows(rows);

  // eslint-disable-next-line no-console
  console.log('\n========== Scenario report: SUMMARY ==========');
  // eslint-disable-next-line no-console
  console.log(
    `run=${result.status} duration=${formatDuration(result.duration)} total=${total} ` +
      `passed=${counts.passed} failed=${counts.failed} timedOut=${counts.timedOut} ` +
      `skipped=${counts.skipped} interrupted=${counts.interrupted} passRate=${passRate}`,
  );
  if (failed.length) {
    // eslint-disable-next-line no-console
    console.log('\nFailed / timed out:');
    for (const row of failed) {
      // eslint-disable-next-line no-console
      console.log(`  FAIL  ${row.scenario}`);
      if (row.error) {
        // eslint-disable-next-line no-console
        console.log(`        ${row.error.slice(0, 180)}`);
      }
    }
  } else {
    // eslint-disable-next-line no-console
    console.log('\nFailed / timed out: none');
  }
  if (skipped.length) {
    // eslint-disable-next-line no-console
    console.log(`\nSkipped (${skipped.length}):`);
    for (const row of skipped) {
      // eslint-disable-next-line no-console
      console.log(`  SKIP  ${row.scenario}`);
    }
  }

  // eslint-disable-next-line no-console
  console.log('\n========== Scenario report: DETAILED EXECUTION ==========');
  const byPlan = groupByPlan(rows);
  for (const [plan, planRows] of byPlan) {
    // eslint-disable-next-line no-console
    console.log(`\n[${plan}]`);
    for (const row of planRows) {
      // eslint-disable-next-line no-console
      console.log(
        `  ${statusMark(row.status)}  ${row.scenario}  (${formatDuration(row.durationMs)})`,
      );
    }
  }

  // eslint-disable-next-line no-console
  console.log(`\nScenario report: ${path.resolve(htmlPath)}`);
  // eslint-disable-next-line no-console
  console.log(`Markdown:         ${path.resolve(mdPath)}\n`);
}

function escapeMd(value: string): string {
  return value.replace(/\|/g, '\\|');
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export default ScenarioSummaryReporter;
