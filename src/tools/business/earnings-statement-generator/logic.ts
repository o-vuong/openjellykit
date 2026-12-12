import {
  LEDGER_CURRENCIES,
  divideRounded,
  formatMoney,
  parseDate,
  parseMoney,
  parsePercent,
  percentOf,
  sumMoney,
  toCsv,
  unwritableCharacters,
} from '@/engines/ledger-document';
import { ToolError } from '@/lib/errors';
import { code } from '@/lib/strings';
import type { Options } from './options';
import { s } from './strings';

/*
 * How gross pay becomes net pay, exactly. Money is a BigInt count of the
 * currency's smallest unit, hours a BigInt count of thousandths of an hour and
 * a rate a BigInt count of ten-thousandths of the currency unit, so nothing is
 * ever held as a float. Each product is rounded once, halves away from zero.
 */

export type EarningRow = {
  id: string;
  description: string;
  hours: string;
  rate: string;
  amount: string;
  yearToDate: string;
};

export type DeductionRow = {
  id: string;
  label: string;
  percent: string;
  amount: string;
  yearToDate: string;
};

/** More lines than a real statement carries; keeps the editor and the PDF quick. */
export const MAX_EARNINGS = 30;
export const MAX_DEDUCTIONS = 30;

/** Decimal places kept in a rate per hour (16.905 is a real overtime rate). */
const RATE_DIGITS = 4;
const HOURS_DIGITS = 3;

export type EarningLine = {
  label: string;
  /** Thousandths of an hour, or null when the row gives no hours. */
  hours: bigint | null;
  /** Ten-thousandths of the currency unit per hour, or null when the row gives no rate. */
  rate: bigint | null;
  amount: bigint;
  yearToDate: bigint | null;
};

export type DeductionLine = {
  label: string;
  /** Ten-thousandths of a percent of gross pay, or null for a typed amount. */
  percent: bigint | null;
  amount: bigint;
  yearToDate: bigint | null;
};

export type Statement = {
  digits: number;
  earnings: EarningLine[];
  deductions: DeductionLine[];
  gross: bigint;
  /** Thousandths of an hour over the rows that give hours, or null when none does. */
  totalHours: bigint | null;
  totalDeductions: bigint;
  net: bigint;
  /** True when at least one line carries a year-to-date figure. */
  showYearToDate: boolean;
  /** Each is null unless every line of its section carries a year-to-date figure. */
  yearToDateGross: bigint | null;
  yearToDateDeductions: bigint | null;
  yearToDateNet: bigint | null;
  periodStart: string;
  periodEnd: string;
  payDate: string;
};

const filled = (text: string) => text.trim() !== '';

/**
 * A row with no figure at all is not on the statement. A row with only a
 * year-to-date figure stays: it was paid earlier in the year and nothing this
 * period, so it shows 0.00 and its year-to-date figure counts in the totals.
 */
export function isBlankEarning(row: EarningRow): boolean {
  return !filled(row.hours) && !filled(row.rate) && !filled(row.amount) && !filled(row.yearToDate);
}

/** A row with no percent, amount or year-to-date figure is not on the statement. */
export function isBlankDeduction(row: DeductionRow): boolean {
  return !filled(row.percent) && !filled(row.amount) && !filled(row.yearToDate);
}

function parseHours(text: string): bigint {
  const trimmed = text.trim();
  const match = /^(\d{1,7})?(?:\.(\d{0,3}))?$/.exec(trimmed);
  if (!match || (match[1] === undefined && !match[2])) {
    throw new ToolError(s.notHours(trimmed), { detail: s.notHoursDetail });
  }
  return BigInt(`${match[1] ?? '0'}${(match[2] ?? '').padEnd(HOURS_DIGITS, '0')}`);
}

function parseRate(text: string): bigint {
  const trimmed = text.trim();
  let rate: bigint;
  try {
    rate = parseMoney(trimmed, RATE_DIGITS);
  } catch (error) {
    if (!(error instanceof ToolError)) throw error;
    throw new ToolError(s.notARate(trimmed), { detail: s.notARateDetail, cause: error });
  }
  if (rate < 0n) throw new ToolError(s.negative(trimmed));
  return rate;
}

function parseAmount(text: string, digits: number): bigint {
  const amount = parseMoney(text, digits);
  if (amount < 0n) throw new ToolError(s.negative(text.trim()));
  return amount;
}

/** Hours times a rate per hour, in the currency's smallest unit, rounded once. */
export function payFor(hours: bigint, rate: bigint, digits: number): bigint {
  return divideRounded(
    hours * rate * 10n ** BigInt(digits),
    10n ** BigInt(HOURS_DIGITS + RATE_DIGITS),
  );
}

