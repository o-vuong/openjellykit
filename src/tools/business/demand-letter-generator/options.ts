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
  sender: name(s.sender, s.partyPlaceholder),
  senderAddress: name(s.senderAddress, s.addressPlaceholder),
  recipient: name(s.recipient, s.partyPlaceholder),
  recipientAddress: name(s.recipientAddress, s.addressPlaceholder),
  letterDate: date(s.letterDate, s.dateHelp),
  amount: name(s.amount, s.amountPlaceholder, s.amountHelp),
  owedFor: name(s.owedFor, s.owedForPlaceholder, s.owedForHelp),
  dueDate: date(s.dueDate, s.dueDateHelp),
  history: field.text(s.history, '', {
    multiline: true,
    maxLength: MAX_TEXT,
    placeholder: s.historyPlaceholder,
    help: s.historyHelp,
  }),
  deadlineDays: field.number(s.deadlineDays, 14, { min: 3, max: 90, step: 1, unit: s.daysUnit }),
  payTo: field.text(s.payTo, '', {
    multiline: true,
    maxLength: MAX_TEXT,
    placeholder: s.payToPlaceholder,
    help: s.payToHelp,
  }),
  interest: field.toggle(s.interest, false, { help: s.interestHelp }),
  nextStep: field.select(
    s.nextStep,
    { court: s.nextCourt, collection: s.nextCollection, advice: s.nextAdvice },
    'court',
  ),
  open: field.toggle(s.open, true, { help: s.openHelp }),
  signer: name(s.signer, s.signerPlaceholder),
  pageSize: field.segmented(s.pageSize, { letter: s.letter, a4: s.a4, legal: s.legal }, 'letter', {
    help: s.pageSizeHelp,
  }),
} satisfies Fields;

export type Options = FieldValues<typeof fields>;
