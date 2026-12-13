import {
  attorneyFeesField,
  countyField,
  disputesField,
  juryWaiverField,
  stateField,
} from '@/engines/us-contract';
import { field, type Fields, type FieldValues } from '@/lib/fields';
import { s } from './strings';

export const MAX_NAME = 200;
export const MAX_CURRENCY = 12;
export const MAX_AMOUNT = 1_000_000_000_000;
export const MAX_TERM = 480;

const name = (label: string, placeholder: string, help?: string) =>
  field.text(label, '', { placeholder, maxLength: MAX_NAME, ...(help ? { help } : {}) });
const date = (label: string, help?: string, when?: (values: Record<string, unknown>) => boolean) =>
  field.text(label, '', {
    placeholder: s.datePlaceholder,
    maxLength: 20,
    ...(help ? { help } : {}),
    ...(when ? { when } : {}),
  });

/** Repaid in monthly payments, so the term, first payment date and schedule apply. */
export const isMonthly = (repayment: unknown): boolean =>
  repayment === 'amortizing' || repayment === 'interestOnly';

export const fields = {
  // The parties
  lender: name(s.lender, s.partyPlaceholder),
  lenderAddress: name(s.lenderAddress, s.addressPlaceholder),
  lenderSigner: name(s.lenderSigner, s.signerPlaceholder, s.signerHelp),
  borrower: name(s.borrower, s.partyPlaceholder),
  borrowerAddress: name(s.borrowerAddress, s.addressPlaceholder),
  borrowerSigner: name(s.borrowerSigner, s.signerPlaceholder, s.signerHelp),
  agreementDate: date(s.agreementDate, s.dateHelp),

  // The loan
  amount: field.number(s.amount, 0, {
    min: 0,
    max: MAX_AMOUNT,
    step: 0.01,
    help: s.amountHelp,
  }),
  currency: field.text(s.currency, 'USD', {
    placeholder: 'USD',
    maxLength: MAX_CURRENCY,
    help: s.currencyHelp,
  }),
  purpose: name(s.purpose, s.purposePlaceholder, s.purposeHelp),
  advance: field.select(s.advance, { signing: s.advanceSigning, date: s.advanceDate }, 'signing'),
  advanceDate: date(s.advanceOn, undefined, (values) => values.advance === 'date'),
  advanceMethod: name(s.advanceMethod, s.advanceMethodPlaceholder, s.advanceMethodHelp),

  // Interest and repayment
  interestRate: field.number(s.interestRate, 0, {
    min: 0,
    max: 100,
    step: 0.01,
    unit: s.percentPerYear,
    help: s.interestHelp,
  }),
  loanFee: field.number(s.loanFee, 0, {
    min: 0,
    max: 10,
    step: 0.25,
    unit: s.percentOfLoan,
    help: s.loanFeeHelp,
  }),
  repayment: field.select(
    s.repayment,
    {
      amortizing: s.repayAmortizing,
      interestOnly: s.repayInterestOnly,
      lump: s.repayLump,
      demand: s.repayDemand,
    },
    'amortizing',
  ),
  termMonths: field.number(s.termMonths, 36, {
    min: 1,
    max: MAX_TERM,
    step: 1,
    unit: s.monthsUnit,
    help: s.termHelp,
    when: (values) => isMonthly(values.repayment),
  }),
  firstPayment: date(s.firstPayment, s.firstPaymentHelp, (values) => isMonthly(values.repayment)),
  maturityDate: date(s.maturityDate, s.maturityHelp, (values) => values.repayment === 'lump'),
  demandDays: field.number(s.demandDays, 30, {
    min: 1,
    max: 365,
    step: 1,
    unit: s.daysUnit,
    help: s.demandHelp,
    when: (values) => values.repayment === 'demand',
  }),
  summary: field.toggle(s.summary, true, { help: s.summaryHelp }),
  schedule: field.toggle(s.schedule, true, {
    help: s.scheduleHelp,
    when: (values) => isMonthly(values.repayment),
  }),
  paymentMethod: name(s.paymentMethod, s.paymentMethodPlaceholder, s.paymentMethodHelp),
  prepayment: field.segmented(s.prepayment, { free: s.prepayFree, fee: s.prepayFee }, 'free'),
  prepaymentFee: field.number(s.prepaymentFee, 1, {
    min: 0,
    max: 10,
    step: 0.25,
    unit: s.percentOfPrepaid,
    help: s.prepaymentFeeHelp,
    when: (values) => values.prepayment === 'fee',
  }),

  // Late payment and default
  graceDays: field.number(s.graceDays, 10, { min: 0, max: 60, step: 1, unit: s.daysUnit }),
  lateCharge: field.number(s.lateCharge, 0, {
    min: 0,
    max: 10,
    step: 0.5,
    unit: s.percentOfPayment,
    help: s.lateChargeHelp,
  }),
  defaultRate: field.number(s.defaultRate, 0, {
    min: 0,
    max: 100,
    step: 0.01,
    unit: s.percentPerYear,
    help: s.defaultRateHelp,
  }),
  cureDays: field.number(s.cureDays, 15, {
    min: 0,
    max: 90,
    step: 1,
    unit: s.daysUnit,
    help: s.cureDaysHelp,
  }),

  // Security and support
  collateral: name(s.collateral, s.collateralPlaceholder, s.collateralHelp),
  insurance: field.toggle(s.insurance, true, {
    help: s.insuranceHelp,
    when: (values) => typeof values.collateral === 'string' && values.collateral.trim() !== '',
  }),
  guarantor: field.toggle(s.guarantor, false, { help: s.guarantorHelp }),
  guarantorName: field.text(s.guarantorName, '', {
    placeholder: s.partyPlaceholder,
    maxLength: MAX_NAME,
    when: (values) => values.guarantor === true,
  }),
  guarantorAddress: field.text(s.guarantorAddress, '', {
    placeholder: s.addressPlaceholder,
    maxLength: MAX_NAME,
    when: (values) => values.guarantor === true,
  }),
  reporting: field.toggle(s.reporting, false, { help: s.reportingHelp }),

  // Law, disputes and signing
  usState: stateField(),
  governingLaw: field.text(s.governingLaw, '', {
    placeholder: s.lawPlaceholder,
    maxLength: MAX_NAME,
    help: s.lawHelp,
    when: (values) => values.usState === 'none',
  }),
  county: countyField(),
  disputes: disputesField(true),
  attorneyFees: attorneyFeesField(),
  juryWaiver: juryWaiverField(),
  notarize: field.toggle(s.notarize, false, { help: s.notarizeHelp }),
  notaryState: field.text(s.notaryState, '', {
    placeholder: s.notaryStatePlaceholder,
    maxLength: MAX_NAME,
    help: s.notaryOnly,
    when: (values) => values.notarize === true && values.usState === 'none',
  }),
  notaryCounty: field.text(s.notaryCounty, '', {
    placeholder: s.notaryCountyPlaceholder,
    maxLength: MAX_NAME,
    when: (values) => values.notarize === true,
  }),
  pageSize: field.segmented(s.pageSize, { letter: s.letter, a4: s.a4 }, 'letter'),
} satisfies Fields;

export type Options = FieldValues<typeof fields>;