/** Runs `work`, putting the row in front of any message a person will see. */
function onRow<T>(prefix: (problem: string) => string, work: () => T): T {
  try {
    return work();
  } catch (error) {
    if (!(error instanceof ToolError)) throw error;
    throw new ToolError(prefix(error.message), { detail: error.detail, cause: error });
  }
}

function yearToDateOf(text: string, current: bigint, digits: number): bigint | null {
  if (!filled(text)) return null;
  const value = parseAmount(text, digits);
  if (value < current) {
    throw new ToolError(
      s.yearToDateTooSmall(formatMoney(value, digits), formatMoney(current, digits)),
    );
  }
  return value;
}

function earningLine(row: EarningRow, digits: number): EarningLine {
  const hours = filled(row.hours) ? parseHours(row.hours) : null;
  const rate = filled(row.rate) ? parseRate(row.rate) : null;
  const typed = filled(row.amount) ? parseAmount(row.amount, digits) : null;
  let amount: bigint;
  if (hours !== null && rate !== null) {
    amount = payFor(hours, rate, digits);
    if (typed !== null && typed !== amount) {
      throw new ToolError(
        s.amountMismatch(formatMoney(typed, digits), formatMoney(amount, digits)),
      );
    }
  } else if (typed !== null) {
    amount = typed;
  } else if (hours === null && rate === null) {
    // Only a year-to-date figure: nothing was paid on this row this period.
    amount = 0n;
  } else {
    throw new ToolError(hours !== null ? s.hoursNeedRate : s.rateNeedsHours);
  }
  return {
    label: row.description.trim() || s.earningFallback,
    hours,
    rate,
    amount,
    yearToDate: yearToDateOf(row.yearToDate, amount, digits),
  };
}

function deductionLine(row: DeductionRow, gross: bigint, digits: number): DeductionLine {
  if (filled(row.percent) && filled(row.amount)) throw new ToolError(s.percentAndAmount);
  const percent = filled(row.percent) ? parsePercent(row.percent) : null;
  // With only a year-to-date figure, nothing was withheld on this row this period.
  const amount =
    percent !== null
      ? percentOf(gross, percent)
      : filled(row.amount)
        ? parseAmount(row.amount, digits)
        : 0n;
  const name = row.label.trim() || s.deductionFallback;
  return {
    label: percent !== null ? s.withRate(name, formatPercent(percent)) : name,
    percent,
    amount,
    yearToDate: yearToDateOf(row.yearToDate, amount, digits),
  };
}

function dateOf(text: string, label: string): string {
  if (!filled(text)) return '';
  const date = parseDate(text, 'ymd');
  if (!date) throw new ToolError(s.notADate(label, text.trim()));
  return date;
}

function allOrNull(values: readonly (bigint | null)[]): bigint | null {
  return values.every((value) => value !== null) ? sumMoney(values as bigint[]) : null;
}

/**
 * Checks the rows and works the statement out. Returns null while there are
 * no earnings to state: that is an empty form, not a mistake.
 */
export function buildStatement(
  options: Options,
  earningRows: readonly EarningRow[],
  deductionRows: readonly DeductionRow[],
): Statement | null {
  const digits = LEDGER_CURRENCIES[options.currency];
  const earningsOn = earningRows
    .map((row, index) => ({ row, number: index + 1 }))
    .filter(({ row }) => !isBlankEarning(row));
  if (earningsOn.length > MAX_EARNINGS) throw new ToolError(s.tooManyEarnings(MAX_EARNINGS));
  const earnings = earningsOn.map(({ row, number }) =>
    onRow(
      (problem) => s.onEarning(number, problem),
      () => earningLine(row, digits),
    ),
  );
  if (earnings.length === 0) return null;
  const periodStart = dateOf(options.periodStart, s.periodStart);
  const periodEnd = dateOf(options.periodEnd, s.periodEnd);
  const payDate = dateOf(options.payDate, s.payDate);
  if (periodStart && periodEnd && periodEnd < periodStart) throw new ToolError(s.endBeforeStart);
  const gross = sumMoney(earnings.map((line) => line.amount));
  const hours = earnings.flatMap((line) => (line.hours === null ? [] : [line.hours]));

  const deductionsOn = deductionRows
    .map((row, index) => ({ row, number: index + 1 }))
    .filter(({ row }) => !isBlankDeduction(row));
  if (deductionsOn.length > MAX_DEDUCTIONS) {
    throw new ToolError(s.tooManyDeductions(MAX_DEDUCTIONS));
  }
  const deductions = deductionsOn.map(({ row, number }) =>
    onRow(
      (problem) => s.onDeduction(number, problem),
      () => deductionLine(row, gross, digits),
    ),
  );
  const totalDeductions = sumMoney(deductions.map((line) => line.amount));
  const net = gross - totalDeductions;
  if (net < 0n) {
    throw new ToolError(
      s.netBelowZero(formatMoney(totalDeductions, digits), formatMoney(gross, digits)),
    );
  }

  const showYearToDate = [...earnings, ...deductions].some((line) => line.yearToDate !== null);
  const yearToDateGross = allOrNull(earnings.map((line) => line.yearToDate));
  const yearToDateDeductions = allOrNull(deductions.map((line) => line.yearToDate));
  const yearToDateNet =
    showYearToDate && yearToDateGross !== null && yearToDateDeductions !== null
      ? yearToDateGross - yearToDateDeductions
      : null;
  if (yearToDateNet !== null && yearToDateNet < 0n) {
    throw new ToolError(s.yearToDateNetBelowZero);
  }

  return {
    digits,
    earnings,
    deductions,
    gross,
    totalHours: hours.length > 0 ? sumMoney(hours) : null,
    totalDeductions,
    net,
    showYearToDate,
    yearToDateGross,
    yearToDateDeductions,
    yearToDateNet,
    periodStart,
    periodEnd,
    payDate,
  };
}

