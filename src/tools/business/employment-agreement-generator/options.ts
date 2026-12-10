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
  employee: name(s.employee, s.personPlaceholder),
  employeeAddress: name(s.employeeAddress, s.addressPlaceholder),
  startDate: date(s.startDate, s.dateHelp),
  endDate: date(s.endDate, s.endDateHelp),
  jobTitle: name(s.jobTitle, s.jobTitlePlaceholder),
  duties: field.text(s.duties, '', {
    multiline: true,
    maxLength: MAX_TEXT,
    placeholder: s.dutiesPlaceholder,
    help: s.dutiesHelp,
  }),
  location: name(s.location, s.locationPlaceholder),
  hoursPerWeek: field.number(s.hoursPerWeek, 40, { min: 1, max: 60, step: 1, unit: s.hoursUnit }),
  pay: name(s.pay, s.payPlaceholder, s.payHelp),
  payFrequency: field.select(
    s.payFrequency,
    { monthly: s.monthly, twiceMonthly: s.twiceMonthly, biweekly: s.biweekly, weekly: s.weekly },
    'monthly',
  ),
  leave: name(s.leave, s.leavePlaceholder, s.leaveHelp),
  probationMonths: field.number(s.probation, 3, {
    min: 0,
    max: 12,
    step: 1,
    unit: s.monthsUnit,
    help: s.probationHelp,
  }),
  ending: field.segmented(s.ending, { notice: s.endingNotice, atWill: s.endingAtWill }, 'notice', {
    help: s.endingHelp,
  }),
  noticeWeeks: field.number(s.noticeWeeks, 4, {
    min: 1,
    max: 26,
    step: 1,
    unit: s.weeksUnit,
    help: s.noticeHelp,
  }),
  inventions: field.toggle(s.inventions, true, { help: s.inventionsHelp }),
  nonSolicit: field.toggle(s.nonSolicit, false, { help: s.nonSolicitHelp }),
  governingLaw: name(s.governingLaw, s.lawPlaceholder, s.lawHelp),
  signer: name(s.signer, s.signerPlaceholder),
  pageSize: field.segmented(s.pageSize, { letter: s.letter, a4: s.a4 }, 'letter'),
} satisfies Fields;

export type Options = FieldValues<typeof fields>;
