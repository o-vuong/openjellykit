import { describe, expect, it } from 'vitest';
import { agreementToText, pdfProblems } from '@/engines/agreement-document';
import { ToolError } from '@/lib/errors';
import { defaultValues } from '@/lib/fields';
import { buildAgreement, warnings } from './logic';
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

  it('says when the rent can rise for each kind of term', () => {
    expect(text({ ...filledIn, term: 'fixed' })).toContain(
      'The rent does not change before the end date above.',
    );
    const monthly = text({ ...filledIn, term: 'monthly' });
    expect(monthly).not.toContain('The rent does not change');
    expect(monthly).toContain(
      'The Landlord may increase the rent only by giving the Tenant at least one month’s written notice',
    );
  });

  it('makes notarization in a named place a condition, with a certificate for the notary', () => {
    const out = text({
      ...filledIn,
      notarize: true,
      notaryState: 'Texas',
      notaryCounty: 'Travis County',
    });
    expect(out).toContain(
      'Notarization\nThis Lease takes effect only when every signature on it has been acknowledged before a notary public in Travis County, Texas.',
    );
    expect(out).toContain('Notary’s Certificate\nPlace: Travis County, Texas');
    expect(out).toContain('Notary Public: ____________________');
    expect(out.trimEnd().endsWith('Seal:')).toBe(true);
    const blank = text({ ...filledIn, notarize: true });
    expect(blank).toContain('before a notary public in ____________________.');
    expect(text(filledIn)).not.toContain('notary');
    const clauses = buildAgreement({ ...filledIn, notarize: true }).blocks.filter(
      (block) => block.kind === 'clause',
    );
    expect(clauses.map((block) => block.number)).toEqual(clauses.map((_, index) => index + 1));
    expect(() => buildAgreement({ ...filledIn, notaryState: 'x'.repeat(201) })).toThrow(ToolError);
  });
});

describe('United States terms', () => {
  it('applies the state’s deposit and entry rules and warns about its caps', () => {
    const plain = { repairDeduct: false, assistanceAnimals: false, smartLock: false };
    const values: Options = {
      ...filledIn,
      ...plain,
      usState: 'NY',
      deposit: 'USD 3,000',
      lateFee: 'USD 100',
    };
    expect(text(values)).toContain(
      'within 14 days, as New York General Obligations Law section 7-108 requires',
    );
    expect(text({ ...filledIn, usState: 'WA' })).toContain('at least 48 hours’ written notice');
    expect(text({ ...filledIn, usState: 'MA', lateFee: 'USD 25' })).toContain(
      'not paid within 30 days of its due date',
    );
    expect(warnings(values)).toHaveLength(2);
    expect(warnings(values)[1]).toContain('$50 or five percent of the monthly rent');
    expect(warnings({ ...filledIn, ...plain, usState: 'NY' })).toEqual([]);
  });

  it('adds the lead warning, a guarantor who signs, and early termination', () => {
    const out = text({
      ...filledIn,
      leadPaint: true,
      guarantor: true,
      guarantorName: 'Lee Park',
      earlyTermination: true,
      earlyFee: 'two months’ rent',
      rentersInsurance: true,
      insuranceAmount: 'USD 100,000',
    });
    expect(out).toContain('Housing built before 1978 may contain lead-based paint.');
    expect(out).toContain('Lee Park (the “Guarantor”) guarantees');
    expect(out).toContain('Guarantor: Lee Park');
    expect(out).toContain('an early termination fee of two months’ rent');
    expect(out).toContain('personal liability cover of at least USD 100,000');
  });

  it('uses California’s own notary certificate', () => {
    const values: Options = { ...filledIn, usState: 'CA', notarize: true, notaryCounty: 'Alameda' };
    expect(text(values)).toContain(
      'I certify under PENALTY OF PERJURY under the laws of the State of California',
    );
    expect(text(values)).toContain('County of Alameda');
    expect(warnings(values).join(' ')).toContain('Civil Code section 1189');
  });
});

