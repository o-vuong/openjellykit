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
    [values.employer, s.employer],
    [values.employerAddress, s.employerAddress],
    [values.candidate, s.candidate],
    [values.candidateAddress, s.candidateAddress],
    [values.jobTitle, s.jobTitle],
    [values.manager, s.manager],
    [values.location, s.location],
    [values.pay, s.pay],
    [values.bonus, s.bonus],
    [values.leave, s.leave],
    [values.signer, s.signer],
  ] as const) {
    checkLength(text, label, MAX_NAME);
  }
  checkLength(values.benefits, s.benefits, MAX_TEXT);
  checkWhole(values.probationMonths, s.probation, 0, 12);
  const letterDate = writtenDate(values.letterDate);
  const start = writtenDate(values.startDate);
  const acceptBy = values.acceptBy.trim() === '' ? null : writtenDate(values.acceptBy);

  const employer = filled(values.employer);
  const candidate = filled(values.candidate);
  const benefits = answerLines(values.benefits);
  const frequency = {
    monthly: s.frequencyMonthly,
    twiceMonthly: s.frequencyTwiceMonthly,
    biweekly: s.frequencyBiweekly,
    weekly: s.frequencyWeekly,
  }[values.payFrequency];
  const conditions = [
    ...(values.rightToWork ? [s.conditionRightToWork] : []),
    ...(values.backgroundCheck ? [s.conditionBackground] : []),
    ...(values.references ? [s.conditionReferences] : []),
    s.conditionAgreements,
  ];
  const paragraph = (text: string): Block => ({ kind: 'paragraph', text });
  const address = (who: string, where: string) => [who, ...(where.trim() ? [where.trim()] : [])];

  return {
    title: s.title,
    blocks: [
      { kind: 'lines', lines: address(employer, values.employerAddress) },
      { kind: 'lines', lines: [letterDate] },
      { kind: 'lines', lines: address(candidate, values.candidateAddress) },
      { kind: 'title', text: s.title },
      paragraph(s.dear(candidate)),
      paragraph(
        s.offer(
          employer,
          phrase(values.jobTitle),
          values.hours === 'full' ? s.hoursFull : s.hoursPart,
        ),
      ),
      paragraph(s.start(start, phrase(values.manager), phrase(values.location))),
      paragraph(s.payText(phrase(values.pay), frequency)),
      ...(values.bonus.trim() ? [paragraph(s.bonusText(phrase(values.bonus)))] : []),
      ...(values.leave.trim() ? [paragraph(s.leaveText(phrase(values.leave)))] : []),
      ...(benefits.length > 0
        ? [paragraph(s.benefitsLead), { kind: 'lines', lines: benefits } as const]
        : []),
      ...(values.probationMonths > 0 ? [paragraph(s.probationText(values.probationMonths))] : []),
      ...(values.atWill ? [paragraph(s.atWillText(employer))] : []),
      paragraph(s.conditionsLead),
      { kind: 'lines', lines: conditions },
      paragraph(acceptBy === null ? s.acceptOpen : s.acceptDeadline(acceptBy)),
      paragraph(s.closing),
      { kind: 'lines', lines: [s.yours] },
      { kind: 'signature', party: employer, signer: filled(values.signer) },
      paragraph(s.acceptance(employer)),
      { kind: 'signature', party: candidate, role: s.acceptedBy },
    ],
  };
}
