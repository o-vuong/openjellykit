import { countyField, juryWaiverField, stateField } from '@/engines/us-contract';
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
  classification: field.select(
    s.classification,
    { none: s.classNone, exempt: s.classExempt, nonExempt: s.classNonExempt },
    'none',
    { help: s.classificationHelp },
  ),
  bonus: name(s.bonus, s.bonusPlaceholder, s.optionalHelp),
  equity: name(s.equity, s.equityPlaceholder, s.optionalHelp),
  leave: name(s.leave, s.leavePlaceholder, s.leaveHelp),
  benefits: name(s.benefits, s.benefitsPlaceholder, s.optionalHelp),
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
  customerNonSolicit: field.toggle(s.customerNonSolicit, false, {
    help: s.customerNonSolicitHelp,
  }),
  nonCompete: field.toggle(s.nonCompete, false, { help: s.nonCompeteHelp }),
  nonCompeteMonths: field.number(s.nonCompeteMonths, 6, {
    min: 1,
    max: 24,
    step: 1,
    unit: s.monthsUnit,
    when: (values) => values.nonCompete === true,
  }),
  nonCompeteArea: field.text(s.nonCompeteArea, '', {
    placeholder: s.nonCompeteAreaPlaceholder,
    maxLength: MAX_NAME,
    when: (values) => values.nonCompete === true,
  }),
  backgroundCheck: field.toggle(s.backgroundCheck, false),
  usState: stateField(),
  governingLaw: field.text(s.governingLaw, '', {
    placeholder: s.lawPlaceholder,
    maxLength: MAX_NAME,
    help: s.lawHelp,
    when: (values) => values.usState === 'none',
  }),
  county: countyField(),
  juryWaiver: juryWaiverField(),
  signer: name(s.signer, s.signerPlaceholder),
  pageSize: field.segmented(s.pageSize, { letter: s.letter, a4: s.a4, legal: s.legal }, 'letter', {
    help: s.pageSizeHelp,
  }),
} satisfies Fields;

export type Options = FieldValues<typeof fields>;
