import { describe, expect, it } from 'vitest';
import { agreementToText, pdfProblems } from '@/engines/agreement-document';
import { ToolError } from '@/lib/errors';
import { defaultValues } from '@/lib/fields';
import { buildAgreement, rateText } from './logic';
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
    const instalments = text({
      ...filledIn,
      interestRate: 5.5,
      repayment: 'installments',
      installment: 'USD 450',
      firstPayment: '2026-04-01',
      graceDays: 0,
      collateral: 'the Borrower’s 2019 Honda Civic.',
      lenderSigns: true,
    });
    expect(instalments).toContain('simple interest at 5.5% a year');
    expect(instalments).toContain('instalments of USD 450 each month, the first on April 1, 2026');
    expect(instalments).toContain('is due on March 2, 2027 (the “Due Date”)');
    expect(instalments).toContain('not made on the date it is due');
    expect(instalments).toContain('secured by the Borrower’s 2019 Honda Civic (the “Collateral”)');
    expect(instalments).toContain('Lender: Sam Lee\nSignature');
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
});
