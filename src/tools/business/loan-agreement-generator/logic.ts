import {
  BLANK,
  checkLength,
  checkWhole,
  contractDate,
  figureColumn,
  filled,
  numberClauses,
  partyText,
  phrase,
  writtenDate,
  type Agreement,
  type Block,
  type ClauseDraft,
} from '@/engines/agreement-document';
import { addMonths, parseDate, toDayNumber, type CalendarDate } from '@/engines/calendar-date';
import { wholeToWords } from '@/engines/number-words';
import {
  closingClauses,
  closingWarnings,
  isState,
  noticesClause,
  severabilityClause,
  STATE_NAMES,
  stateLaw,
  stateName,
  stateNotarization,
  usuryCeiling,
  warn,
} from '@/engines/us-contract';
import { ToolError } from '@/lib/errors';
import { isMonthly, MAX_AMOUNT, MAX_CURRENCY, MAX_NAME, MAX_TERM, type Options } from './options';
import { s } from './strings';

/** 5 → "5", 7.5 → "7.5", 4.250 → "4.25". */
export function rateText(rate: number): string {
  return String(Math.round(rate * 100) / 100);
}

const cents = (value: number): number => Math.round(value * 100) / 100;

/** A due date left open: a short line to fill in by hand. */
const BLANK_CELL = '__________';

const grouped = new Intl.NumberFormat('en-US', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const short = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeZone: 'UTC' });

/** "Sep 30, 2027": a schedule line's date, short enough to keep the line on one row. */
export const shortDate = (date: CalendarDate): string =>
  short.format(toDayNumber(date) * 86_400_000);

/** "USD 10,000.00", or the figure alone when no currency is given. */
export function money(value: number, currency: string): string {
  const code = currency.trim();
  const figure = grouped.format(value);
  return code === '' ? figure : `${code} ${figure}`;
}

/** "ten thousand and 50/100": an amount in words, as a cheque writes it. */
export function moneyWords(value: number): string {
  const whole = Math.floor(value);
  const hundredths = Math.round((value - whole) * 100);
  return s.inWords(wholeToWords(BigInt(whole)), String(hundredths).padStart(2, '0'));
}

/** One monthly payment in the schedule. */
export type Installment = {
  number: number;
  /** The date it falls due, or null when no first payment date is given. */
  due: CalendarDate | null;
  payment: number;
  interest: number;
  principal: number;
  balance: number;
};

/** The fixed monthly payment that clears `amount` over `months` at `annualRate` percent. */
export function level(amount: number, annualRate: number, months: number): number {
  const rate = annualRate / 1200;
  if (rate === 0) return cents(amount / months);
  // amount * r / (1 - (1 + r)^-months), written so the power cannot overflow at high rates.
  return cents((amount * rate) / -Math.expm1(-months * Math.log1p(rate)));
}

/**
 * The month-by-month repayment of a loan paid on time. Interest is a twelfth of the yearly rate on
 * the balance, rounded to the cent each month as a lender's books would; every payment but the last
 * is the same, and the last is whatever then clears the loan.
 */
export function schedule(
  amount: number,
  annualRate: number,
  months: number,
  kind: 'amortizing' | 'interestOnly',
  first: CalendarDate | null,
): Installment[] {
  const rate = annualRate / 1200;
  const payment = kind === 'amortizing' ? level(amount, annualRate, months) : 0;
  const rows: Installment[] = [];
  let balance = cents(amount);
  for (let number = 1; number <= months && balance > 0; number += 1) {
    const interest = cents(balance * rate);
    const last = number === months;
    let principal = kind === 'interestOnly' ? 0 : cents(payment - interest);
    if (last || principal >= balance) principal = balance;
    if (principal < 0) principal = 0;
    balance = cents(balance - principal);
    rows.push({
      number,
      due: first ? addMonths(first, number - 1) : null,
      payment: cents(interest + principal),
      interest,
      principal,
      balance,
    });
  }
  return rows;
}

/** Items of a list in a clause: each ends with a semicolon, the last with a full stop. */
export function listed(items: readonly string[]): string[] {
  return items.map((item, at) => item.replace(/[;.]$/u, at === items.length - 1 ? '.' : ';'));
}

