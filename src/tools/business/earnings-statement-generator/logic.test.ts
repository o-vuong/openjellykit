import { PDFDocument } from 'pdf-lib';
import { describe, expect, it } from 'vitest';
import { ToolError } from '@/lib/errors';
import { defaultValues } from '@/lib/fields';
import {
  MAX_DEDUCTIONS,
  MAX_EARNINGS,
  assertWritable,
  buildStatement,
  fileStem,
  firstDeductions,
  firstEarnings,
  formatHours,
  formatPercent,
  formatRate,
  payFor,
  sampleDeductions,
  sampleEarnings,
  statementCsv,
  statementView,
  type DeductionRow,
  type EarningRow,
  type Statement,
} from './logic';
import { fields, type Options } from './options';
import { buildStatementPdf } from './pdf';
import { s } from './strings';

const options: Options = {
  ...defaultValues(fields),
  employer: 'Northwind Ltd',
  employerAddress: '100 Example Street\nSpringfield, EX 00000',
  employee: 'Sam Lee',
};

let next = 0;
const id = () => String((next += 1));
const earning = (patch: Partial<EarningRow>): EarningRow => ({
  id: id(),
  description: 'Regular wages',
  hours: '',
  rate: '',
  amount: '',
  yearToDate: '',
  ...patch,
});
const deduction = (patch: Partial<DeductionRow>): DeductionRow => ({
  id: id(),
  label: 'Deduction',
  percent: '',
  amount: '',
  yearToDate: '',
  ...patch,
});

function build(
  earnings: EarningRow[],
  deductions: DeductionRow[] = [],
  patch: Partial<Options> = {},
): Statement {
  const statement = buildStatement({ ...options, ...patch }, earnings, deductions);
  if (!statement) throw new Error('expected a statement');
  return statement;
}

function message(work: () => unknown): string {
  try {
    work();
  } catch (error) {
    expect(error).toBeInstanceOf(ToolError);
    return (error as ToolError).message;
  }
  throw new Error('expected a ToolError');
}

describe('gross to net', () => {
  it('works the worked example out to the cent', () => {
    const statement = build(
      [earning({ hours: '30', rate: '16.90' })],
      [
        deduction({ label: 'Social Security', percent: '6.2' }),
        deduction({ label: 'Medicare', percent: '1.45' }),
        deduction({ label: 'State disability insurance', percent: '1.3' }),
      ],
    );
    expect(statement.gross).toBe(50700n);
    expect(statement.totalHours).toBe(30000n);
    expect(statement.deductions.map((line) => line.amount)).toEqual([3143n, 735n, 659n]);
    expect(statement.totalDeductions).toBe(4537n);
    expect(statement.net).toBe(46163n);
    expect(statement.deductions.map((line) => line.label)).toEqual([
      'Social Security (6.2%)',
      'Medicare (1.45%)',
      'State disability insurance (1.3%)',
    ]);
  });

  it('rounds halves away from zero, once', () => {
    // 0.5 h at 0.01 is half a cent; 37.125 h at 22.875 is 849.234375.
    expect(payFor(500n, 100n, 2)).toBe(1n);
    expect(build([earning({ hours: '37.125', rate: '22.875' })]).gross).toBe(84923n);
    // 2.5% of 0.20 is half a cent; 2.4% of 0.20 is under half.
    const half = build(
      [earning({ amount: '0.20' })],
      [deduction({ percent: '2.5' }), deduction({ percent: '2.4' })],
    );
    expect(half.deductions.map((line) => line.amount)).toEqual([1n, 0n]);
  });

  it('adds exactly: ten rows of 0.10 are 1.00', () => {
    const rows = Array.from({ length: 10 }, () => earning({ amount: '0.10' }));
    expect(build(rows).gross).toBe(100n);
  });

  it('takes an amount alone, and hours or a rate shown beside a typed amount', () => {
    const statement = build([
      earning({ description: 'Salary', amount: '2,500.00' }),
      earning({ description: 'Salaried hours', hours: '80', amount: '100' }),
      earning({ description: '  ', amount: '5' }),
    ]);
    expect(statement.gross).toBe(260500n);
    expect(statement.totalHours).toBe(80000n);
    expect(statement.earnings[1]).toMatchObject({ hours: 80000n, rate: null, amount: 10000n });
    expect(statement.earnings[2]?.label).toBe('Earnings');
  });

  it('accepts a typed amount that equals hours times rate', () => {
    expect(build([earning({ hours: '30', rate: '16.90', amount: '507.00' })]).gross).toBe(50700n);
  });

  it('has no total hours when no row gives hours', () => {
    expect(build([earning({ amount: '100' })]).totalHours).toBeNull();
  });

  it('shows a typed zero deduction and leaves an empty one off', () => {
    const statement = build(
      [earning({ amount: '100' })],
      [
        deduction({ label: 'Federal income tax', amount: '0' }),
        deduction({ label: 'State income tax' }),
        deduction({ label: '', percent: '0' }),
      ],
    );
    expect(statement.deductions.map((line) => [line.label, line.amount])).toEqual([
      ['Federal income tax', 0n],
      ['Deduction (0%)', 0n],
    ]);
    expect(statementView(statement, options).deductions[0]?.amount).toBe('0.00');
  });

  it('lets deductions take all of gross pay but no more', () => {
    expect(build([earning({ amount: '100' })], [deduction({ percent: '100' })]).net).toBe(0n);
    expect(
      message(() => build([earning({ amount: '100' })], [deduction({ amount: '100.01' })])),
    ).toBe('Deductions of 100.01 are more than gross pay of 100.00. Net pay cannot be below zero.');
  });
});

