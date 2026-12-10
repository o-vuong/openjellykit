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
  employee: 'Ada Byron',
  employeeAddress: '2 Quay Street, Bristol',
  letterDate: '2026-03-02',
  lastDay: '2026-03-31',
  signer: 'Sam Lee, People Lead',
};
const text = (values: Options) => agreementToText(buildAgreement(values));

describe('buildAgreement', () => {
  it('writes a plain notice with worked notice and the default property list', () => {
    const out = text(filledIn);
    expect(
      out.startsWith(
        'Northwind Ltd\n\nMarch 2, 2026\n\nAda Byron\n2 Quay Street, Bristol\n\nNOTICE OF TERMINATION OF EMPLOYMENT\n\nDear Ada Byron,',
      ),
    ).toBe(true);
    expect(out).toContain(
      'your employment with Northwind Ltd will end. Your last day of employment will be March 31, 2026.',
    );
    expect(out).not.toContain('The reason is');
    expect(out).toContain('You will continue to work, and to be paid as usual');
    expect(out).toContain(
      'on or before the date the law requires. It will include payment for leave',
    );
    expect(out).toContain(
      'on or before your last day:\n\nLaptop and charger\nAccess card and keys',
    );
    expect(out).toContain('Confidentiality.');
    expect(out).toContain('Received by: Ada Byron');
  });

  it('states the reason, details and the optional terms', () => {
    const out = text({
      ...filledIn,
      jobTitle: 'Product Designer',
      reason: 'performance',
      details: 'the written warnings of 12 January and 9 February 2026.',
      notice: 'paid',
      finalPayDate: '2026-04-05',
      leavePaid: false,
      severance: 'four weeks’ pay',
      benefitsEnd: 'Your health cover continues until 30 April 2026',
      property: '',
      confidentiality: false,
      contact: 'Sam Lee at people@northwind.example',
      acknowledgement: false,
    });
    expect(out).toContain('as Product Designer will end.');
    expect(out).toContain('your performance has not met the requirements of the role.');
    expect(out).toContain('This follows the written warnings of 12 January and 9 February 2026.');
    expect(out).toContain('You are not required to work your notice period.');
    expect(out).toContain('on April 5, 2026.\n');
    expect(out).toContain('You will also receive four weeks’ pay.');
    expect(out).toContain(
      'Benefits. Your health cover continues until 30 April 2026. We will send',
    );
    expect(out).toContain('please contact Sam Lee at people@northwind.example.');
    for (const absent of [
      'Company property',
      'Confidentiality.',
      'Received by',
      'accrued and not taken',
    ]) {
      expect(out).not.toContain(absent);
    }
  });

  it.each([
    ['redundancy', 'your position is being eliminated'],
    ['misconduct', 'The reason is your conduct'],
    ['probation', 'not successfully completed your probationary period'],
    ['fixedTerm', 'will not be renewed'],
  ] as const)('writes the %s reason', (reason, wording) => {
    expect(text({ ...filledIn, reason })).toContain(wording);
  });

  it('keeps details out when no reason is stated, and ends without notice when asked', () => {
    const out = text({ ...filledIn, details: 'a private matter', notice: 'none' });
    expect(out).not.toContain('This follows');
    expect(out).toContain('Your employment ends without notice.');
  });

  it('leaves blanks and rejects bad answers', () => {
    expect(text(defaults)).toContain('Dear ____________________,');
    expect(pdfProblems(buildAgreement(defaults))).toEqual([]);
    expect(() => buildAgreement({ ...filledIn, lastDay: 'Friday' })).toThrow(
      new ToolError('“Friday” is not a date. Write it as YYYY-MM-DD, or leave it empty.'),
    );
    expect(() => buildAgreement({ ...filledIn, details: 'x'.repeat(1201) })).toThrow(
      new ToolError('Details is longer than 1200 characters.'),
    );
  });
});