/** A YYYY-MM-DD answer as a date, or null when empty. Errors as writtenDate does. */
function optionalDate(text: string): CalendarDate | null {
  if (text.trim() === '') return null;
  writtenDate(text);
  return parseDate(text);
}

function check(values: Options): void {
  for (const [text, label] of [
    [values.lender, s.lender],
    [values.lenderAddress, s.lenderAddress],
    [values.lenderSigner, s.lenderSigner],
    [values.borrower, s.borrower],
    [values.borrowerAddress, s.borrowerAddress],
    [values.borrowerSigner, s.borrowerSigner],
    [values.purpose, s.purpose],
    [values.advanceMethod, s.advanceMethod],
    [values.paymentMethod, s.paymentMethod],
    [values.collateral, s.collateral],
    [values.guarantorName, s.guarantorName],
    [values.guarantorAddress, s.guarantorAddress],
    [values.governingLaw, s.governingLaw],
    [values.county, s.county],
    [values.notaryState, s.notaryState],
    [values.notaryCounty, s.notaryCounty],
  ] as const) {
    checkLength(text, label, MAX_NAME);
  }
  checkLength(values.currency, s.currency, MAX_CURRENCY);
  if (!Number.isFinite(values.amount) || values.amount < 0 || values.amount > MAX_AMOUNT) {
    throw new ToolError(s.badAmount);
  }
  for (const [rate, message] of [
    [values.interestRate, s.badRate],
    [values.defaultRate, s.badDefaultRate],
  ] as const) {
    if (!Number.isFinite(rate) || rate < 0 || rate > 100) throw new ToolError(message);
  }
  if (!Number.isFinite(values.lateCharge) || values.lateCharge < 0 || values.lateCharge > 10) {
    throw new ToolError(s.badLateCharge);
  }
  if (!Number.isFinite(values.loanFee) || values.loanFee < 0 || values.loanFee > 10) {
    throw new ToolError(s.badLoanFee);
  }
  if (
    !Number.isFinite(values.prepaymentFee) ||
    values.prepaymentFee < 0 ||
    values.prepaymentFee > 10
  ) {
    throw new ToolError(s.badPrepaymentFee);
  }
  checkWhole(values.termMonths, s.termMonths, 1, MAX_TERM);
  checkWhole(values.demandDays, s.demandDays, 1, 365);
  checkWhole(values.graceDays, s.graceDays, 0, 60);
  checkWhole(values.cureDays, s.cureDays, 0, 90);
}

/** What the loan costs over its life, when it is repaid monthly and the amount is known. */
function plan(values: Options): { rows: Installment[]; first: CalendarDate | null } | null {
  if (!isMonthly(values.repayment) || values.amount <= 0) return null;
  const first = optionalDate(values.firstPayment);
  const kind = values.repayment === 'amortizing' ? 'amortizing' : 'interestOnly';
  return {
    rows: schedule(values.amount, values.interestRate, values.termMonths, kind, first),
    first,
  };
}