describe('rows that are skipped', () => {
  it('is nothing yet when no earnings row has a figure', () => {
    expect(buildStatement(options, [], [])).toBeNull();
    expect(buildStatement(options, firstEarnings(id), firstDeductions(id))).toBeNull();
    expect(buildStatement(options, [earning({ description: 'Bonus' })], [])).toBeNull();
    // With no earnings, nothing else is looked at: a half-typed form is not a mistake.
    expect(
      buildStatement(
        { ...options, payDate: '2026-1' },
        [earning({ hours: ' ' })],
        [deduction({ amount: '50' })],
      ),
    ).toBeNull();
  });

  it('skips blank rows but keeps the numbers people see in messages', () => {
    const rows = [earning({}), earning({ amount: '100' }), earning({ hours: '5' })];
    expect(message(() => build(rows))).toBe(
      'Earnings row 3: hours need a rate per hour, or type the amount.',
    );
    expect(build(rows.slice(0, 2)).earnings).toHaveLength(1);
  });

  it('starts with one wages row and the usual deductions', () => {
    expect(firstEarnings(id).map((row) => row.description)).toEqual(['Regular wages']);
    expect(firstDeductions(id).map((row) => [row.label, row.percent])).toEqual([
      ['Social Security', '6.2'],
      ['Medicare', '1.45'],
      ['State disability insurance', ''],
      ['Federal income tax', ''],
      ['State income tax', ''],
    ]);
  });
});

