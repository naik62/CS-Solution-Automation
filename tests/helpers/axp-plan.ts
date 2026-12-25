/**
 * Metadata for Playwright HTML report — shows under each test as Annotations.
 * Also consumed by `tests/reporters/scenario-summary-reporter.ts` for the
 * scenario matrix written next to the HTML report (`scenarios.html` / `.md`).
 */
export function planMeta(planPath: string, scenarioId: string, scenarioTitle: string) {
  const scenario = `${scenarioId} — ${scenarioTitle}`;
  return {
    annotation: [
      { type: 'plan', description: planPath },
      { type: 'scenario', description: scenario },
      { type: 'scenarioId', description: scenarioId },
    ],
  };
}
