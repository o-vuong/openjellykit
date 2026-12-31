import { field, type Fields, type FieldValue, type FieldValues } from '@/lib/fields';
import { MAX_TERM_LENGTH } from './limits';
import { s } from './strings';

const chosen = { when: (values: Record<string, FieldValue>) => values.look === 'custom' };

export const fields = {
  look: field.select(
    s.look,
    { personal: s.lookPersonal, health: s.lookHealth, custom: s.lookCustom },
    'personal',
  ),
  mask: field.select(
    s.maskStyle,
    { label: s.maskLabel, block: s.maskBlock, asterisk: s.maskAsterisk, partial: s.maskPartial },
    'label',
  ),
  keepYear: field.toggle(s.keepYear, false, {
    help: s.keepYearHelp,
    when: (values) => values.look === 'health' || (values.look === 'custom' && !!values.dates),
  }),
  names: field.toggle(s.names, true, chosen),
  places: field.toggle(s.places, true, chosen),
  emails: field.toggle(s.emails, true, chosen),
  phones: field.toggle(s.phones, true, chosen),
  dates: field.toggle(s.dates, true, chosen),
  government: field.toggle(s.government, true, chosen),
  medical: field.toggle(s.medical, true, chosen),
  cards: field.toggle(s.cards, true, chosen),
  licenses: field.toggle(s.licenses, true, chosen),
  devices: field.toggle(s.devices, true, chosen),
  ips: field.toggle(s.ips, true, chosen),
  online: field.toggle(s.online, true, chosen),
  other: field.toggle(s.other, true, chosen),
  terms: field.text(s.terms, '', {
    multiline: true,
    // Off with the spelling check: some browsers send what they check to a server.
    mono: true,
    placeholder: s.termsPlaceholder,
    help: s.termsHelp,
    maxLength: MAX_TERM_LENGTH * 50,
  }),
} satisfies Fields;

export type Options = FieldValues<typeof fields>;