/** The agreement for a set of answers. Empty answers become blanks to fill in by hand. */
export function buildAgreement(values: Options): Agreement {
  check(values);
  const date = writtenDate(values.agreementDate);
  const advanceOn = writtenDate(values.advanceDate);
  const firstDate = optionalDate(values.firstPayment);
  const first = firstDate ? contractDate(firstDate) : BLANK;
  const lumpDue = writtenDate(values.maturityDate);
  const currency = values.currency.trim();
  const known = values.amount > 0;
  const amount = known ? money(values.amount, currency) : BLANK;
  const cash = (value: number) => (known ? money(value, currency) : BLANK);
  const secured = values.collateral.trim() !== '';
  const state = isState(values.usState) ? values.usState : null;
  const months = values.termMonths;
  const monthly = isMonthly(values.repayment);
  const repaid = plan(values);
  const rows = repaid?.rows ?? [];
  const lastDue = firstDate ? contractDate(addMonths(firstDate, months - 1)) : BLANK;
  const regular = rows[0]?.payment ?? 0;
  const finalRow = rows.at(-1);
  const totalInterest = cents(rows.reduce((sum, row) => sum + row.interest, 0));
  const totalPaid = cents(rows.reduce((sum, row) => sum + row.payment, 0));
  const fee = cents((values.amount * values.loanFee) / 100);
  const hasFee = values.loanFee > 0;
  const tabled = Boolean(
    values.schedule && repaid && (values.repayment === 'amortizing' || values.interestRate > 0),
  );
  // Schedules are lettered in the order they are attached.
  const summaryLetter = values.summary ? 'A' : null;
  const scheduleLetter = tabled ? (values.summary ? 'B' : 'A') : null;

  // The loan and its advance.
  const loan =
    s.loanText(amount, known ? s.loanWords(moneyWords(values.amount), currency) : '') +
    (values.purpose.trim() === '' ? '' : s.purposeText(phrase(values.purpose))) +
    s.notRevolving +
    (hasFee ? s.loanFeeText(rateText(values.loanFee), cash(fee)) : '') +
    (summaryLetter ? s.summaryRef(summaryLetter) : '');
  const advance =
    (values.advance === 'date' ? s.advanceOnDate(advanceOn) : s.advanceOnSigning) +
    (values.advanceMethod.trim() === '' ? '' : s.advanceBy(phrase(values.advanceMethod))) +
    s.advanceConditions(secured, values.guarantor);

  // Interest.
  const interest =
    values.interestRate === 0
      ? s.interestNone
      : (monthly
          ? s.interestMonthly(rateText(values.interestRate))
          : s.interestDaily(rateText(values.interestRate))) + s.interestLimit;

  // Repayment.
  const repayment = {
    amortizing: () =>
      s.repayAmortizingText(months, cash(regular), first, lastDue) +
      (finalRow && finalRow.payment !== regular
        ? s.finalInstallment(money(finalRow.payment, currency))
        : '') +
      (values.interestRate > 0 ? s.oddInterest : '') +
      (scheduleLetter ? s.scheduleRef(scheduleLetter) : ''),
    interestOnly: () =>
      s.repayInterestOnlyText(
        values.interestRate === 0 ? '' : cash(regular),
        first,
        lastDue,
        months,
      ) +
      (values.interestRate > 0 ? s.oddInterest : '') +
      (scheduleLetter ? s.scheduleRef(scheduleLetter) : ''),
    lump: () => s.repayLumpText(lumpDue),
    demand: () => s.repayDemandText(values.demandDays),
  }[values.repayment]();

  const prepayment =
    values.prepayment === 'fee' && values.prepaymentFee > 0
      ? s.prepaymentWithFee(rateText(values.prepaymentFee))
      : s.prepaymentFree;
  const partial = values.repayment === 'amortizing' ? s.prepaymentPartial : '';

  const late = [
    ...(values.lateCharge > 0
      ? [s.lateChargeText(rateText(values.lateCharge)) + (monthly ? s.lateChargeLimit : '')]
      : []),
    ...(values.defaultRate > 0 ? [s.defaultRateText(rateText(values.defaultRate))] : []),
  ].join(' ');

  const representations = [
    s.repCapacity,
    s.repBinding,
    s.repNoConflict,
    s.repInformation,
    s.repNoClaims,
    ...(secured ? [s.repCollateral] : []),
  ];
  const undertakings = [
    ...(values.purpose.trim() === '' ? [] : [s.dutyPurpose]),
    s.dutyNotify,
    s.dutyComply,
    ...(values.reporting ? [s.dutyReporting] : []),
    s.dutyFurther,
  ];
  const defaults = [
    values.graceDays === 0 ? s.eventPaymentNoGrace : s.eventPayment(values.graceDays),
    values.cureDays === 0 ? s.eventBreachNoCure : s.eventBreach(values.cureDays),
    s.eventRepresentation,
    s.eventInsolvency,
    s.eventJudgment,
    ...(secured ? [s.eventCollateral] : []),
    ...(values.guarantor ? [s.eventGuarantor] : []),
    s.eventDeath,
  ];

  const security: ClauseDraft = secured
    ? {
        heading: s.securityHeading,
        text:
          s.securityText(phrase(values.collateral)) +
          (state ? s.securityUcc(stateLaw(state)) : '') +
          (values.insurance ? s.securityInsurance : ''),
      }
    : { heading: s.unsecuredHeading, text: s.unsecured };
  const release = s.release(secured, values.guarantor);

  const notary = values.notarize
    ? stateNotarization(s.notaryDocument, values.usState, values.notaryState, values.notaryCounty)
    : null;

  const law = state ? stateName(state) : filled(values.governingLaw);
  const summaryBlocks: Block[] = summaryLetter
    ? [
        { kind: 'title', text: s.summaryTitle(summaryLetter), newPage: true },
        { kind: 'paragraph', text: s.summaryLead },
        {
          kind: 'table',
          columns: [
            { label: s.termColumn, width: 1 },
            { label: s.detailColumn, width: 2.2 },
          ],
          rows: (
            [
              [s.termLender, filled(values.lender)],
              [s.termBorrower, filled(values.borrower)],
              values.guarantor && [s.termGuarantor, filled(values.guarantorName)],
              [s.termDate, date],
              [s.termAmount, amount],
              values.purpose.trim() !== '' && [s.termPurpose, phrase(values.purpose)],
              [s.termAdvance, values.advance === 'date' ? advanceOn : s.termAdvanceSigning],
              hasFee && [s.termFee, s.termFeeText(rateText(values.loanFee), cash(fee))],
              [
                s.termInterest,
                values.interestRate === 0
                  ? s.termNone
                  : s.termRate(rateText(values.interestRate), monthly),
              ],
              [
                s.termRepayment,
                {
                  amortizing: s.termRepayAmortizing,
                  interestOnly: s.termRepayInterestOnly,
                  lump: s.termRepayLump,
                  demand: s.termRepayDemand(values.demandDays),
                }[values.repayment],
              ],
              values.repayment === 'amortizing' && [s.termInstallment, cash(regular)],
              values.repayment === 'interestOnly' &&
                values.interestRate > 0 && [s.termInterestPayment, cash(regular)],
              monthly && [s.termCount, String(months)],
              monthly && [s.termFirst, first],
              monthly && [s.termMaturity, lastDue],
              values.repayment === 'lump' && [s.termMaturity, lumpDue],
              finalRow &&
                finalRow.payment !== regular && [s.termFinal, money(finalRow.payment, currency)],
              repaid &&
                values.interestRate > 0 && [s.termTotalInterest, money(totalInterest, currency)],
              repaid && [s.termTotalPaid, money(totalPaid, currency)],
              [
                s.termPrepayment,
                values.prepayment === 'fee' && values.prepaymentFee > 0
                  ? s.termPrepaymentFee(rateText(values.prepaymentFee))
                  : s.termPrepaymentFree,
              ],
              [s.termGrace, s.termDays(values.graceDays)],
              [
                s.termLate,
                values.lateCharge > 0 ? s.termLateText(rateText(values.lateCharge)) : s.termNone,
              ],
              [
                s.termDefaultRate,
                values.defaultRate > 0
                  ? s.termRate(rateText(values.defaultRate), monthly)
                  : s.termSameRate,
              ],
              [s.termSecurity, secured ? phrase(values.collateral) : s.termNone],
              [s.termLaw, law],
            ] as const
          )
            .filter((row): row is readonly [string, string] => Boolean(row))
            .map((row) => [...row]),
        },
      ]
    : [];

  const scheduleBlocks: Block[] =
    scheduleLetter && repaid
      ? [
          { kind: 'title', text: s.scheduleTitle(scheduleLetter), newPage: true },
          { kind: 'paragraph', text: s.scheduleLead(rateText(values.interestRate), currency) },
          {
            kind: 'table',
            columns: [
              figureColumn(s.columnNumber, 0.45),
              { label: s.columnDue, width: 1.15 },
              figureColumn(s.columnPayment, 1),
              figureColumn(s.columnInterest, 1),
              figureColumn(s.columnPrincipal, 1),
              figureColumn(s.columnBalance, 1.15),
            ],
            rows: repaid.rows.map((row) => [
              String(row.number),
              row.due ? shortDate(row.due) : BLANK_CELL,
              grouped.format(row.payment),
              grouped.format(row.interest),
              grouped.format(row.principal),
              grouped.format(row.balance),
            ]),
            foot: [
              '',
              s.columnTotal,
              grouped.format(totalPaid),
              grouped.format(totalInterest),
              grouped.format(cents(rows.reduce((sum, row) => sum + row.principal, 0))),
              '',
            ],
          },
        ]
      : [];

  return {
    title: s.title,
    blocks: [
      { kind: 'title', text: s.title },
      {
        kind: 'paragraph',
        text: s.opening(
          date,
          partyText(values.lender, values.lenderAddress),
          partyText(values.borrower, values.borrowerAddress),
        ),
      },
      ...numberClauses([
        { heading: s.loanHeading, text: loan },
        { heading: s.advanceHeading, text: advance },
        { heading: s.interestHeading, text: interest },
        { heading: s.repaymentHeading, text: repayment },
        {
          heading: s.paymentsHeading,
          text: s.payments(
            values.paymentMethod.trim() === '' ? s.paymentsAtAddress : phrase(values.paymentMethod),
          ),
        },
        { heading: s.prepaymentHeading, text: prepayment + partial },
        late !== '' && { heading: s.lateHeading, text: late },
        { heading: s.repsHeading, text: s.repsLead, items: listed(representations) },
        { heading: s.dutiesHeading, text: s.dutiesLead, items: listed(undertakings) },
        { heading: s.defaultHeading, text: s.defaultLead, items: listed(defaults) },
        { heading: s.remediesHeading, text: s.remedies },
        security,
        { heading: s.releaseHeading, text: release },
        values.guarantor && {
          heading: s.guarantyHeading,
          text: s.guaranty(partyText(values.guarantorName, values.guarantorAddress)),
        },
        { heading: s.assignmentHeading, text: s.assignment },
        noticesClause(s.agreementName),
        notary && notary.clause,
        ...closingClauses({
          document: s.agreementName,
          usState: values.usState,
          governingLaw: values.governingLaw,
          county: values.county,
          disputes: values.disputes,
          attorneyFees: values.attorneyFees,
          juryWaiver: values.juryWaiver,
        }),
        severabilityClause(s.agreementName),
        { heading: s.generalHeading, text: s.general },
      ]),
      { kind: 'paragraph', text: s.signatureLead },
      {
        kind: 'signature',
        party: filled(values.lender),
        role: s.lenderRole,
        ...(values.lenderSigner.trim() === '' ? {} : { signer: values.lenderSigner.trim() }),
      },
      {
        kind: 'signature',
        party: filled(values.borrower),
        role: s.borrowerRole,
        ...(values.borrowerSigner.trim() === '' ? {} : { signer: values.borrowerSigner.trim() }),
      },
      ...(values.guarantor
        ? [
            {
              kind: 'signature',
              party: filled(values.guarantorName),
              role: s.guarantorRole,
            } as const,
          ]
        : []),
      ...(notary ? notary.blocks : []),
      ...summaryBlocks,
      ...scheduleBlocks,
    ],
  };
}

/** What these answers run into. Shown beside the document. */
export function warnings(values: Options): string[] {
  const out: string[] = [];
  if (values.repayment === 'interestOnly' && values.interestRate === 0) {
    out.push(s.warnInterestOnlyFree);
  }
  const state = values.usState;
  if (isState(state)) {
    const ceiling = usuryCeiling(state);
    const highest = Math.max(values.interestRate, values.defaultRate);
    if (ceiling && highest > ceiling.percent) {
      out.push(warn.usury(STATE_NAMES[state], ceiling.percent, ceiling.source));
    } else if (ceiling && values.loanFee > 0) {
      out.push(s.warnFeeAsInterest(STATE_NAMES[state], ceiling.percent));
    }
  }
  out.push(
    ...closingWarnings({
      usState: values.usState,
      disputes: values.disputes,
      juryWaiver: values.juryWaiver,
      notarize: values.notarize,
    }),
  );
  return out;
}
