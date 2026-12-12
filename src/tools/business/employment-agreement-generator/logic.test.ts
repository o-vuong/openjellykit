import { describe, expect, it } from 'vitest';
import { agreementToText, pdfProblems } from '@/engines/agreement-document';
import { ToolError } from '@/lib/errors';
import { defaultValues } from '@/lib/fields';
import { buildAgreement, warnings } from './logic';
import { fields, type Options } from './options';

const defaults: Options = defaultValues(fields);
const filledIn: Options = {
  ...defaults,
  employer: 'Northwind Ltd',
  employerAddress: '1 Harbour Road, Bristol',
  employee: 'Ada Byron',
  startDate: '2026-04-01',
  jobTitle: 'Product Designer',
  location: 'the Employer’s Bristol office',
  pay: 'GBP 52,000 per year',
  governingLaw: 'England and Wales',
  signer: 'Sam Lee, People Lead',
};
const text = (values: Options) => agreementToText(buildAgreement(values));

describe('buildAgreement', () => {
  it('writes a permanent job with notice', () => {
    const out = text(filledIn);
    expect(out.startsWith('EMPLOYMENT AGREEMENT\n')).toBe(true);
    expect(out).toContain(
      'between Northwind Ltd, of 1 Harbour Road, Bristol (the “Employer”) and Ada Byron (the “Employee”). Employment under it starts on April 1, 2026',
    );
    expect(out).toContain('employs the Employee as Product Designer. The Employee shall carry out');
    expect(out).toContain('continues until either Party ends it');
    expect(out).toContain('The first 3 months of the employment are a probationary period');
    expect(out).toContain('Normal working hours are 40 hours a week');
    expect(out).toContain('shall pay the Employee GBP 52,000 per year, paid monthly, less tax');
    expect(out).toContain('paid vacation under the Employer’s policies');
    expect(out).toContain('giving the other 4 weeks’ written notice');
    expect(out).toContain(
      'During the probationary period, either Party may end the employment by giving 1 week’s written notice',
    );
    expect(out).toContain('Intellectual Property');
    expect(out).not.toContain('No Solicitation');
    expect(out).toContain('Employee: Ada Byron\nSignature: ____________________\nDate:');
  });

  it('follows the term, ending and optional clauses', () => {
    const out = text({
      ...filledIn,
      endDate: '2026-12-31',
      duties: 'Design features\nRun research',
      leave: '25 days of paid holiday per year',
      probationMonths: 0,
      ending: 'atWill',
      inventions: false,
      nonSolicit: true,
    });
    expect(out).toContain('ends on December 31, 2026 without the need for notice');
    expect(out).toContain(
      'The main duties of the position are:\n   (a) Design features\n   (b) Run research',
    );
    expect(out).toContain('entitled to 25 days of paid holiday per year, in addition');
    expect(out).not.toContain('Probationary Period');
    expect(out).toContain('The employment is at will.');
    expect(out).not.toContain('written notice, or any longer notice');
    expect(out).not.toContain('Intellectual Property');
    expect(out).toContain('No Solicitation of Staff');
    const clauses = buildAgreement(filledIn).blocks.filter((block) => block.kind === 'clause');
    expect(clauses.map((block) => block.number)).toEqual(clauses.map((_, index) => index + 1));
  });

  it('does not add a probation notice when the notice is already one week', () => {
    expect(text({ ...filledIn, noticeWeeks: 1 })).not.toContain(
      'During the probationary period, either',
    );
  });

  it('leaves blanks to fill in by hand', () => {
    const out = text(defaults);
    expect(out).toContain('between ____________________ (the “Employer”)');
    expect(out).toContain('employs the Employee as ____________________.');
    expect(pdfProblems(buildAgreement(defaults))).toEqual([]);
  });

  it.each([
    [{ endDate: 'x' }, '“x” is not a date. Write it as YYYY-MM-DD, or leave it empty.'],
    [{ hoursPerWeek: 0 }, 'Normal hours must be a whole number from 1 to 60.'],
    [{ noticeWeeks: 27 }, 'Notice period must be a whole number from 1 to 26.'],
    [{ duties: 'x'.repeat(1201) }, 'Main duties is longer than 1200 characters.'],
  ])('rejects %o', (input, message) => {
    expect(() => buildAgreement({ ...filledIn, ...input })).toThrow(new ToolError(message));
  });

  it('calls probation an introductory period when the employment is at will', () => {
    const out = text({ ...filledIn, ending: 'atWill', probationMonths: 3 });
    expect(out).toContain('The first 3 months of the employment are an introductory period');
    expect(out).toContain('The employment is at will during this period and after it');
    expect(out).not.toContain('The Employer may extend the period once');
  });
});

describe('United States terms', () => {
  it('leaves restraints out where the state voids them, and says so', () => {
    const values: Options = {
      ...filledIn,
      usState: 'CA',
      nonCompete: true,
      customerNonSolicit: true,
      inventions: true,
    };
    const out = text(values);
    expect(out).not.toContain('Non-Competition');
    expect(out).not.toContain('No Solicitation of Customers');
    expect(out).toContain('California Labor Code section 2870');
    expect(out).toContain('Form I-9');
    expect(warnings(values).join(' ')).toContain('non-compete agreement with a worker void');
    expect(warnings(values).join(' ')).toContain('solicit a former employer’s customers');
  });

  it('writes the non-compete elsewhere, with a caution', () => {
    const values: Options = {
      ...filledIn,
      usState: 'TX',
      nonCompete: true,
      nonCompeteMonths: 6,
      nonCompeteArea: 'within 50 miles of Austin, Texas',
    };
    expect(text(values)).toContain('For 6 months after the employment ends');
    expect(text(values)).toContain('within 50 miles of Austin, Texas');
    expect(warnings(values)).toEqual([expect.stringContaining('differ sharply between states')]);
  });

  it('states the overtime class, bonus and equity, and warns about Montana', () => {
    const out = text({
      ...filledIn,
      classification: 'exempt',
      bonus: 'an annual bonus of up to 10% of base salary',
      equity: 'an option to buy 10,000 shares of common stock',
    });
    expect(out).toContain('exempt from the overtime rules of the Fair Labor Standards Act');
    expect(out).toContain('eligible for an annual bonus of up to 10% of base salary');
    expect(out).toContain('granted an option to buy 10,000 shares of common stock');
    expect(warnings({ ...filledIn, usState: 'MT', ending: 'atWill' })).toEqual([
      expect.stringContaining('Montana does not allow at-will dismissal'),
    ]);
  });
});
