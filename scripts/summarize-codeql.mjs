#!/usr/bin/env node
/** Summarize local CodeQL SARIF without publishing results to Code Scanning. */
import { readFileSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

export function summarizeSarif(reports) {
  if (!Array.isArray(reports) || reports.length === 0) throw new Error('No SARIF reports found');
  const counts = new Map();
  let runs = 0;
  let findings = 0;
  for (const report of reports) {
    if (!Array.isArray(report?.runs) || report.runs.length === 0) {
      throw new Error('Invalid SARIF: expected at least one run');
    }
    for (const run of report.runs) {
      if (run.results !== undefined && !Array.isArray(run.results)) {
        throw new Error('Invalid SARIF: results must be an array');
      }
      runs++;
      for (const result of run.results ?? []) {
        const id = typeof result?.ruleId === 'string' ? result.ruleId : 'unknown';
        // Keep untrusted report contents out of the Markdown structure.
        const safeId = id.slice(0, 160).replace(/[^A-Za-z0-9/_.:-]/g, '?');
        counts.set(safeId, (counts.get(safeId) ?? 0) + 1);
        findings++;
      }
    }
  }
  return { runs, findings, rules: [...counts].sort(([a], [b]) => a.localeCompare(b)) };
}

export function formatSummary(summary) {
  const lines = [
    '### CodeQL handmatige analyse',
    '',
    `Gerapporteerde bevindingen: **${summary.findings}** (in ${summary.runs} analyse(s)).`,
    '',
    'Een geslaagde workflow betekent alleen dat de analyse is voltooid. Beoordeel bevindingen handmatig; geen enkele scan bewijst dat de code veilig is.',
    '',
  ];
  if (summary.rules.length) {
    lines.push('| Regel | Aantal |', '| --- | ---: |');
    for (const [rule, count] of summary.rules.slice(0, 50)) lines.push(`| ${rule} | ${count} |`);
    if (summary.rules.length > 50) lines.push('', 'Meer regels staan in het SARIF-artefact.');
    lines.push('');
  }
  lines.push(
    'Het gedetailleerde SARIF-rapport staat zeven dagen als artefact bij deze run; er wordt niets naar GitHub Code Scanning geüpload.'
  );
  return lines.join('\n') + '\n';
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  try {
    const dir = process.argv[2];
    if (!dir) throw new Error('Usage: node scripts/summarize-codeql.mjs <report-directory>');
    const reports = readdirSync(dir)
      .filter((name) => name.endsWith('.sarif'))
      .sort()
      .map((name) => JSON.parse(readFileSync(join(dir, name), 'utf8')));
    process.stdout.write(formatSummary(summarizeSarif(reports)));
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
  }
}
