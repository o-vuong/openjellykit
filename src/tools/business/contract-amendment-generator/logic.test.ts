import { describe, expect, it } from 'vitest';
import { agreementToText, pdfProblems } from '@/engines/agreement-document';
import { ToolError } from '@/lib/errors';
import { defaultValues } from '@/lib/fields';
import { buildAgreement } from './logic';
import { fields, type Options } from './options';

const defaults: Options = defaultValues(fields);
const filledIn: Options = {
  ...defaults,
  firstParty: 'Northwind Ltd',
  secondParty: 'Ada Byron',
  agreementName: 'Consulting Agreement',
  agreementDate: '2026-01-15',
  effectiveDate: '2026-06-01',
  changes:
    'Clause 3 (Fees) is replaced with: “USD 95 per hour.”\n- The end date in clause 2 is changed to 31 December 2026.',
};
const text = (values: Options) => agreementToText(buildAgreement(values));

describe('buildAgreement', () => {
  it('writes an amendment that lists the changes and keeps the rest', () => {
    const out = text(filledIn);
    expect(out.startsWith('AMENDMENT TO AGREEMENT\n')).toBe(true);
    expect(out).toContain(
      'This Amendment to Agreement (the “Amendment”) is made on June 1, 2026 (the “Amendment Date”) between Northwind Ltd and Ada Byron (together the “Parties”). It amends the Consulting Agreement between the Parties dated January 15, 2026',
    );
    expect(out).toContain(
      'the Agreement is amended as follows, with effect from the Amendment Date:\n   (a) Clause 3 (Fees) is replaced with: “USD 95 per hour.”\n   (b) The end date in clause 2 is changed to 31 December 2026.',
    );
    expect(out).toContain('the Agreement remains in full force and unchanged');
    expect(out).not.toContain('The Parties wish to amend');
  });

  it('numbers the amendment and states the background', () => {
    const out = text({ ...filledIn, number: 'second', reason: 'extend the term.' });
    expect(out.startsWith('SECOND AMENDMENT TO AGREEMENT\n')).toBe(true);
    expect(out).toContain('The Parties wish to amend the Agreement to extend the term.\n');
    expect(text({ ...filledIn, number: 'first' })).toContain('This First Amendment to Agreement');
    expect(text({ ...filledIn, number: 'third' })).toContain('This Third Amendment to Agreement');
  });

  it('leaves blanks and rejects bad answers', () => {
    const out = text(defaults);
    expect(out).toContain(
      'amends the ____________________ between the Parties dated ____________________',
    );
    expect(out).toContain(
      '   (a) ____________________\n   (b) ____________________\n   (c) ____________________',
    );
    expect(pdfProblems(buildAgreement(defaults))).toEqual([]);
    expect(() => buildAgreement({ ...filledIn, agreementDate: 'x' })).toThrow(ToolError);
    expect(() => buildAgreement({ ...filledIn, changes: 'x'.repeat(3001) })).toThrow(
      new ToolError('Changes is longer than 3000 characters.'),
    );
  });
});

describe('fuller amendment terms', () => {
  it('dates the changes and confirms authority', () => {
    const out = text({ ...filledIn, changesEffective: '2026-07-01', noWaiver: true });
    expect(out).toContain('with effect from July 1, 2026 (the “Change Date”)');
    expect(out).toContain('Authority and Confirmation');
    expect(out).toContain('does not waive any breach');
    expect(text({ ...filledIn, noWaiver: false })).not.toContain('No Waiver');
  });
});
