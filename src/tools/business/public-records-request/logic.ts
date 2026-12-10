import {
  BLANK,
  answerLines,
  checkLength,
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
    [values.requester, s.requester],
    [values.requesterAddress, s.requesterAddress],
    [values.contact, s.contact],
    [values.agency, s.agency],
    [values.officer, s.officer],
    [values.agencyAddress, s.agencyAddress],
    [values.law, s.law],
    [values.period, s.period],
    [values.feeLimit, s.feeLimit],
    [values.purpose, s.purpose],
  ] as const) {
    checkLength(text, label, MAX_NAME);
  }
  checkLength(values.records, s.records, MAX_TEXT);
  const letterDate = writtenDate(values.letterDate);

  const requester = filled(values.requester);
  const officer = values.officer.trim();
  const records = answerLines(values.records);
  const contact = values.contact.trim();
  const format = {
    electronic: s.formatElectronicText,
    paper: s.formatPaperText,
    inspect: s.formatInspectText,
  }[values.format];
  const paragraph = (text: string): Block => ({ kind: 'paragraph', text });
  const lines = (...all: string[]): Block => ({
    kind: 'lines',
    lines: all.filter((line) => line.trim() !== '').map((line) => line.trim()),
  });

  return {
    title: s.title,
    blocks: [
      lines(requester, values.requesterAddress),
      lines(letterDate),
      lines(officer ? s.toOfficer(officer) : '', filled(values.agency), values.agencyAddress),
      { kind: 'title', text: s.title },
      paragraph(officer ? s.dearNamed(officer) : s.dear),
      paragraph(s.request(phrase(values.law))),
      { kind: 'lines', lines: records.length > 0 ? records : [BLANK, BLANK, BLANK] },
      ...(values.period.trim() ? [paragraph(s.periodText(phrase(values.period)))] : []),
      paragraph(format),
      paragraph(values.feeLimit.trim() ? s.feesLimit(phrase(values.feeLimit)) : s.feesEstimate),
      ...(values.feeWaiver
        ? [paragraph(values.purpose.trim() ? s.waiver(phrase(values.purpose)) : s.waiverPlain)]
        : []),
      paragraph(s.partial),
      paragraph(s.clarify),
      paragraph(s.timing),
      paragraph(s.thanks),
      lines(s.yours),
      { kind: 'signature', party: requester, role: s.requesterRole },
      ...(contact ? [lines(s.contactLine(contact))] : []),
    ],
  };
}
