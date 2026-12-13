import { describe, expect, it } from 'vitest';
import { agreementToText, pdfProblems } from '@/engines/agreement-document';
import { ToolError } from '@/lib/errors';
import { defaultValues } from '@/lib/fields';
import { buildAgreement, level, money, moneyWords, rateText, schedule, warnings } from './logic';
import { fields, type Options } from './options';

const defaults: Options = defaultValues(fields);
const filledIn: Options = {
  ...defaults,
  lender: 'Sam Lee',
  lenderAddress: '1 Harbour Road, Boston',
  borrower: 'Ada Byron',
  borrowerAddress: '2 Quay Street, Bristol',
  agreementDate: '2026-03-02',
  amount: 10_000,
  interestRate: 6,
  termMonths: 36,
  firstPayment: '2026-04-01',
  governingLaw: 'the State of New York',
};
const text = (values: Options) => agreementToText(buildAgreement(values));
const sum = (values: number[]) => Math.round(values.reduce((a, b) => a + b, 0) * 100) / 100;

describe('schedule', () => {
  it('works out the standard level payment and clears the loan exactly', () => {
    expect(level(10_000, 6, 36)).toBe(304.22);
    expect(level(200_000, 6.5, 360)).toBe(1264.14);
    expect(level(1200, 0, 12)).toBe(100);
    const rows = schedule(10_000, 6, 36, 'amortizing', { year: 2026, month: 1, day: 31 });
    expect(rows).toHaveLength(36);
    expect(rows[0]).toMatchObject({ payment: 304.22, interest: 50, principal: 254.22 });
    expect(rows[1]?.due).toEqual({ year: 2026, month: 2, day: 28 });
    expect(rows[2]?.due).toEqual({ year: 2026, month: 3, day: 31 });
    expect(rows.at(-1)?.balance).toBe(0);
    expect(sum(rows.map((row) => row.principal))).toBe(10_000);
    for (const row of rows.slice(0, -1)) expect(row.payment).toBe(304.22);
    for (const row of rows) expect(row.payment).toBe(sum([row.interest, row.principal]));
  });

  it('pays interest only until the last month', () => {
    const rows = schedule(12_000, 5, 12, 'interestOnly', null);
    expect(rows).toHaveLength(12);
    expect(rows[0]).toMatchObject({ payment: 50, principal: 0, balance: 12_000, due: null });
    expect(rows.at(-1)).toMatchObject({ payment: 12_050, principal: 12_000, balance: 0 });
  });

  it('survives high rates over long terms', () => {
    const rows = schedule(1_000_000, 100, 480, 'amortizing', null);
    expect(rows.at(-1)?.balance).toBe(0);
    expect(rows.every((row) => Number.isFinite(row.payment))).toBe(true);
  });
});

describe('formatting', () => {
  it('writes amounts in figures and words', () => {
    expect(money(10_000, 'USD')).toBe('USD 10,000.00');
    expect(money(1234.5, '')).toBe('1,234.50');
    expect(moneyWords(10_000)).toBe('ten thousand and 00/100');
    expect(moneyWords(1234.56)).toBe('one thousand two hundred thirty-four and 56/100');
    expect(rateText(4.25)).toBe('4.25');
  });
});

