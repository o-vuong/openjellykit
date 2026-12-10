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
  collateral: name(s.collateral, s.collateralPlaceholder, s.collateralHelp),
  governingLaw: name(s.governingLaw, s.lawPlaceholder, s.lawHelp),
  lenderSigns: field.toggle(s.lenderSigns, false, { help: s.lenderSignsHelp }),
  pageSize: field.segmented(s.pageSize, { letter: s.letter, a4: s.a4 }, 'letter'),
} satisfies Fields;

export type Options = FieldValues<typeof fields>;
