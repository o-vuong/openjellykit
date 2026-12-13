import { attorneyFeesField, stateField } from '@/engines/us-contract';

const petsAllowed = (values: Record<string, unknown>) => values.pets !== 'no';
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
  occupants: name(s.occupants, s.occupantsPlaceholder, s.occupantsHelp),
  parking: name(s.parking, s.parkingPlaceholder, s.optionalHelp),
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
  earlyTermination: field.toggle(s.earlyTermination, false, {
    help: s.earlyTerminationHelp,
    when: (values) => values.term === 'fixed',
  }),
  earlyFee: field.text(s.earlyFee, '', {
    placeholder: s.earlyFeePlaceholder,
    maxLength: MAX_NAME,
    when: (values) => values.term === 'fixed' && values.earlyTermination === true,
  }),
  rentersInsurance: field.toggle(s.rentersInsurance, false),
  insuranceAmount: field.text(s.insuranceAmount, '', {
    placeholder: s.insurancePlaceholder,
    maxLength: MAX_NAME,
    when: (values) => values.rentersInsurance === true,
  }),
  leadPaint: field.toggle(s.leadPaint, false, { help: s.leadPaintHelp }),
  guarantor: field.toggle(s.guarantor, false, { help: s.guarantorHelp }),
  guarantorName: field.text(s.guarantorName, '', {
    placeholder: s.personPlaceholder,
    maxLength: MAX_NAME,
    when: (values) => values.guarantor === true,
  }),
  pets: field.select(s.pets, { no: s.petsNo, consent: s.petsConsent, yes: s.petsYes }, 'consent'),
  petComplaints: field.number(s.petComplaints, 2, {
    min: 2,
    max: 10,
    step: 1,
    help: s.petComplaintsHelp,
    when: petsAllowed,
  }),
  petRemovalDays: field.number(s.petRemovalDays, 14, {
    min: 3,
    max: 60,
    step: 1,
    unit: s.daysUnit,
    when: petsAllowed,
  }),
  assistanceAnimals: field.toggle(s.assistanceAnimals, true, { help: s.assistanceAnimalsHelp }),
  smoking: field.toggle(s.smoking, false),
  repairDeduct: field.toggle(s.repairDeduct, true, { help: s.repairDeductHelp }),
  repairDays: field.number(s.repairDays, 7, {
    min: 1,
    max: 30,
    step: 1,
    unit: s.daysUnit,
    help: s.repairDaysHelp,
    when: (values) => values.repairDeduct === true,
  }),
  repairCap: field.text(s.repairCap, s.repairCapDefault, {
    placeholder: s.repairCapDefault,
    maxLength: MAX_NAME,
    help: s.repairCapHelp,
    when: (values) => values.repairDeduct === true,
  }),
  smartLock: field.toggle(s.smartLock, true, { help: s.smartLockHelp }),
  attorneyFees: attorneyFeesField(),
  usState: stateField(),
  governingLaw: field.text(s.governingLaw, '', {
    placeholder: s.lawPlaceholder,
    maxLength: MAX_NAME,
    help: s.lawHelp,
    when: (values) => values.usState === 'none',
  }),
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
