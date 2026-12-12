import { describe, expect, it } from 'vitest';
import { agreementToText, pdfProblems } from '@/engines/agreement-document';
import { ToolError } from '@/lib/errors';
import { defaultValues } from '@/lib/fields';
import { buildAgreement, rateText, warnings } from './logic';
import { fields, type Options } from './options';

const defaults: Options = defaultValues(fields);
const filledIn: Options = {
  ...defaults,
  borrower: 'Ada Byron',
  borrowerAddress: '2 Quay Street, Bristol',
  lender: 'Sam Lee',
  noteDate: '2026-03-02',
  principal: 'USD 10,000',
  dueDate: '2027-03-02',
  governingLaw: 'the State of New York',
};
const text = (values: Options) => agreementToText(buildAgreement(values));

describe('buildAgreement', () => {
  it('writes an interest-free note repaid in one payment', () => {
    const out = text(filledIn);
    expect(out.startsWith('PROMISSORY NOTE\n')).toBe(true);
    expect(out).toContain(
      'On March 2, 2026, for value received, Ada Byron, of 2 Quay Street, Bristol (the “Borrower”) promises to pay Sam Lee (the “Lender”) the principal sum of USD 10,000',
    );
    expect(out).toContain('No interest is charged on the Principal.');
    expect(out).toContain('in one payment on March 2, 2027 (the “Due Date”).');
    expect(out).toContain('not made within 10 days of the date it is due');
    expect(out).toContain('This Note is unsecured.');
    expect(out).toContain('governed by the laws of the State of New York.');
    expect(out).toContain('Borrower: Ada Byron\nSignature:');
    expect(out).not.toContain('Lender: Sam Lee\nSignature');
  });

  it('follows the interest, repayment, security and signature choices', () => {
    const installments = text({
      ...filledIn,
      interestRate: 5.5,
      repayment: 'installments',
      installment: 'USD 450',
      firstPayment: '2026-04-01',
      graceDays: 0,
      collateral: 'the Borrower’s 2019 Honda Civic.',
      lenderSigns: true,
    });
    expect(installments).toContain('simple interest at 5.5% a year');
    expect(installments).toContain(
      'installments of USD 450 each month, the first on April 1, 2026',
    );
    expect(installments).toContain('is due on March 2, 2027 (the “Due Date”)');
    expect(installments).toContain('not made on the date it is due');
    expect(installments).toContain('secured by the Borrower’s 2019 Honda Civic (the “Collateral”)');
    expect(installments).toContain('Lender: Sam Lee\nSignature');
    const demand = text({ ...filledIn, repayment: 'demand', demandDays: 1 });
    expect(demand).toContain('within 1 day of the Lender’s written demand');
    expect(demand).not.toContain('Due Date');
  });

  it('writes rates without trailing zeros', () => {
    expect(rateText(5)).toBe('5');
    expect(rateText(4.25)).toBe('4.25');
    expect(rateText(7.5)).toBe('7.5');
    expect(rateText(3.14159)).toBe('3.14');
  });

  it('leaves blanks and rejects bad answers', () => {
    expect(text(defaults)).toContain('the principal sum of ____________________');
    expect(pdfProblems(buildAgreement(defaults))).toEqual([]);
    for (const interestRate of [-1, 101, Number.NaN]) {
      expect(() => buildAgreement({ ...filledIn, interestRate })).toThrow(
        new ToolError('Enter an interest rate from 0 to 100 percent a year.'),
      );
    }
    expect(() => buildAgreement({ ...filledIn, dueDate: 'x' })).toThrow(ToolError);
    expect(() => buildAgreement({ ...filledIn, graceDays: 61 })).toThrow(ToolError);
  });

  it('makes notarization in a named place a condition, with a certificate for the notary', () => {
    const out = text({
      ...filledIn,
      notarize: true,
      notaryState: 'Texas',
      notaryCounty: 'Travis County',
    });
    expect(out).toContain(
      'Notarization\nThis Note takes effect only when every signature on it has been acknowledged before a notary public in Travis County, Texas.',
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
  it('adds late charges, default interest and a security interest under the UCC', () => {
    const out = text({
      ...filledIn,
      usState: 'TX',
      county: 'Travis County',
      lateCharge: 5,
      defaultRate: 12,
      collateral: 'a 2019 Honda Civic',
      guarantor: true,
      guarantorName: 'Lee Park',
    });
    expect(out).toContain('a late charge of 5% of that payment');
    expect(out).toContain('bears interest at 12% a year instead of the rate above');
    expect(out).toContain('Uniform Commercial Code as in force in the State of Texas');
    expect(out).toContain('This is a guaranty of payment, not only of collection');
    expect(out).toContain('Guarantor: Lee Park');
    expect(out).toContain('Travis County, Texas');
    expect(() => buildAgreement({ ...filledIn, lateCharge: 11 })).toThrow(ToolError);
  });

  it('warns when the rate is above the state’s general ceiling', () => {
    expect(warnings({ ...filledIn, usState: 'CA', interestRate: 12 })).toEqual([
      expect.stringContaining('above 10% a year'),
    ]);
    expect(warnings({ ...filledIn, usState: 'CA', interestRate: 5, defaultRate: 15 })).toHaveLength(
      1,
    );
    expect(warnings({ ...filledIn, usState: 'CA', interestRate: 5 })).toEqual([]);
    expect(warnings({ ...filledIn, interestRate: 50 })).toEqual([]);
  });
});
