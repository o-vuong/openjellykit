import {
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
    [values.employer, s.employer],
    [values.employerAddress, s.employerAddress],
    [values.employee, s.employee],
    [values.employeeAddress, s.employeeAddress],
    [values.jobTitle, s.jobTitle],
    [values.severance, s.severance],
    [values.benefitsEnd, s.benefitsEnd],
    [values.contact, s.contact],
    [values.signer, s.signer],
  ] as const) {
    checkLength(text, label, MAX_NAME);
  }
  checkLength(values.details, s.details, MAX_TEXT);
  checkLength(values.property, s.property, MAX_TEXT);
  const letterDate = writtenDate(values.letterDate);
  const lastDay = writtenDate(values.lastDay);
  const finalPay = values.finalPayDate.trim() === '' ? null : writtenDate(values.finalPayDate);

  const employer = filled(values.employer);
  const employee = filled(values.employee);
  const property = answerLines(values.property);
  const reason = {
    unstated: null,
    redundancy: s.reasonRedundancyText,
    performance: s.reasonPerformanceText,
    misconduct: s.reasonMisconductText,
    probation: s.reasonProbationText,
    fixedTerm: s.reasonFixedTermText,
  }[values.reason];
  const notice = { worked: s.noticeWorkedText, paid: s.noticePaidText, none: s.noticeNoneText }[
    values.notice
  ];
  const optional = (text: string, write: (value: string) => string): Block[] =>
    text.trim() ? [{ kind: 'paragraph', text: write(phrase(text)) }] : [];
  const paragraph = (text: string): Block => ({ kind: 'paragraph', text });
  const address = (who: string, where: string) => [who, ...(where.trim() ? [where.trim()] : [])];

  return {
    title: s.title,
    blocks: [
      { kind: 'lines', lines: address(employer, values.employerAddress) },
      { kind: 'lines', lines: [letterDate] },
      { kind: 'lines', lines: address(employee, values.employeeAddress) },
      { kind: 'title', text: s.title },
      paragraph(s.dear(employee)),
      paragraph(
        values.jobTitle.trim()
          ? s.openingWithTitle(employer, phrase(values.jobTitle), lastDay)
          : s.opening(employer, lastDay),
      ),
      ...(reason === null ? [] : [paragraph(reason)]),
      ...(reason === null ? [] : optional(values.details, s.detailsText)),
      paragraph(notice),
      paragraph(
        (finalPay === null ? s.finalPayByLaw : s.finalPayOn(finalPay)) +
          (values.leavePaid ? s.leavePaidText : ''),
      ),
      ...optional(values.severance, s.severanceText),
      ...optional(values.benefitsEnd, s.benefitsText),
      ...(property.length > 0
        ? [paragraph(s.propertyLead), { kind: 'lines', lines: property } as const]
        : []),
      ...(values.confidentiality ? [paragraph(s.confidentialityText)] : []),
      ...optional(values.contact, s.contactText),
      paragraph(s.closing),
      { kind: 'lines', lines: [s.yours] },
      { kind: 'signature', party: employer, signer: filled(values.signer) },
      ...(values.acknowledgement
        ? [
            paragraph(s.receipt),
            { kind: 'signature', party: employee, role: s.receivedBy } as const,
          ]
        : []),
    ],
  };
}