describe('animals, repairs and locks', () => {
  it('treats an assistance animal as no pet and charges nothing for it', () => {
    const out = text({ ...filledIn, pets: 'no' });
    expect(out).toContain('(each an “Assistance Animal”), is not a pet under this Lease');
    expect(out).toContain('shall not charge pet rent, a pet fee or an extra deposit');
    expect(out).toContain(
      'The number of complaints made about an animal is not by itself such a ground',
    );
    expect(text({ ...filledIn, assistanceAnimals: false })).not.toContain('Assistance Animals');
  });

  it('withdraws pet permission after repeated noise complaints, but never bans pets twice', () => {
    const out = text({ ...filledIn, pets: 'yes', petComplaints: 2, petRemovalDays: 14 });
    expect(out).toContain(
      'unreasonably interferes with a neighbor’s quiet enjoyment of their home',
    );
    expect(out).toContain(
      '2 or more written complaints about noise from the pet, made on different days, in any period of three months',
    );
    expect(out).toContain('within 14 days of the notice');
    expect(out).toContain(
      'shall not bring a new pet to the Property without the Landlord’s written consent',
    );
    expect(() => buildAgreement({ ...filledIn, pets: 'consent', petComplaints: 1 })).toThrow(
      ToolError,
    );
    expect(() => buildAgreement({ ...filledIn, pets: 'no', petComplaints: 2.5 })).not.toThrow();
    expect(() => buildAgreement({ ...filledIn, repairDeduct: false, repairDays: 0 })).not.toThrow();
    expect(text({ ...filledIn, pets: 'no' })).not.toContain('withdraw permission for a pet');
  });

  it('lets the tenant repair and deduct for habitability defects only', () => {
    const out = text({ ...filledIn, repairDays: 5, repairCap: 'USD 1,500' });
    expect(out).toContain('Habitability Repairs by the Tenant');
    expect(out).toContain('It does not apply to cosmetic work or improvements');
    expect(out).toContain('within 24 hours of the notice if the defect is an emergency');
    expect(out).toContain('within 5 days of the notice in any other case');
    expect(out).toContain('may not deduct more than USD 1,500 for one repair');
    expect(out).toContain('is not a failure to pay rent');
    expect(out).toContain('may not deduct the cost of any other repair');
    expect(out).toContain('If the Landlord objects but does not start or carry on with the repair');
    expect(out).toContain('a contractor who is not the Tenant, a member of the household');
    expect(text({ ...filledIn, repairCap: '' })).toContain(
      'more than one month’s rent for one repair',
    );
    expect(text({ ...filledIn, repairDeduct: false })).not.toContain('Habitability Defect');
  });

  it('allows a smart lock while keeping the landlord able to get in', () => {
    const out = text(filledIn);
    expect(out).toContain('Except as the Locks and Smart Locks clause allows');
    expect(out).toContain('a working means of entry that needs no app, account or fingerprint');
    expect(out).toContain('Holding a means of entry gives the Landlord no wider right to enter');
    const without = text({ ...filledIn, smartLock: false });
    expect(without).not.toContain('Smart Locks');
    expect(without).toContain('The Tenant shall not redecorate, change the locks');
  });

  it('says what the chosen state adds to each clause', () => {
    const texas = warnings({ ...filledIn, usState: 'TX' }).join(' ');
    expect(texas).toContain('Texas caps a deduction at one month’s rent or $500');
    expect(texas).toContain('Texas Property Code sections 92.153 and 92.163');
    expect(texas).toContain('Federal guidance on emotional support animals');
    expect(
      warnings({
        ...filledIn,
        usState: 'TX',
        repairDeduct: false,
        assistanceAnimals: false,
        smartLock: false,
      }),
    ).toEqual([expect.stringContaining('bold or underlined print')]);
    expect(text({ ...filledIn, usState: 'MA' })).toContain('at least 48 hours’ written notice');
  });
});
