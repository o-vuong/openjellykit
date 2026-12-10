import {
  answerLines,
  checkLength,
  checkWhole,
  filled,
  phrase,
  writtenDate,
  type Agreement,
  type Block,
} from '@/engines/agreement-document';
import { MAX_NAME, MAX_TEXT, type Options } from './options';
import { s } from './strings';

/** The letter for a set of answers. Empty answers become blanks to fill in by hand. */
export function buildAgreement(values: Options): Agreement {
  for (const [text, label] of [
    [values.sender, s.sender],
    [values.senderAddress, s.senderAddress],
    [values.recipient, s.recipient],
    [values.recipientAddress, s.recipientAddress],
    [values.amount, s.amount],
    [values.owedFor, s.owedFor],
    [values.signer, s.signer],
  ] as const) {
    checkLength(text, label, MAX_NAME);
  }
  checkLength(values.history, s.history, MAX_TEXT);
  checkLength(values.payTo, s.payTo, MAX_TEXT);
  checkWhole(values.deadlineDays, s.deadlineDays, 3, 90);
  const letterDate = writtenDate(values.letterDate);
  const due = values.dueDate.trim() === '' ? null : writtenDate(values.dueDate);

  const sender = filled(values.sender);
  const recipient = filled(values.recipient);
  const amount = phrase(values.amount);
  const history = answerLines(values.history);
  const payTo = answerLines(values.payTo);
  const next = {
    court: s.nextCourtText,
    collection: s.nextCollectionText,
    advice: s.nextAdviceText,
  }[values.nextStep];
  const paragraph = (text: string): Block => ({ kind: 'paragraph', text });
  const address = (who: string, where: string) => [who, ...(where.trim() ? [where.trim()] : [])];

  return {
    title: s.title,
    blocks: [
      { kind: 'lines', lines: address(sender, values.senderAddress) },
      { kind: 'lines', lines: [letterDate] },
      { kind: 'lines', lines: address(recipient, values.recipientAddress) },
      { kind: 'title', text: s.title },
      paragraph(s.dear(recipient)),
      paragraph(
        s.owes(sender, amount, phrase(values.owedFor)) +
          (due === null ? s.notReceived : s.wasDue(due)),
      ),
      ...(history.length > 0
        ? [paragraph(s.historyLead), { kind: 'lines', lines: history } as const]
        : []),
      paragraph(s.demand(amount, values.deadlineDays)),
      ...(payTo.length > 0
        ? [paragraph(s.payLead), { kind: 'lines', lines: payTo } as const]
        : [paragraph(s.payContact)]),
      ...(values.interest ? [paragraph(s.interestText)] : []),
      paragraph(next),
      ...(values.open ? [paragraph(s.openText)] : []),
      paragraph(s.paid),
      { kind: 'lines', lines: [s.yours] },
      { kind: 'signature', party: sender, signer: filled(values.signer) },
    ],
  };
}