describe('mistakes, each named with its row', () => {
  const pay = [earning({ amount: '1000' })];

  it.each([
    [[earning({ hours: '5' })], 'Earnings row 1: hours need a rate per hour, or type the amount.'],
    [
      [earning({ amount: '1' }), earning({ rate: '20' })],
      'Earnings row 2: a rate per hour needs hours, or type the amount.',
    ],
    [
      [earning({ hours: '30', rate: '16.90', amount: '500' })],
      'Earnings row 1: the amount 500.00 is not hours times rate, which is 507.00. Clear the amount, or clear the hours and rate.',
    ],
    [
      [earning({ hours: 'forty', rate: '10' })],
      'Earnings row 1: “forty” is not a number of hours.',
    ],
    [
      [earning({ hours: '1.2345', rate: '10' })],
      'Earnings row 1: “1.2345” is not a number of hours.',
    ],
    [[earning({ hours: '-8', rate: '10' })], 'Earnings row 1: “-8” is not a number of hours.'],
    [[earning({ hours: '8', rate: 'ten' })], 'Earnings row 1: “ten” is not a rate per hour.'],
    [
      [earning({ hours: '8', rate: '10.12345' })],
      'Earnings row 1: “10.12345” is not a rate per hour.',
    ],
    [
      [earning({ hours: '8', rate: '-10' })],
      'Earnings row 1: “-10” is below zero. Amounts on a statement are zero or more.',
    ],
    [[earning({ amount: 'abc' })], 'Earnings row 1: “abc” is not an amount.'],
    [[earning({ amount: '10.005' })], 'Earnings row 1: “10.005” has more than 2 decimal places.'],
    [
      [earning({ amount: '-5' })],
      'Earnings row 1: “-5” is below zero. Amounts on a statement are zero or more.',
    ],
    [
      [earning({ amount: '500', yearToDate: '499.99' })],
      'Earnings row 1: year to date 499.99 is less than this period’s 500.00. Year to date includes this period.',
    ],
  ])('earnings %#', (rows, expected) => {
    expect(message(() => build(rows))).toBe(expected);
  });

  it.each([
    [deduction({ percent: '6.2', amount: '62' }), 'give a percent or an amount, not both.'],
    [deduction({ percent: '101' }), '“101” is not a percentage.'],
    [deduction({ percent: 'six' }), '“six” is not a percentage.'],
    [deduction({ amount: 'lots' }), '“lots” is not an amount.'],
    [deduction({ amount: '-1' }), '“-1” is below zero. Amounts on a statement are zero or more.'],
    [
      deduction({ percent: '10', yearToDate: '99.99' }),
      'year to date 99.99 is less than this period’s 100.00. Year to date includes this period.',
    ],
  ])('deductions %#', (row, expected) => {
    expect(message(() => build(pay, [deduction({}), row]))).toBe(`Deduction row 2: ${expected}`);
  });

  it('keeps the engine’s advice with a renamed message', () => {
    try {
      build([earning({ amount: 'abc' })]);
      throw new Error('expected a ToolError');
    } catch (error) {
      expect((error as ToolError).detail).toContain('1250.75');
    }
  });

  it('checks the dates', () => {
    expect(message(() => build(pay, [], { payDate: '2026-02-30' }))).toBe(
      'Pay date: “2026-02-30” is not a date. Use YYYY-MM-DD.',
    );
    expect(message(() => build(pay, [], { periodStart: '11/02/2026' }))).toBe(
      'Pay period start: “11/02/2026” is not a date. Use YYYY-MM-DD.',
    );
    expect(
      message(() => build(pay, [], { periodStart: '2026-11-15', periodEnd: '2026-11-14' })),
    ).toBe('The pay period ends before it starts.');
    const oneDay = build(pay, [], { periodStart: '2026-11-15', periodEnd: '2026-11-15' });
    expect([oneDay.periodStart, oneDay.periodEnd]).toEqual(['2026-11-15', '2026-11-15']);
  });

  it('caps the rows on a statement, not the blank ones', () => {
    const many = (count: number) => Array.from({ length: count }, () => earning({ amount: '1' }));
    expect(build([...many(MAX_EARNINGS), earning({})]).earnings).toHaveLength(MAX_EARNINGS);
    expect(message(() => build(many(MAX_EARNINGS + 1)))).toBe(
      'A statement holds up to 30 earnings rows. Remove some, or combine them.',
    );
    const taken = (count: number) =>
      Array.from({ length: count }, () => deduction({ amount: '1' }));
    expect(build(pay, taken(MAX_DEDUCTIONS)).deductions).toHaveLength(MAX_DEDUCTIONS);
    expect(message(() => build(pay, taken(MAX_DEDUCTIONS + 1)))).toBe(
      'A statement holds up to 30 deduction rows. Remove some, or combine them.',
    );
  });
});

