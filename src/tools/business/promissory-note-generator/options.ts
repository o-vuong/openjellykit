import { countyField, juryWaiverField, stateField } from '@/engines/us-contract';
import { field, type Fields, type FieldValues } from '@/lib/fields';
import { s } from './strings';

export const MAX_NAME = 200;

const name = (label: string, placeholder: string, help?: string) =>
  field.text(label, '', { placeholder, maxLength: MAX_NAME, ...(help ? { help } : {}) });
const date = (label: string, help?: string) =>
  field.text(label, '', {
    placeholder: s.datePlaceholder,
    maxLength: 20,
    ...(help ? { help } : {}),
  });

export const fields = {
  borrower: name(s.borrower, s.personPlaceholder),
  borrowerAddress: name(s.borrowerAddress, s.addressPlaceholder),
  lender: name(s.lender, s.personPlaceholder),
  lenderAddress: name(s.lenderAddress, s.addressPlaceholder),
  noteDate: date(s.noteDate, s.dateHelp),
  principal: name(s.principal, s.principalPlaceholder, s.principalHelp),
  interestRate: field.number(s.interestRate, 0, {
    min: 0,
    max: 100,
    step: 0.01,
    unit: s.percentPerYear,
    help: s.interestHelp,
  }),
  repayment: field.select(
    s.repayment,
    { lump: s.repayLump, installments: s.repayInstallments, demand: s.repayDemand },
    'lump',
  ),
  dueDate: date(s.dueDate, s.dueDateHelp),
  installment: name(s.installment, s.installmentPlaceholder, s.installmentHelp),
  firstPayment: date(s.firstPayment, s.installmentHelp),
  demandDays: field.number(s.demandDays, 30, {
    min: 1,
    max: 365,
    step: 1,
    unit: s.daysUnit,
    help: s.demandHelp,
  }),
  graceDays: field.number(s.graceDays, 10, { min: 0, max: 60, step: 1, unit: s.daysUnit }),
  paymentMethod: name(s.paymentMethod, s.paymentMethodPlaceholder, s.paymentMethodHelp),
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
  collateral: name(s.collateral, s.collateralPlaceholder, s.collateralHelp),
  guarantor: field.toggle(s.guarantor, false, { help: s.guarantorHelp }),
  guarantorName: field.text(s.guarantorName, '', {
    placeholder: s.personPlaceholder,
    maxLength: MAX_NAME,
    when: (values) => values.guarantor === true,
  }),
  usState: stateField(),
  governingLaw: field.text(s.governingLaw, '', {
    placeholder: s.lawPlaceholder,
    maxLength: MAX_NAME,
    help: s.lawHelp,
    when: (values) => values.usState === 'none',
  }),
  county: countyField(),
  juryWaiver: juryWaiverField(),
  lenderSigns: field.toggle(s.lenderSigns, false, { help: s.lenderSignsHelp }),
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
  pageSize: field.segmented(s.pageSize, { letter: s.letter, a4: s.a4, legal: s.legal }, 'letter', {
    help: s.pageSizeHelp,
  }),
} satisfies Fields;

export type Options = FieldValues<typeof fields>;