/** 30000n → "30.00", 37125n → "37.125": two decimals, a third only when it is used. */
export function formatHours(hours: bigint): string {
  return formatMoney(hours, HOURS_DIGITS).replace(/0$/, '');
}

/** A rate with the currency's own decimals, and more only when the rate uses them. */
export function formatRate(rate: bigint, digits: number): string {
  let text = formatMoney(rate, RATE_DIGITS);
  for (let spare = RATE_DIGITS - digits; spare > 0 && text.endsWith('0'); spare -= 1) {
    text = text.slice(0, -1);
  }
  return text.replace(/\.$/, '');
}

/** 62000n → "6.2", 14500n → "1.45", 100000n → "10". */
export function formatPercent(percent: bigint): string {
  const fraction = (percent % 10_000n).toString().padStart(4, '0').replace(/0+$/, '');
  return fraction ? `${percent / 10_000n}.${fraction}` : `${percent / 10_000n}`;
}

export type ViewRow = { label: string; hours: string; rate: string; amount: string; ytd: string };

/** The statement as the words and figures it shows: plain data for the preview, the PDF and its worker. */
export type StatementView = {
  pageSize: 'a4' | 'letter';
  title: string;
  employer: string;
  /** The employer's address, as typed, line breaks kept. */
  address: string;
  payDate: string;
  facts: { label: string; value: string }[];
  /** Whether the year-to-date column is drawn. */
  showYtd: boolean;
  columns: { description: string; hours: string; rate: string; amount: string; ytd: string };
  earningsTitle: string;
  earnings: ViewRow[];
  gross: ViewRow;
  deductionsTitle: string;
  deductions: ViewRow[];
  totalDeductions: ViewRow;
  /** `ytd` is the sentence the statement shows; `ytdAmount` the bare figure. Both empty when there is no total. */
  net: { label: string; amount: string; ytd: string; ytdAmount: string };
  notesLabel: string;
  notes: string;
};

export function statementView(statement: Statement, options: Options): StatementView {
  const { digits, showYearToDate } = statement;
  const money = (value: bigint) => formatMoney(value, digits);
  const ytd = (value: bigint | null) =>
    !showYearToDate ? '' : value === null ? s.noFigure : money(value);
  const { periodStart, periodEnd, payDate } = statement;
  const period =
    periodStart && periodEnd
      ? s.periodRange(periodStart, periodEnd)
      : periodStart
        ? s.periodFrom(periodStart)
        : periodEnd
          ? s.periodTo(periodEnd)
          : '';
  const facts = [
    { label: s.employee, value: options.employee.trim() },
    { label: s.employeeIdFact, value: options.employeeId.trim() },
    { label: s.payPeriod, value: period },
    { label: s.payDate, value: payDate },
  ].filter((fact) => fact.value !== '');
  return {
    pageSize: options.pageSize,
    title: s.docTitle,
    employer: options.employer.trim(),
    address: options.employerAddress.trim(),
    payDate,
    facts,
    showYtd: showYearToDate,
    columns: {
      description: s.description,
      hours: s.hours,
      rate: s.rateColumn,
      amount: s.amountIn(options.currency),
      ytd: s.yearToDate,
    },
    earningsTitle: s.earnings,
    earnings: statement.earnings.map((line) => ({
      label: line.label,
      hours: line.hours === null ? '' : formatHours(line.hours),
      rate: line.rate === null ? '' : formatRate(line.rate, digits),
      amount: money(line.amount),
      ytd: ytd(line.yearToDate),
    })),
    gross: {
      label: s.grossPay,
      hours: statement.totalHours === null ? '' : formatHours(statement.totalHours),
      rate: '',
      amount: money(statement.gross),
      ytd: ytd(statement.yearToDateGross),
    },
    deductionsTitle: s.deductions,
    deductions: statement.deductions.map((line) => ({
      label: line.label,
      hours: '',
      rate: '',
      amount: money(line.amount),
      ytd: ytd(line.yearToDate),
    })),
    totalDeductions: {
      label: s.totalDeductions,
      hours: '',
      rate: '',
      amount: money(statement.totalDeductions),
      ytd: ytd(statement.yearToDateDeductions),
    },
    net: {
      label: s.netPayIn(options.currency),
      amount: money(statement.net),
      ytd: statement.yearToDateNet === null ? '' : s.netYearToDate(money(statement.yearToDateNet)),
      ytdAmount: statement.yearToDateNet === null ? '' : money(statement.yearToDateNet),
    },
    notesLabel: s.notesLabel,
    notes: options.notes.trim(),
  };
}

