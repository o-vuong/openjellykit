import { field, type Fields, type FieldValues } from '@/lib/fields';
import { s } from './strings';

/** The statement's details. The earnings and deduction rows are held by the tool beside them. */
export const fields = {
  employer: field.text(s.employer, '', { placeholder: s.employerPlaceholder, maxLength: 120 }),
  employerAddress: field.text(s.employerAddress, '', { multiline: true, maxLength: 400 }),
  employee: field.text(s.employee, '', { placeholder: s.employeePlaceholder, maxLength: 120 }),
  employeeId: field.text(s.employeeId, '', { maxLength: 40, help: s.employeeIdHelp }),
  periodStart: field.text(s.periodStart, '', { placeholder: s.datePlaceholder, maxLength: 10 }),
  periodEnd: field.text(s.periodEnd, '', { placeholder: s.datePlaceholder, maxLength: 10 }),
  payDate: field.text(s.payDate, '', { placeholder: s.datePlaceholder, maxLength: 10 }),
  currency: field.select(
    s.currency,
    {
      USD: 'USD',
      EUR: 'EUR',
      GBP: 'GBP',
      INR: 'INR',
      CAD: 'CAD',
      AUD: 'AUD',
      NZD: 'NZD',
      SGD: 'SGD',
      ZAR: 'ZAR',
      CHF: 'CHF',
      SEK: 'SEK',
      NOK: 'NOK',
      DKK: 'DKK',
      MXN: 'MXN',
      BRL: 'BRL',
      AED: 'AED',
      CNY: 'CNY',
      JPY: 'JPY',
    },
    'USD',
  ),
  pageSize: field.segmented(s.pageSize, { a4: s.a4, letter: s.letter }, 'letter'),
  notes: field.text(s.notes, '', { multiline: true, maxLength: 1000 }),
} satisfies Fields;

export type Options = FieldValues<typeof fields>;