describe('year to date', () => {
  it('has no column when no figure is typed', () => {
    const statement = build([earning({ amount: '100' })], [deduction({ percent: '5' })]);
    expect(statement.showYearToDate).toBe(false);
    expect(statement.yearToDateNet).toBeNull();
    const view = statementView(statement, options);
    expect(view.showYtd).toBe(false);
    expect([view.earnings[0]?.ytd, view.gross.ytd, view.net.ytd]).toEqual(['', '', '']);
  });

  it('shows a dash for a row without one and a total only when every row has one', () => {
    const statement = build(
      [earning({ amount: '100', yearToDate: '1300' }), earning({ amount: '20' })],
      [deduction({ percent: '5', yearToDate: '78' }), deduction({ amount: '1', yearToDate: '1' })],
    );
    expect(statement.showYearToDate).toBe(true);
    expect(statement.yearToDateGross).toBeNull();
    expect(statement.yearToDateDeductions).toBe(7900n);
    expect(statement.yearToDateNet).toBeNull();
    const view = statementView(statement, options);
    expect(view.earnings.map((row) => row.ytd)).toEqual(['1,300.00', '–']);
    expect([view.gross.ytd, view.totalDeductions.ytd, view.net.ytd]).toEqual(['–', '79.00', '']);
  });

  it('totals gross, deductions and net when every row has a figure', () => {
    const statement = build(
      [earning({ hours: '30', rate: '16.90', yearToDate: '6591.00' })],
      [deduction({ percent: '6.2', yearToDate: '408.64' })],
    );
    expect([
      statement.yearToDateGross,
      statement.yearToDateDeductions,
      statement.yearToDateNet,
    ]).toEqual([659100n, 40864n, 618236n]);
    expect(statementView(statement, options).net.ytd).toBe('Year to date: 6,182.36');
  });

  it('accepts a figure equal to this period’s amount', () => {
    expect(build([earning({ amount: '500', yearToDate: '500' })]).yearToDateGross).toBe(50000n);
  });

  it('keeps an earnings row that has only a year-to-date figure, at 0.00 this period', () => {
    const statement = build(
      [
        earning({ amount: '100', yearToDate: '100' }),
        earning({ description: 'Bonus', yearToDate: '5000' }),
      ],
      [deduction({ percent: '10', yearToDate: '10' })],
    );
    expect(statement.earnings.map((line) => [line.label, line.amount, line.yearToDate])).toEqual([
      ['Regular wages', 10000n, 10000n],
      ['Bonus', 0n, 500000n],
    ]);
    expect([statement.gross, statement.totalHours]).toEqual([10000n, null]);
    expect([statement.yearToDateGross, statement.yearToDateNet]).toEqual([510000n, 509000n]);
    const view = statementView(statement, options);
    expect(view.earnings[1]).toEqual({
      label: 'Bonus',
      hours: '',
      rate: '',
      amount: '0.00',
      ytd: '5,000.00',
    });
    expect(view.gross.ytd).toBe('5,100.00');
  });

  it('keeps a deduction row that has only a year-to-date figure, at 0.00 this period', () => {
    const statement = build(
      [earning({ amount: '100', yearToDate: '1000' })],
      [
        deduction({ label: 'Tax', percent: '6.2', yearToDate: '62' }),
        deduction({ label: 'Federal income tax', yearToDate: '500' }),
      ],
    );
    expect(statement.deductions.map((line) => [line.label, line.amount, line.yearToDate])).toEqual([
      ['Tax (6.2%)', 620n, 6200n],
      ['Federal income tax', 0n, 50000n],
    ]);
    expect([statement.totalDeductions, statement.net]).toEqual([620n, 9380n]);
    expect([statement.yearToDateDeductions, statement.yearToDateNet]).toEqual([56200n, 43800n]);
    const view = statementView(statement, options);
    expect(view.totalDeductions.ytd).toBe('562.00');
    expect([view.net.ytd, view.net.ytdAmount]).toEqual(['Year to date: 438.00', '438.00']);
  });

  it('shows the column for a year-to-date figure typed on an otherwise empty row', () => {
    const deductionOnly = build(
      [earning({ amount: '100' })],
      [deduction({ label: 'Federal income tax', yearToDate: '50' })],
    );
    expect(deductionOnly.showYearToDate).toBe(true);
    expect(deductionOnly.deductions).toHaveLength(1);
    expect(deductionOnly.yearToDateDeductions).toBe(5000n);
    // Nothing paid this period, something earlier in the year: a statement, not an empty form.
    const earningOnly = build([earning({ description: 'Bonus', yearToDate: '500' })]);
    expect([earningOnly.gross, earningOnly.net, earningOnly.yearToDateGross]).toEqual([
      0n,
      0n,
      50000n,
    ]);
    expect(
      message(() => build([earning({ amount: '1' })], [deduction({ yearToDate: 'x' })])),
    ).toMatch(/^Deduction row 1: /);
  });

  it('refuses year-to-date deductions above year-to-date earnings', () => {
    expect(
      message(() =>
        build(
          [earning({ amount: '100', yearToDate: '100' })],
          [deduction({ amount: '10', yearToDate: '200' })],
        ),
      ),
    ).toBe(
      'Year-to-date deductions are more than year-to-date earnings. Check the year-to-date figures.',
    );
  });
});

