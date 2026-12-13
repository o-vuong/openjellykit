import { stateField } from '@/engines/us-contract';
import { field, type Fields, type FieldValue, type FieldValues } from '@/lib/fields';
import { s } from './strings';

export const MAX_NAME = 200;
export const MAX_TEXT = 1500;

type Values = Record<string, FieldValue>;

const name = (label: string, placeholder: string, help?: string) =>
  field.text(label, '', { placeholder, maxLength: MAX_NAME, ...(help ? { help } : {}) });

const general = (values: Values) => values.scope === 'general';
const limited = (values: Values) => values.scope === 'limited';
/** The subjects are chosen one by one only once “all subjects” is switched off. */
const choosing = (values: Values) => general(values) && values.allPowers === false;
const subject = (label: string) => field.toggle(label, true, { when: choosing });

/** The subjects of general authority, in the order the document lists them. */
export const SUBJECTS = [
  'realProperty',
  'personalProperty',
  'investments',
  'banking',
  'business',
  'insurance',
  'estates',
  'claims',
  'family',
  'benefits',
  'retirement',
  'taxes',
  'digital',
] as const;
export type Subject = (typeof SUBJECTS)[number];

export const fields = {
  principal: name(s.principal, s.personPlaceholder, s.principalHelp),
  principalAddress: name(s.principalAddress, s.addressPlaceholder),
  agent: name(s.agent, s.personPlaceholder, s.agentHelp),
  agentAddress: name(s.agentAddress, s.addressPlaceholder),
  successor: name(s.successor, s.personPlaceholder, s.successorHelp),
  successorAddress: name(s.successorAddress, s.addressPlaceholder),
  docDate: field.text(s.docDate, '', {
    placeholder: s.datePlaceholder,
    maxLength: 20,
    help: s.dateHelp,
  }),
  scope: field.segmented(s.scope, { general: s.scopeGeneral, limited: s.scopeLimited }, 'general', {
    help: s.scopeHelp,
  }),
  allPowers: field.toggle(s.allPowers, true, { help: s.allPowersHelp, when: general }),
  realProperty: subject(s.realProperty),
  personalProperty: subject(s.personalProperty),
  investments: subject(s.investments),
  banking: subject(s.banking),
  business: subject(s.business),
  insurance: subject(s.insurance),
  estates: subject(s.estates),
  claims: subject(s.claims),
  family: subject(s.family),
  benefits: subject(s.benefits),
  retirement: subject(s.retirement),
  taxes: subject(s.taxes),
  digital: subject(s.digital),
  task: field.text(s.task, '', {
    multiline: true,
    maxLength: MAX_TEXT,
    placeholder: s.taskPlaceholder,
    help: s.taskHelp,
    when: limited,
  }),
  expires: field.text(s.expires, '', {
    placeholder: s.datePlaceholder,
    maxLength: 20,
    help: s.expiresHelp,
    when: limited,
  }),
  gifts: field.select(
    s.gifts,
    { none: s.giftsNone, limited: s.giftsLimited, any: s.giftsAny },
    'none',
    { help: s.giftsHelp, when: general },
  ),
  beneficiaries: field.toggle(s.beneficiaries, false, { help: s.expressHelp, when: general }),
  trusts: field.toggle(s.trusts, false, { help: s.expressHelp, when: general }),
  delegate: field.toggle(s.delegate, false, { help: s.delegateHelp, when: general }),
  durable: field.toggle(s.durable, true, { help: s.durableHelp }),
  effective: field.segmented(
    s.effective,
    { now: s.effectiveNow, incapacity: s.effectiveIncapacity },
    'now',
    { help: s.effectiveHelp, when: (values) => values.durable === true },
  ),
  doctors: field.segmented(s.doctors, { one: s.doctorsOne, two: s.doctorsTwo }, 'one', {
    when: (values) =>
      values.durable === true && values.effective === 'incapacity' && values.usState !== 'FL',
  }),
  compensation: field.segmented(
    s.compensation,
    { expenses: s.compensationExpenses, reasonable: s.compensationReasonable },
    'expenses',
  ),
  monitor: name(s.monitor, s.personPlaceholder, s.monitorHelp),
  guardian: field.toggle(s.guardian, true, { help: s.guardianHelp, when: general }),
  revokePrior: field.toggle(s.revokePrior, false, { help: s.revokePriorHelp }),
  usState: stateField(),
  governingLaw: field.text(s.governingLaw, '', {
    placeholder: s.lawPlaceholder,
    maxLength: MAX_NAME,
    help: s.lawHelp,
    when: (values) => values.usState === 'none',
  }),
  witnesses: field.segmented(
    s.witnesses,
    { none: s.witnessesNone, one: s.witnessesOne, two: s.witnessesTwo },
    'two',
    { help: s.witnessesHelp },
  ),
  notarize: field.toggle(s.notarize, true, { help: s.notarizeHelp }),
  notaryState: field.text(s.notaryState, '', {
    placeholder: s.notaryStatePlaceholder,
    maxLength: MAX_NAME,
    when: (values) => values.notarize === true && values.usState === 'none',
  }),
  notaryCounty: field.text(s.notaryCounty, '', {
    placeholder: s.notaryCountyPlaceholder,
    maxLength: MAX_NAME,
    when: (values) => values.notarize === true,
  }),
  agentSigns: field.toggle(s.agentSigns, true, { help: s.agentSignsHelp }),
  pageSize: field.segmented(s.pageSize, { letter: s.letter, a4: s.a4, legal: s.legal }, 'letter', {
    help: s.pageSizeHelp,
  }),
} satisfies Fields;

export type Options = FieldValues<typeof fields>;
