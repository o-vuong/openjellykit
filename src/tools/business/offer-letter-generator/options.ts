import { field, type Fields, type FieldValues } from '@/lib/fields';
import { s } from './strings';

export const MAX_NAME = 200;
export const MAX_TEXT = 1200;

const name = (label: string, placeholder: string, help?: string) =>
  field.text(label, '', { placeholder, maxLength: MAX_NAME, ...(help ? { help } : {}) });
const date = (label: string, help?: string) =>
  field.text(label, '', {
    placeholder: s.datePlaceholder,
    maxLength: 20,
    ...(help ? { help } : {}),
  });

export const fields = {
  employer: name(s.employer, s.employerPlaceholder),
  employerAddress: name(s.employerAddress, s.addressPlaceholder),
  candidate: name(s.candidate, s.personPlaceholder),
  candidateAddress: name(s.candidateAddress, s.addressPlaceholder),
  letterDate: date(s.letterDate, s.dateHelp),
  jobTitle: name(s.jobTitle, s.jobTitlePlaceholder),
  hours: field.segmented(s.hours, { full: s.fullTime, part: s.partTime }, 'full'),
  startDate: date(s.startDate),
  manager: name(s.manager, s.managerPlaceholder),
  location: name(s.location, s.locationPlaceholder),
  pay: name(s.pay, s.payPlaceholder, s.payHelp),
  payFrequency: field.select(
    s.payFrequency,
    { monthly: s.monthly, twiceMonthly: s.twiceMonthly, biweekly: s.biweekly, weekly: s.weekly },
    'monthly',
  ),
  bonus: name(s.bonus, s.bonusPlaceholder, s.optionalHelp),
  leave: name(s.leave, s.leavePlaceholder, s.optionalHelp),
  benefits: field.text(s.benefits, '', {
    multiline: true,
    maxLength: MAX_TEXT,
    placeholder: s.benefitsPlaceholder,
    help: s.benefitsHelp,
  }),
  probationMonths: field.number(s.probation, 0, {
    min: 0,
    max: 12,
    step: 1,
    unit: s.monthsUnit,
    help: s.probationHelp,
  }),
  atWill: field.toggle(s.atWill, false, { help: s.atWillHelp }),
  rightToWork: field.toggle(s.rightToWork, true),
  backgroundCheck: field.toggle(s.backgroundCheck, false),
  references: field.toggle(s.references, false),
  acceptBy: date(s.acceptBy, s.acceptByHelp),
  signer: name(s.signer, s.signerPlaceholder),
  pageSize: field.segmented(s.pageSize, { letter: s.letter, a4: s.a4, legal: s.legal }, 'letter', {
    help: s.pageSizeHelp,
  }),
} satisfies Fields;

export type Options = FieldValues<typeof fields>;
