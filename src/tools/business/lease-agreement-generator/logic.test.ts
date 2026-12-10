import { describe, expect, it } from 'vitest';
import { agreementToText, pdfProblems } from '@/engines/agreement-document';
import { ToolError } from '@/lib/errors';
import { defaultValues } from '@/lib/fields';
import { buildAgreement } from './logic';
import { fields, type Options } from './options';

const defaults: Options = defaultValues(fields);
const filledIn: Options = {
  ...defaults,
  landlord: 'Northwind Homes',
  landlordAddress: '1 Harbour Road, Bristol',
  tenant: 'Ada Byron and Sam Lee',
  property: 'Flat 2, 14 Quay Street, Bristol',
  startDate: '2026-04-01',
  endDate: '2027-03-31',
  rent: 'GBP 1,400',
  governingLaw: 'England and Wales',
};
const text = (values: Options) => agreementToText(buildAgreement(values));

describe('buildAgreement', () => {
  it('writes a fixed-term lease', () => {
    const out = text(filledIn);
    expect(out.startsWith('RESIDENTIAL LEASE AGREEMENT\n')).toBe(true);
    expect(out).toContain(
      'between Northwind Homes, of 1 Harbour Road, Bristol (the “Landlord”) and Ada Byron and Sam Lee (the “Tenant”)',
    );
    expect(out).toContain('the property at Flat 2, 14 Quay Street, Bristol (the “Property”).');
    expect(out).toContain('The Lease starts on April 1, 2026 and ends on March 31, 2027.');
    expect(out).toContain(
      'rent of GBP 1,400 per month, in advance, on or before the 1st day of each month',
    );
    expect(out).toContain('The Tenant shall arrange and pay for all utilities');
    expect(out).toContain(
      'without the Landlord’s written consent, which shall not be unreasonably withheld. This does not apply to an assistance animal',
    );
    expect(out).toContain('Smoking and vaping are not allowed');
    expect(out).toContain('Landlord: Northwind Homes\nSignature:');
    expect(out).toContain('Tenant: Ada Byron and Sam Lee\nSignature:');
    expect(out).not.toContain('Late Payment');
    expect(out).not.toContain('Security Deposit');
  });

  it('follows the options', () => {
    const out = text({
      ...filledIn,
      furnished: true,
      term: 'monthly',
      noticeDays: 60,
      dueDay: 22,
      lateFee: 'GBP 25',
      deposit: 'GBP 1,400',
      utilities: 'split',
      includedUtilities: 'Water\nBuilding insurance',
      pets: 'yes',
      smoking: true,
    });
    expect(out).toContain('listed in an inventory');
    expect(out).toContain(
      'runs from month to month. Either Party may end it by giving the other at least 60 days’ written notice',
    );
    expect(out).toContain('the 22nd day of each month');
    expect(out).toContain('a late fee of GBP 25, or any lower amount');
    expect(out).toContain('a security deposit of GBP 1,400 before moving in');
    expect(out).toContain(
      'The Landlord shall pay for the following:\n   (a) Water\n   (b) Building insurance',
    );
    expect(out).toContain('may keep ordinary domestic pets');
    expect(out).not.toContain('Smoking');
    const clauses = buildAgreement(filledIn).blocks.filter((block) => block.kind === 'clause');
    expect(clauses.map((block) => block.number)).toEqual(clauses.map((_, index) => index + 1));
  });

  it('writes ordinals and falls back when no utilities are listed', () => {
    for (const [day, word] of [
      [2, '2nd'],
      [3, '3rd'],
      [11, '11th'],
      [12, '12th'],
      [13, '13th'],
      [21, '21st'],
      [28, '28th'],
    ] as const) {
      expect(text({ ...filledIn, dueDay: day })).toContain(`the ${word} day of each month`);
    }
    expect(text({ ...filledIn, utilities: 'split' })).toContain(
      'The Tenant shall arrange and pay for all utilities',
    );
    expect(text({ ...filledIn, utilities: 'landlord' })).toContain(
      'The Landlord shall pay for the utilities',
    );
    expect(text({ ...filledIn, pets: 'no' })).toContain(
      'shall not keep pets at the Property. This',
    );
  });

  it('leaves blanks and rejects bad answers', () => {
    expect(text(defaults)).toContain('rent of ____________________ per month');
    expect(pdfProblems(buildAgreement(defaults))).toEqual([]);
    expect(() => buildAgreement({ ...filledIn, dueDay: 29 })).toThrow(
      new ToolError('Rent is due on day must be a whole number from 1 to 28.'),
    );
    expect(() => buildAgreement({ ...filledIn, endDate: 'x' })).toThrow(ToolError);
  });
});
