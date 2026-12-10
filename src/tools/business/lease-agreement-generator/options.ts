import { field, type Fields, type FieldValues } from '@/lib/fields';
import { s } from './strings';

export const MAX_NAME = 200;
export const MAX_TEXT = 1000;

const name = (label: string, placeholder: string, help?: string) =>
  field.text(label, '', { placeholder, maxLength: MAX_NAME, ...(help ? { help } : {}) });
const date = (label: string, help?: string) =>
  field.text(label, '', {
    placeholder: s.datePlaceholder,
    maxLength: 20,
    ...(help ? { help } : {}),
  });

export const fields = {
  landlord: name(s.landlord, s.personPlaceholder),
  landlordAddress: name(s.landlordAddress, s.addressPlaceholder),
  tenant: name(s.tenant, s.tenantPlaceholder, s.tenantHelp),
  property: name(s.property, s.propertyPlaceholder),
  furnished: field.toggle(s.furnished, false),
  term: field.segmented(s.term, { fixed: s.termFixed, monthly: s.termMonthly }, 'fixed'),
  startDate: date(s.startDate, s.dateHelp),
  endDate: date(s.endDate, s.endDateHelp),
  noticeDays: field.number(s.noticeDays, 30, {
    min: 7,
    max: 180,
    step: 1,
    unit: s.daysUnit,
    help: s.noticeHelp,
  }),
  rent: name(s.rent, s.rentPlaceholder, s.rentHelp),
  dueDay: field.number(s.dueDay, 1, { min: 1, max: 28, step: 1, help: s.dueDayHelp }),
  lateFee: name(s.lateFee, s.lateFeePlaceholder, s.optionalHelp),
  deposit: name(s.deposit, s.depositPlaceholder, s.optionalHelp),
  utilities: field.select(
    s.utilities,
    { tenant: s.utilitiesTenant, landlord: s.utilitiesLandlord, split: s.utilitiesSplit },
    'tenant',
  ),
  includedUtilities: field.text(s.includedUtilities, '', {
    multiline: true,
    maxLength: MAX_TEXT,
    placeholder: s.includedPlaceholder,
    help: s.includedHelp,
  }),
  pets: field.select(s.pets, { no: s.petsNo, consent: s.petsConsent, yes: s.petsYes }, 'consent'),
  smoking: field.toggle(s.smoking, false),
  governingLaw: name(s.governingLaw, s.lawPlaceholder, s.lawHelp),
  pageSize: field.segmented(s.pageSize, { letter: s.letter, a4: s.a4 }, 'letter'),
} satisfies Fields;

export type Options = FieldValues<typeof fields>;
