import { stateField } from '@/engines/us-contract';
import { field, type Fields, type FieldValues } from '@/lib/fields';
import { s } from './strings';

export const MAX_NAME = 200;
export const MAX_TEXT = 1500;

const name = (label: string, placeholder: string, help?: string) =>
  field.text(label, '', { placeholder, maxLength: MAX_NAME, ...(help ? { help } : {}) });

export const fields = {
  principal: name(s.principal, s.personPlaceholder, s.principalHelp),
  principalAddress: name(s.principalAddress, s.addressPlaceholder),
  agent: name(s.agent, s.personPlaceholder, s.agentHelp),
  agentContact: name(s.agentContact, s.contactPlaceholder),
  alternate: name(s.alternate, s.personPlaceholder, s.alternateHelp),
  alternateContact: name(s.alternateContact, s.contactPlaceholder),
  alternate2: name(s.alternate2, s.personPlaceholder, s.alternateHelp),
  alternate2Contact: name(s.alternate2Contact, s.contactPlaceholder),
  docDate: field.text(s.docDate, '', {
    placeholder: s.datePlaceholder,
    maxLength: 20,
    help: s.dateHelp,
  }),
  effective: field.segmented(
    s.effective,
    { incapacity: s.effectiveIncapacity, now: s.effectiveNow },
    'incapacity',
    { help: s.effectiveHelp },
  ),
  lifeSupport: field.select(
    s.lifeSupport,
    { agent: s.lifeAgent, comfort: s.lifeComfort, prolong: s.lifeProlong },
    'agent',
    { help: s.lifeSupportHelp },
  ),
  tubeFeeding: field.toggle(s.tubeFeeding, true, {
    help: s.tubeFeedingHelp,
    when: (values) => values.lifeSupport !== 'prolong',
  }),
  organs: field.select(
    s.organs,
    { agent: s.organsAgent, donate: s.organsDonate, none: s.organsNone },
    'agent',
  ),
  afterDeath: field.toggle(s.afterDeath, true),
  wishes: field.text(s.wishes, '', {
    multiline: true,
    maxLength: MAX_TEXT,
    placeholder: s.wishesPlaceholder,
    help: s.wishesHelp,
  }),
  guardian: field.toggle(s.guardian, true, { help: s.guardianHelp }),
  revokePrior: field.toggle(s.revokePrior, true),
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
  notarize: field.toggle(s.notarize, false, { help: s.notarizeHelp }),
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
  agentSigns: field.toggle(s.agentSigns, false, { help: s.agentSignsHelp }),
  pageSize: field.segmented(s.pageSize, { letter: s.letter, a4: s.a4, legal: s.legal }, 'letter', {
    help: s.pageSizeHelp,
  }),
} satisfies Fields;

export type Options = FieldValues<typeof fields>;
