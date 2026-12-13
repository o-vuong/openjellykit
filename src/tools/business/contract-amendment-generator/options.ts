import { field, type Fields, type FieldValues } from '@/lib/fields';
import { s } from './strings';

export const MAX_NAME = 200;
export const MAX_TEXT = 3000;

const name = (label: string, placeholder: string, help?: string) =>
  field.text(label, '', { placeholder, maxLength: MAX_NAME, ...(help ? { help } : {}) });
const date = (label: string, help?: string) =>
  field.text(label, '', {
    placeholder: s.datePlaceholder,
    maxLength: 20,
    ...(help ? { help } : {}),
  });

export const fields = {
  firstParty: name(s.firstParty, s.partyPlaceholder),
  secondParty: name(s.secondParty, s.partyPlaceholder),
  agreementName: name(s.agreementName, s.agreementPlaceholder, s.agreementHelp),
  agreementDate: date(s.agreementDate),
  number: field.select(
    s.number,
    { none: s.numberNone, first: s.numberFirst, second: s.numberSecond, third: s.numberThird },
    'none',
  ),
  effectiveDate: date(s.effectiveDate, s.dateHelp),
  changesEffective: date(s.changesEffective, s.changesEffectiveHelp),
  changes: field.text(s.changes, '', {
    multiline: true,
    maxLength: MAX_TEXT,
    placeholder: s.changesPlaceholder,
    help: s.changesHelp,
  }),
  reason: field.text(s.reason, '', {
    maxLength: MAX_NAME,
    placeholder: s.reasonPlaceholder,
    help: s.reasonHelp,
  }),
  noWaiver: field.toggle(s.noWaiver, true, { help: s.noWaiverHelp }),
  firstSigner: name(s.firstSigner, s.signerPlaceholder),
  secondSigner: name(s.secondSigner, s.signerPlaceholder),
  pageSize: field.segmented(s.pageSize, { letter: s.letter, a4: s.a4, legal: s.legal }, 'letter', {
    help: s.pageSizeHelp,
  }),
} satisfies Fields;

export type Options = FieldValues<typeof fields>;