describe('currencies', () => {
  it('works in a currency with no decimals', () => {
    const statement = build(
      [
        earning({ hours: '160', rate: '1200' }),
        earning({ description: 'Overtime', hours: '7.5', rate: '1050.5' }),
      ],
      [deduction({ label: 'Income tax', percent: '10.21' })],
      { currency: 'JPY' },
    );
    // 7.5 × 1050.5 = 7878.75 → 7879; 10.21% of 199,879 = 20,407.6459 → 20,408.
    expect(statement.earnings.map((line) => line.amount)).toEqual([192000n, 7879n]);
    expect(statement.deductions[0]?.amount).toBe(20408n);
    expect(statement.net).toBe(179471n);
    const view = statementView(statement, { ...options, currency: 'JPY' });
    expect(view.earnings.map((row) => [row.hours, row.rate, row.amount])).toEqual([
      ['160.00', '1,200', '192,000'],
      ['7.50', '1,050.5', '7,879'],
    ]);
    expect(view.columns.amount).toBe('Amount (JPY)');
    expect(view.net).toMatchObject({ label: 'Net pay (JPY)', amount: '179,471' });
  });

  it('refuses decimals the currency does not have', () => {
    expect(message(() => build([earning({ amount: '1000.50' })], [], { currency: 'JPY' }))).toBe(
      'Earnings row 1: “1000.50” has decimals, but this currency has none.',
    );
  });

  it('rounds a product to three decimals as it would for a three-decimal currency', () => {
    // No three-decimal currency is offered yet; the arithmetic is ready for one.
    // 1.5 h × 2.3335 = 3.50025 → 3.500; 1.5 h × 2.3337 = 3.50055 → 3.501.
    expect(payFor(1500n, 23335n, 3)).toBe(3500n);
    expect(payFor(1500n, 23337n, 3)).toBe(3501n);
  });
});

describe('formatting', () => {
  it('prints hours, rates and percentages without spare zeros', () => {
    expect([30000n, 37500n, 37125n, 0n].map(formatHours)).toEqual([
      '30.00',
      '37.50',
      '37.125',
      '0.00',
    ]);
    expect([169000n, 228750n, 12000000n].map((rate) => formatRate(rate, 2))).toEqual([
      '16.90',
      '22.875',
      '1,200.00',
    ]);
    expect(formatRate(12000000n, 0)).toBe('1,200');
    expect([62000n, 14500n, 1000000n, 0n, 12345n].map(formatPercent)).toEqual([
      '6.2',
      '1.45',
      '100',
      '0',
      '1.2345',
    ]);
  });
});

describe('the statement as shown', () => {
  const full: Partial<Options> = {
    employeeId: 'E-0042',
    periodStart: '2026-11-02',
    periodEnd: '2026-11-15',
    payDate: '2026-11-20',
    notes: ' Paid by direct deposit. ',
  };

  it('lists the facts that were given', () => {
    const view = statementView(build([earning({ amount: '100' })], [], full), {
      ...options,
      ...full,
    });
    expect(view.facts).toEqual([
      { label: 'Employee', value: 'Sam Lee' },
      { label: 'Employee ID', value: 'E-0042' },
      { label: 'Pay period', value: '2026-11-02 to 2026-11-15' },
      { label: 'Pay date', value: '2026-11-20' },
    ]);
    expect(view).toMatchObject({
      title: 'Earnings statement',
      employer: 'Northwind Ltd',
      pageSize: 'letter',
      notes: 'Paid by direct deposit.',
    });
    const bare = statementView(build([earning({ amount: '100' })]), {
      ...options,
      employee: '',
    });
    expect(bare.facts).toEqual([]);
  });

  it('names the file by date, never by person', () => {
    expect(fileStem(build([earning({ amount: '1' })], [], full))).toBe(
      'earnings-statement-2026-11-20',
    );
    expect(fileStem(build([earning({ amount: '1' })], [], { periodEnd: '2026-11-15' }))).toBe(
      'earnings-statement-2026-11-15',
    );
    expect(fileStem(build([earning({ amount: '1' })]))).toBe('earnings-statement');
  });

  it('totals the sample', () => {
    const statement = build(
      sampleEarnings(s.sampleEarnings, id),
      sampleDeductions(s.sampleDeductions, id),
    );
    expect(statement.gross).toBe(54900n);
    expect(statement.totalDeductions).toBe(9864n);
    expect(statement.net).toBe(45036n);
    expect(statement.yearToDateNet).toBe(697900n - 126813n);
  });

  it('writes the lines as CSV, safe for a spreadsheet', () => {
    const statement = build(
      [earning({ description: '=SUM(A1)', hours: '30', rate: '16.90', yearToDate: '6591' })],
      [deduction({ label: 'Medicare', percent: '1.45' })],
    );
    expect(statementCsv(statementView(statement, options)).split('\r\n')).toEqual([
      'Section,Description,Hours,Rate,Amount (USD),Year to date',
      'Earnings,\'=SUM(A1),30.00,16.90,507.00,"6,591.00"',
      ',Gross pay,30.00,,507.00,"6,591.00"',
      'Deductions,Medicare (1.45%),,,7.35,',
      ',Total deductions,,,7.35,',
      ',Net pay (USD),,,499.65,',
      '',
    ]);
  });

  it('gives every CSV row the same width and exports the net year to date', () => {
    const withYtd = build(
      [earning({ amount: '1000000', yearToDate: '1000000' })],
      [deduction({ percent: '6.2', yearToDate: '70000' })],
    );
    const lines = statementCsv(statementView(withYtd, options)).split('\r\n');
    expect(lines.at(-2)).toBe(',Net pay (USD),,,"938,000.00","930,000.00"');
    const without = build([earning({ amount: '100' })], [deduction({ percent: '5' })]);
    expect(statementCsv(statementView(without, options)).split('\r\n').at(-2)).toBe(
      ',Net pay (USD),,,95.00',
    );
  });

  it('treats a hostile label as text', () => {
    const statement = build(
      [earning({ description: '__proto__', amount: '1' })],
      [deduction({ label: 'constructor', amount: '0' })],
    );
    expect(statement.earnings[0]?.label).toBe('__proto__');
    expect(statement.deductions[0]?.label).toBe('constructor');
  });
});

