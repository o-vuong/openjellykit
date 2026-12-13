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
  jobTitle: name(s.jobTitle, s.jobTitlePlaceholder, s.optionalHelp),
  letterDate: date(s.letterDate, s.dateHelp),
  lastDay: date(s.lastDay),
  reason: field.select(
    s.reason,
    {
      unstated: s.reasonUnstated,
      redundancy: s.reasonRedundancy,
      performance: s.reasonPerformance,
      misconduct: s.reasonMisconduct,
      probation: s.reasonProbation,
      fixedTerm: s.reasonFixedTerm,
    },
    'unstated',
    { help: s.reasonHelp },
  ),
  details: field.text(s.details, '', {
    multiline: true,
    maxLength: MAX_TEXT,
    placeholder: s.detailsPlaceholder,
    help: s.detailsHelp,
  }),
  notice: field.select(
    s.notice,
    { worked: s.noticeWorked, paid: s.noticePaid, none: s.noticeNone },
    'worked',
  ),
  finalPayDate: date(s.finalPayDate, s.finalPayHelp),
  leavePaid: field.toggle(s.leavePaid, true),
  severance: name(s.severance, s.severancePlaceholder, s.optionalHelp),
  benefitsEnd: name(s.benefitsEnd, s.benefitsEndPlaceholder, s.optionalHelp),
  property: field.text(s.property, s.propertyDefault, {
    multiline: true,
    maxLength: MAX_TEXT,
    help: s.propertyHelp,
  }),
  confidentiality: field.toggle(s.confidentiality, true),
  contact: name(s.contact, s.contactPlaceholder, s.optionalHelp),
  signer: name(s.signer, s.signerPlaceholder),
  acknowledgement: field.toggle(s.acknowledgement, true, { help: s.acknowledgementHelp }),
  pageSize: field.segmented(s.pageSize, { letter: s.letter, a4: s.a4, legal: s.legal }, 'letter', {
    help: s.pageSizeHelp,
  }),
} satisfies Fields;

export type Options = FieldValues<typeof fields>;