describe('buildAgreement', () => {
  it('writes an amortizing loan that opens straight into its clauses, with its two schedules', () => {
    const out = text(filledIn);
    expect(out.startsWith('LOAN AGREEMENT\n')).toBe(true);
    expect(out).toContain(
      'made on March 2, 2026 (the “Effective Date”) between Sam Lee, of 1 Harbour Road, Boston (the “Lender”) and Ada Byron, of 2 Quay Street, Bristol (the “Borrower”), each a “Party” and together the “Parties”.',
    );
    expect(out).toMatch(/”\.\n\n1\. The Loan\n/u);
    expect(out).toContain(
      'The Lender shall lend the Borrower USD 10,000.00 (ten thousand and 00/100 USD) (the “Loan”).',
    );
    expect(out).toContain(
      'in 36 equal monthly installments of USD 304.22 each, the first on April 1, 2026',
    );
    expect(out).toContain('the last on March 1, 2029 (the “Maturity Date”)');
    expect(out).toContain('360-day year of twelve 30-day months');
    expect(out).toContain('without a fee');
    expect(out).toContain('shortens the term');
    expect(out).toContain('The Loan is unsecured.');
    expect(out).toContain(
      '(a) the Borrower does not make a payment within 10 days after it is due;',
    );
    expect(out).toContain('within 15 days after the Lender’s written notice');
    expect(out).toContain('governed by the laws of the State of New York');
    expect(out).toContain('Lender: Sam Lee\nSignature');
    expect(out).toContain('Borrower: Ada Byron\nSignature');
    expect(out).toContain('SCHEDULE A: SUMMARY OF KEY TERMS');
    expect(out).toMatch(/^Monthly installment +USD 304\.22$/mu);
    expect(out).toMatch(/^Maturity Date +March 1, 2029$/mu);
    expect(out).toContain('SCHEDULE B: PAYMENT SCHEDULE');
    expect(out).toContain('Schedule B sets out each payment');
    expect(out).toContain('Amounts are in USD, rounded to the cent.');
    expect(out).toMatch(/\n +1 +Apr 1, 2026 +304\.22 +50\.00 +254\.22 +9,745\.78\n/u);
    expect(out).toMatch(/\n +Total +10,951\.\d\d +951\.\d\d +10,000\.00\n/u);
    expect(out).toContain('Repayment in Full\nWhen everything owed');
    expect(out).toContain('give the Borrower a statement of the balance');
    expect(out).toMatch(/\n 36 {2}Mar 1, 2029 +[\d,.]+ +[\d.]+ +[\d,.]+ +0\.00\n/u);
    expect(pdfProblems(buildAgreement(filledIn))).toEqual([]);
  });

  it('numbers clauses in order and leaves out the schedule when asked', () => {
    const agreement = buildAgreement({ ...filledIn, schedule: false });
    const clauses = agreement.blocks.filter((block) => block.kind === 'clause');
    expect(clauses.map((block) => block.number)).toEqual(clauses.map((_, index) => index + 1));
    expect(agreementToText(agreement)).not.toContain('Payment Schedule');
    const bare = text({ ...filledIn, schedule: false, summary: false });
    expect(bare).not.toContain('Schedule A');
    expect(bare).toContain('that could materially affect its ability to repay the Loan.\n');
  });

  it('follows each way of repaying', () => {
    const interestOnly = text({ ...filledIn, repayment: 'interestOnly', termMonths: 12 });
    expect(interestOnly).toContain('USD 50.00 a month while the full principal is outstanding');
    expect(interestOnly).toContain('which is the last of 12 monthly Payment Dates');
    expect(interestOnly).toContain('Schedule B sets out each payment');
    const lump = text({ ...filledIn, repayment: 'lump', maturityDate: '2027-03-02' });
    expect(lump).toContain('in one payment on March 2, 2027 (the “Maturity Date”)');
    expect(lump).toContain('actual number of days elapsed in a year of 365 days');
    expect(lump).not.toContain('Payment Schedule');
    expect(lump).toMatch(/^Maturity Date +March 2, 2027$/mu);
    const demand = text({ ...filledIn, repayment: 'demand', demandDays: 1 });
    expect(demand).toContain('within 1 day after the Lender’s written demand');
    expect(demand).not.toContain('Maturity Date');
  });

  it('adds the optional terms', () => {
    const out = text({
      ...filledIn,
      lenderSigner: 'Sam Lee, Director',
      purpose: 'buying a delivery van.',
      advance: 'date',
      advanceDate: '2026-03-09',
      advanceMethod: 'by bank transfer',
      prepayment: 'fee',
      prepaymentFee: 2,
      lateCharge: 5,
      defaultRate: 12,
      graceDays: 0,
      cureDays: 0,
      collateral: 'a 2019 Honda Civic',
      guarantor: true,
      guarantorName: 'Lee Park',
      reporting: true,
      usState: 'TX',
      county: 'Travis County',
      disputes: 'arbitration',
      attorneyFees: true,
    });
    expect(out).toContain('The Borrower shall use the Loan only for buying a delivery van.');
    expect(out).toContain('on March 9, 2026, by bank transfer.');
    expect(out).toContain('signed by the Guarantor and any document needed');
    expect(out).toContain('a fee of 2% of the principal repaid early');
    expect(out).toContain('a late charge of 5% of that payment');
    expect(out).toContain('No late charge is due on the final payment of principal');
    expect(out).toContain('release its security interest in the Collateral');
    expect(out).toContain('confirm to the Guarantor that the guaranty has ended');
    expect(out).toContain('bears interest at 12% a year instead of the rate above');
    expect(out).toContain('does not make a payment on the day it is due');
    expect(out).toContain('the Borrower breaks any other term of this Agreement;');
    expect(out).toContain('Uniform Commercial Code as in force in the State of Texas');
    expect(out).toContain('name the Lender as loss payee');
    expect(out).toContain('the Guarantor dies, becomes insolvent');
    expect(out).toContain('This is a guaranty of payment, not only of collection');
    expect(out).toContain('within 30 days of a written request');
    expect(out).toContain('Name and title: Sam Lee, Director');
    expect(out).toContain('Guarantor: Lee Park\nSignature');
    expect(out).toContain('Travis County, Texas');
  });

  it('charges a loan fee and shows it in the summary', () => {
    const out = text({ ...filledIn, loanFee: 1.5 });
    expect(out).toContain('a loan fee of 1.5% of the Loan (USD 150.00)');
    expect(out).toMatch(
      /^Loan fee +1\.5% of the Loan \(USD 150\.00\), deducted from the payout$/mu,
    );
    expect(() => buildAgreement({ ...filledIn, loanFee: 11 })).toThrow(ToolError);
    expect(warnings({ ...filledIn, usState: 'CA', interestRate: 8, loanFee: 2 })).toEqual([
      expect.stringContaining('A loan fee can count as interest'),
    ]);
  });

  it('writes an interest-free loan without interest figures', () => {
    const out = text({ ...filledIn, interestRate: 0 });
    expect(out).toContain('No interest is charged on the Loan');
    expect(out).toContain('installments of USD 277.78 each');
    expect(out).toContain('the last will be USD 277.70');
    expect(out).not.toContain('Total interest');
  });

  it('leaves blanks and rejects bad answers', () => {
    const out = text(defaults);
    expect(out).toContain('The Lender shall lend the Borrower ____________________ (the “Loan”).');
    expect(out).not.toContain('Payment Schedule');
    expect(pdfProblems(buildAgreement(defaults))).toEqual([]);
    for (const interestRate of [-1, 101, Number.NaN]) {
      expect(() => buildAgreement({ ...filledIn, interestRate })).toThrow(
        new ToolError('Enter an interest rate from 0 to 100 percent a year.'),
      );
    }
    expect(() => buildAgreement({ ...filledIn, amount: -1 })).toThrow(ToolError);
    expect(() => buildAgreement({ ...filledIn, termMonths: 481 })).toThrow(ToolError);
    expect(() => buildAgreement({ ...filledIn, termMonths: 1.5 })).toThrow(ToolError);
    expect(() => buildAgreement({ ...filledIn, firstPayment: 'x' })).toThrow(ToolError);
    expect(() => buildAgreement({ ...filledIn, prepaymentFee: 11 })).toThrow(ToolError);
    expect(() => buildAgreement({ ...filledIn, currency: 'x'.repeat(13) })).toThrow(ToolError);
  });

  it('adds a notary certificate when notarization is required', () => {
    const out = text({ ...filledIn, notarize: true, notaryState: 'Texas' });
    expect(out).toContain('This Agreement takes effect only when every signature');
    expect(out).toContain('Notary Public: ____________________');
  });
});

describe('warnings', () => {
  it('flags a rate above the state’s general ceiling', () => {
    expect(warnings({ ...filledIn, usState: 'CA', interestRate: 12 })).toEqual([
      expect.stringContaining('above 10% a year'),
    ]);
    expect(warnings({ ...filledIn, usState: 'CA', interestRate: 5, defaultRate: 15 })).toHaveLength(
      1,
    );
    expect(warnings({ ...filledIn, usState: 'CA', interestRate: 5 })).toEqual([]);
    expect(warnings({ ...filledIn, interestRate: 50 })).toEqual([]);
  });

  it('points out an interest-free loan repaid as interest only', () => {
    expect(warnings({ ...filledIn, repayment: 'interestOnly', interestRate: 0 })).toHaveLength(1);
  });
});
