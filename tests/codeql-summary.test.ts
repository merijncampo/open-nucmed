import { describe, expect, it } from 'vitest';
import { formatSummary, summarizeSarif } from '../scripts/summarize-codeql.mjs';

describe('CodeQL run summary', () => {
  it('reports findings and rule counts without allowing report contents to inject Markdown', () => {
    const summary = summarizeSarif([
      {
        runs: [
          {
            results: [
              { ruleId: 'js/xss' },
              { ruleId: 'js/xss' },
              { ruleId: 'bad|rule\n## heading' },
            ],
          },
        ],
      },
      { runs: [{ results: [] }] },
    ]);
    expect(summary.runs).toBe(2);
    expect(summary.findings).toBe(3);
    expect(summary.rules).toContainEqual(['js/xss', 2]);
    const text = formatSummary(summary);
    expect(text).toContain('Gerapporteerde bevindingen: **3**');
    expect(text).not.toContain('bad|rule');
    expect(text).not.toContain('## heading');
    expect(text).toContain('Beoordeel bevindingen handmatig');
  });

  it('shows zero results without claiming the project is secure', () => {
    const text = formatSummary(summarizeSarif([{ runs: [{ results: [] }] }]));
    expect(text).toContain('Gerapporteerde bevindingen: **0**');
    expect(text).toContain('geen enkele scan bewijst');
  });

  it('rejects missing or malformed reports instead of reporting a clean scan', () => {
    expect(() => summarizeSarif([])).toThrow();
    expect(() => summarizeSarif([{}])).toThrow();
    expect(() => summarizeSarif([{ runs: [{ results: 'incorrect' }] }])).toThrow();
  });
});
