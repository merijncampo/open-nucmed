import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const form = readFileSync('.github/ISSUE_TEMPLATE/medische-fout.yml', 'utf8');

function field(id: string): string {
  const block = form.split('  - type: ').find((part) => part.includes(`\n    id: ${id}\n`));
  expect(block, `missing field ${id}`).toBeDefined();
  return block ?? '';
}

describe('reporting medical content without code', () => {
  it('requires the location and existing text, but not a proposed correction', () => {
    expect(field('location')).toMatch(/required:\s*true/);
    expect(field('current')).toMatch(/required:\s*true/);
    expect(field('expected')).not.toMatch(/required:\s*true/);
  });

  it('offers a separate optional source field', () => {
    expect(field('source')).toContain('Bron');
    expect(field('source')).not.toMatch(/required:\s*true/);
  });

  it('allows uncertainty while still requiring a severity selection', () => {
    expect(field('severity')).toContain('- Weet ik niet');
    expect(field('severity')).toMatch(/required:\s*true/);
  });

  it('keeps the warning against including patient or personal information', () => {
    expect(form).toContain('geen** persoonsgegevens of gegevens van patiënten');
  });
});
