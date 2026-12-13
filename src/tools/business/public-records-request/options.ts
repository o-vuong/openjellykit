import { field, type Fields, type FieldValues } from '@/lib/fields';
import { s } from './strings';

export const MAX_NAME = 200;
export const MAX_TEXT = 2000;

const name = (label: string, placeholder: string, help?: string) =>
  field.text(label, '', { placeholder, maxLength: MAX_NAME, ...(help ? { help } : {}) });

export const fields = {
  requester: name(s.requester, s.requesterPlaceholder),
  requesterAddress: name(s.requesterAddress, s.addressPlaceholder),
  contact: name(s.contact, s.contactPlaceholder, s.contactHelp),
  agency: name(s.agency, s.agencyPlaceholder),
  officer: name(s.officer, s.officerPlaceholder, s.optionalHelp),
  agencyAddress: name(s.agencyAddress, s.addressPlaceholder),
  letterDate: field.text(s.letterDate, '', {
    placeholder: s.datePlaceholder,
    maxLength: 20,
    help: s.dateHelp,
  }),
  law: name(s.law, s.lawPlaceholder, s.lawHelp),
  records: field.text(s.records, '', {
    multiline: true,
    maxLength: MAX_TEXT,
    placeholder: s.recordsPlaceholder,
    help: s.recordsHelp,
  }),
  period: name(s.period, s.periodPlaceholder, s.optionalHelp),
  format: field.select(
    s.format,
    { electronic: s.formatElectronic, paper: s.formatPaper, inspect: s.formatInspect },
    'electronic',
  ),
  feeLimit: name(s.feeLimit, s.feeLimitPlaceholder, s.feeLimitHelp),
  feeWaiver: field.toggle(s.feeWaiver, false, { help: s.feeWaiverHelp }),
  purpose: name(s.purpose, s.purposePlaceholder, s.purposeHelp),
  pageSize: field.segmented(s.pageSize, { letter: s.letter, a4: s.a4, legal: s.legal }, 'letter', {
    help: s.pageSizeHelp,
  }),
} satisfies Fields;

export type Options = FieldValues<typeof fields>;