describe('the PDF', () => {
  const pages = async (bytes: Uint8Array) => (await PDFDocument.load(bytes)).getPageCount();
  const signature = (bytes: Uint8Array) => new TextDecoder('latin1').decode(bytes.subarray(0, 5));

  it('is a one-page PDF for an ordinary statement, on either paper', async () => {
    const statement = build(
      sampleEarnings(s.sampleEarnings, id),
      sampleDeductions(s.sampleDeductions, id),
    );
    for (const pageSize of ['letter', 'a4'] as const) {
      const full = {
        ...options,
        pageSize,
        payDate: '2026-11-20',
        notes: 'Paid by direct deposit.',
      };
      const bytes = await buildStatementPdf(statementView(statement, full));
      expect(signature(bytes)).toBe('%PDF-');
      const pdf = await PDFDocument.load(bytes);
      expect(pdf.getPageCount()).toBe(1);
      expect(pdf.getPage(0).getSize().width).toBeCloseTo(pageSize === 'letter' ? 612 : 595.28);
      // The title says what the file is; the names stay on the page only.
      expect(pdf.getTitle()).toBe('Earnings statement');
    }
  });

  it('runs on to a second page when there are many rows', async () => {
    const statement = build(
      Array.from({ length: MAX_EARNINGS }, (_, index) =>
        earning({
          description: `Shift ${index + 1}`,
          hours: '8',
          rate: '16.90',
          yearToDate: '200',
        }),
      ),
      Array.from({ length: MAX_DEDUCTIONS }, (_, index) =>
        deduction({ label: `Deduction ${index + 1}`, amount: '1.00' }),
      ),
    );
    const full = await buildStatementPdf(statementView(statement, options));
    expect(signature(full)).toBe('%PDF-');
    expect(await pages(full)).toBe(3);
    const shorter = { ...statement, deductions: statement.deductions.slice(0, 5) };
    expect(await pages(await buildStatementPdf(statementView(shorter, options)))).toBe(2);
  });

  it('carries a very long description and long notes over pages without losing its place', async () => {
    const statement = build([earning({ description: 'word '.repeat(4000), amount: '1' })]);
    const view = statementView(statement, { ...options, notes: 'note\n'.repeat(120) });
    expect(await pages(await buildStatementPdf(view))).toBeGreaterThan(2);
  });

  it('keeps Western European text and the en dash', async () => {
    const statement = build(
      [earning({ description: 'Heures supplémentaires – été', amount: '10', yearToDate: '10' })],
      [deduction({ label: 'Impôt', amount: '1' })],
    );
    const view = statementView(statement, { ...options, employee: 'Zoë Müller', currency: 'EUR' });
    expect(() => assertWritable(view)).not.toThrow();
    expect(signature(await buildStatementPdf(view))).toBe('%PDF-');
  });

  it('refuses characters the standard fonts cannot draw, and says which', async () => {
    const statement = build([earning({ description: 'Wages 給料', amount: '10' })]);
    const view = statementView(statement, { ...options, employee: 'Sam Lee 😀' });
    expect(message(() => assertWritable(view))).toBe(
      'The PDF cannot contain these characters: 😀 給 料',
    );
    await expect(buildStatementPdf(view)).rejects.toThrow(ToolError);
    await expect(buildStatementPdf(view)).rejects.toThrow('The PDF cannot contain');
  });
});
