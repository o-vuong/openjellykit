import { describe, expect, it } from 'vitest';
import { agreementToText, pdfProblems } from '@/engines/agreement-document';
import { ToolError } from '@/lib/errors';
import { defaultValues } from '@/lib/fields';
import { buildAgreement } from './logic';
import { fields, type Options } from './options';

const defaults: Options = defaultValues(fields);
const filledIn: Options = {
  ...defaults,
  employer: 'Northwind Ltd',
  employerAddress: '1 Harbour Road, Bristol',
  candidate: 'Ada Byron',
  letterDate: '2026-03-02',
  jobTitle: 'Product Designer',
  startDate: '2026-04-01',
  manager: 'the Head of Design',
  location: 'our Bristol office',
  pay: 'GBP 52,000 per year.',
  signer: 'Sam Lee, People Lead',
};
const text = (values: Options) => agreementToText(buildAgreement(values));

describe('buildAgreement', () => {
  it('writes the offer with the role, start, pay and conditions', () => {
    const out = text(filledIn);
    expect(
      out.startsWith(
        'Northwind Ltd\n1 Harbour Road, Bristol\n\nMarch 2, 2026\n\nAda Byron\n\nOFFER OF EMPLOYMENT\n\nDear Ada Byron,',
      ),
    ).toBe(true);
    expect(out).toContain('the full-time position of Product Designer at Northwind Ltd');
    expect(out).toContain(
      'Your first day will be April 1, 2026. You will report to the Head of Design and work from our Bristol office.',
    );
    expect(out).toContain(
      'You will be paid GBP 52,000 per year, before tax and other deductions required by law, monthly.',
    );
    expect(out).toContain('proof that you have the right to work');
    expect(out).toContain('To accept, please sign and return a copy of this letter.\n');
    expect(out).toContain(
      'For Northwind Ltd\nSignature: ____________________\nName and title: Sam Lee, People Lead',
    );
    expect(out).toContain('Accepted by: Ada Byron\nSignature: ____________________\nDate:');
    for (const absent of ['Bonus.', 'Leave.', 'Benefits.', 'Probation.', 'At-will']) {
      expect(out).not.toContain(absent);
    }
  });

  it('adds the optional paragraphs', () => {
    const out = text({
      ...filledIn,
      hours: 'part',
      payFrequency: 'biweekly',
      bonus: 'an annual bonus of up to 10% of salary',
      leave: '25 days of paid holiday per year',
      benefits: 'Health insurance\n- Pension',
      probationMonths: 1,
      atWill: true,
      rightToWork: false,
      backgroundCheck: true,
      references: true,
      acceptBy: '2026-03-16',
    });
    expect(out).toContain('the part-time position');
    expect(out).toContain('every two weeks.');
    expect(out).toContain('eligible for an annual bonus of up to 10% of salary,');
    expect(out).toContain('entitled to 25 days of paid holiday per year,');
    expect(out).toContain('under the terms of each plan:\n\nHealth insurance\nPension');
    expect(out).toContain('The first 1 month of your employment will be a probationary period');
    expect(out).toContain('Your employment with Northwind Ltd is at will.');
    expect(out).not.toContain('right to work');
    expect(out).toContain('a background check');
    expect(out).toContain('by March 16, 2026. After that date the offer lapses.');
  });

  it('leaves blanks to fill in by hand', () => {
    const out = text(defaults);
    expect(out).toContain('Dear ____________________,');
    expect(out).toContain('You will be paid ____________________, before tax');
    expect(pdfProblems(buildAgreement(defaults))).toEqual([]);
  });

  it.each([
    [{ startDate: 'April' }, '“April” is not a date. Write it as YYYY-MM-DD, or leave it empty.'],
    [{ pay: 'x'.repeat(201) }, 'Pay is longer than 200 characters.'],
    [{ probationMonths: 13 }, 'Probationary period must be a whole number from 0 to 12.'],
  ])('rejects %o', (input, message) => {
    expect(() => buildAgreement({ ...filledIn, ...input })).toThrow(new ToolError(message));
  });
});