/** Every text the PDF would draw, for checking before building it. */
export function statementTexts(view: StatementView): string[] {
  const cells = (row: ViewRow) => [row.label, row.hours, row.rate, row.amount, row.ytd];
  return [
    view.title,
    view.employer,
    view.address,
    view.payDate,
    ...view.facts.flatMap((fact) => [fact.label, fact.value]),
    ...Object.values(view.columns),
    view.earningsTitle,
    ...view.earnings.flatMap(cells),
    ...cells(view.gross),
    view.deductionsTitle,
    ...view.deductions.flatMap(cells),
    ...cells(view.totalDeductions),
    view.net.label,
    view.net.amount,
    view.net.ytd,
    view.notesLabel,
    view.notes,
  ];
}

/** Throws the ToolError a person sees when the statement holds characters the PDF fonts cannot draw. */
export function assertWritable(view: StatementView): void {
  const bad = unwritableCharacters(statementTexts(view));
  if (bad.length > 0) {
    throw new ToolError(s.cannotWrite(bad.slice(0, 12).join(' ')), {
      detail: s.cannotWriteDetail,
    });
  }
}

/** The lines as a spreadsheet: one row per line, then the totals. */
export function statementCsv(view: StatementView): string {
  const line = (section: string, row: ViewRow) => [
    section,
    row.label,
    row.hours,
    row.rate,
    row.amount,
    ...(view.showYtd ? [row.ytd === s.noFigure ? '' : row.ytd] : []),
  ];
  return toCsv([
    [
      s.csvSection,
      view.columns.description,
      view.columns.hours,
      view.columns.rate,
      view.columns.amount,
      ...(view.showYtd ? [view.columns.ytd] : []),
    ],
    ...view.earnings.map((row) => line(view.earningsTitle, row)),
    line('', view.gross),
    ...view.deductions.map((row) => line(view.deductionsTitle, row)),
    line('', view.totalDeductions),
    line('', {
      label: view.net.label,
      hours: '',
      rate: '',
      amount: view.net.amount,
      ytd: view.net.ytdAmount,
    }),
  ]);
}

/** The file name carries a date and never a name. */
export function fileStem(statement: Statement): string {
  const date = statement.payDate || statement.periodEnd;
  return date ? code`earnings-statement-${date}` : code`earnings-statement`;
}

export function firstEarnings(id: () => string): EarningRow[] {
  return [
    { id: id(), description: s.regularWages, hours: '', rate: '', amount: '', yearToDate: '' },
  ];
}

/** The deductions most small employers start from. The two fixed rates are the employee's share. */
export function firstDeductions(id: () => string): DeductionRow[] {
  const row = (label: string, percent = ''): DeductionRow => ({
    id: id(),
    label,
    percent,
    amount: '',
    yearToDate: '',
  });
  return [
    row(s.socialSecurity, '6.2'),
    row(s.medicare, '1.45'),
    row(s.stateDisability),
    row(s.federalIncomeTax),
    row(s.stateIncomeTax),
  ];
}

/** Sample rows, from `description|hours|rate|amount|year to date` lines. */
export function sampleEarnings(text: string, id: () => string): EarningRow[] {
  return text.split('\n').map((line) => {
    const [description = '', hours = '', rate = '', amount = '', yearToDate = ''] = line.split('|');
    return { id: id(), description, hours, rate, amount, yearToDate };
  });
}

/** Sample rows, from `label|percent|amount|year to date` lines. */
export function sampleDeductions(text: string, id: () => string): DeductionRow[] {
  return text.split('\n').map((line) => {
    const [label = '', percent = '', amount = '', yearToDate = ''] = line.split('|');
    return { id: id(), label, percent, amount, yearToDate };
  });
}
