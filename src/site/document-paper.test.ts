import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { SelectField } from '@/lib/fields';

/*
 * Every document generator lays its downloads out on paper anyone can print on: US Letter by
 * default, A4 on request, and Legal (8.5 x 14 in) only when the person picks it.
 */
const here = join(import.meta.dirname, '..', 'tools', 'business');
const optionFiles = import.meta.glob<{ fields: { pageSize?: SelectField } }>(
  '../tools/business/*/options.ts',
  { eager: true },
);
const generators = readdirSync(here, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name)
  .filter((name) => {
    try {
      return readFileSync(join(here, name, 'Tool.tsx'), 'utf8').includes('agreementPanels');
    } catch {
      return false;
    }
  })
  .sort();

describe('document generators', () => {
  it('finds the agreement, letter and power of attorney generators', () => {
    expect(generators).toEqual(
      expect.arrayContaining([
        'nda-generator',
        'lease-agreement-generator',
        'power-of-attorney-generator',
        'healthcare-power-of-attorney-generator',
        'demand-letter-generator',
      ]),
    );
    expect(generators.length).toBeGreaterThanOrEqual(14);
  });

  it.each(generators)('%s passes its paper size to the downloads', (name) => {
    const tool = readFileSync(join(here, name, 'Tool.tsx'), 'utf8');
    expect(tool).toMatch(/pageSize: \(values\) => values\.pageSize/);
  });

  it.each(generators)('%s defaults to Letter and offers Legal only as a choice', (name) => {
    const pageSize = optionFiles[`../tools/business/${name}/options.ts`]?.fields.pageSize;
    expect(pageSize?.kind).toBe('select');
    expect(pageSize?.default).toBe('letter');
    expect(pageSize?.options.map((option) => option.value)).toEqual(['letter', 'a4', 'legal']);
    expect(pageSize?.help).toMatch(/Legal only/);
  });
});
