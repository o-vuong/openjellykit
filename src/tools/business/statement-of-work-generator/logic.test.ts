import { describe, expect, it } from 'vitest';
import { agreementToText, pdfProblems } from '@/engines/agreement-document';
import { ToolError } from '@/lib/errors';
import { defaultValues } from '@/lib/fields';
import { buildAgreement, warnings } from './logic';
import { fields, type Options } from './options';

const defaults: Options = defaultValues(fields);
const filledIn: Options = {
  ...defaults,
  masterAgreement: 'Master Services Agreement',
  masterDate: '2026-01-15',
  sowNumber: 'SOW-003',
  project: 'Online shop redesign.',
  client: 'Northwind Ltd',
  provider: 'Byron Studio',
  effectiveDate: '2026-03-02',
  endDate: '2026-05-04',
  scope: 'Audit the shop\nBuild the theme',
  deliverables: 'Audit report\nWorking theme',
  milestones: 'Audit report: 16 March 2026',
  fee: 'USD 12,000',
};
const text = (values: Options) => agreementToText(buildAgreement(values));

describe('buildAgreement', () => {
  it('writes a statement of work under a master agreement', () => {
    const out = text(filledIn);
    expect(out.startsWith('STATEMENT OF WORK SOW-003\n')).toBe(true);
    expect(out).toContain(
      'between Northwind Ltd (the “Client”) and Byron Studio (the “Provider”) under the Master Services Agreement between them dated January 15, 2026',
    );
    expect(out).toContain('1. Relationship to the Agreement');
    expect(out).toContain('for the Client: Online shop redesign (the “Project”).');
    expect(out).toContain('   (a) Audit the shop\n   (b) Build the theme');
    expect(out).toContain(
      'Work starts on March 2, 2026 and is expected to be complete by May 4, 2026.',
    );
    expect(out).toContain('a fixed fee of USD 12,000');
    expect(out).toContain('within 5 business days of receiving it');
    expect(out).not.toContain('Governing Law');
    expect(out).not.toContain('Out of Scope');
  });

  it('adds its own terms when it stands alone', () => {
    const out = text({ ...filledIn, basis: 'standalone', governingLaw: 'Ontario' });
    expect(out).not.toContain('Relationship to the Agreement');
    expect(out).toContain('governed by the laws of Ontario');
    expect(out).toContain('The Provider acts as an independent contractor.');
  });

  it('includes optional sections only when they have lines', () => {
    const out = text({
      ...filledIn,
      outOfScope: 'Photography',
      assumptions: 'One round of revisions',
      feeKind: 'time',
      fee: 'USD 110 per hour',
      acceptanceDays: 1,
    });
    expect(out).toContain('Out of Scope');
    expect(out).toContain('   (a) Photography');
    expect(out).toContain(
      'This SOW is based on the following assumptions:\n   (a) One round of revisions',
    );
    expect(out).toContain('for the time spent on the work in this SOW at USD 110 per hour');
    expect(out).toContain('within 1 business day of receiving it');
    const clauses = buildAgreement(filledIn).blocks.filter((block) => block.kind === 'clause');
    expect(clauses.map((block) => block.number)).toEqual(clauses.map((_, index) => index + 1));
  });

  it('leaves blanks to fill in by hand', () => {
    const out = text(defaults);
    expect(out.startsWith('STATEMENT OF WORK\n')).toBe(true);
    expect(out).toContain('under the ____________________ between them dated ____________________');
    expect(out).toContain('   (a) ____________________\n   (b) ____________________');
    expect(pdfProblems(buildAgreement(defaults))).toEqual([]);
  });

  it.each([
    [{ masterDate: 'x' }, '“x” is not a date. Write it as YYYY-MM-DD, or leave it empty.'],
    [{ scope: 'x'.repeat(2001) }, 'Scope of work is longer than 2000 characters.'],
    [{ sowNumber: 'x'.repeat(41) }, 'Statement of work number is longer than 40 characters.'],
    [
      { acceptanceDays: 0 },
      'Client reviews each deliverable within must be a whole number from 1 to 60.',
    ],
  ])('rejects %o', (input, message) => {
    expect(() => buildAgreement({ ...filledIn, ...input })).toThrow(new ToolError(message));
  });
});

describe('United States terms', () => {
  it('adds criteria, revisions, a warranty period and a cancellation right', () => {
    const out = text({
      ...filledIn,
      basis: 'standalone',
      acceptanceCriteria: 'Checkout completes on current browsers',
      revisionRounds: 2,
      warrantyDays: 30,
      cancelDays: 14,
      expenses: true,
      usState: 'NY',
      county: 'New York County',
    });
    expect(out).toContain('Checkout completes on current browsers');
    expect(out).toContain('2 rounds of revisions');
    expect(out).toContain('For 30 days after a Deliverable is accepted');
    expect(out).toContain('14 days’ written notice');
    expect(out).toContain('without a mark-up');
    expect(out).toContain('the laws of the State of New York');
  });

  it('says nothing about law or courts under a master agreement', () => {
    const values: Options = { ...filledIn, basis: 'master', usState: 'GA', juryWaiver: true };
    expect(text(values)).not.toContain('State of Georgia');
    expect(warnings(values)).toEqual([]);
  });
});
