import {
  answerLines,
  checkLength,
  checkWhole,
  filled,
  numberClauses,
  partyText,
  phrase,
  writtenDate,
  type Agreement,
} from '@/engines/agreement-document';
import { MAX_NAME, MAX_TEXT, type Options } from './options';
import { s } from './strings';

/** The agreement for a set of answers. Empty answers become blanks to fill in by hand. */
export function buildAgreement(values: Options): Agreement {
  for (const [text, label] of [
    [values.employer, s.employer],
    [values.employerAddress, s.employerAddress],
    [values.employee, s.employee],
    [values.employeeAddress, s.employeeAddress],
    [values.jobTitle, s.jobTitle],
    [values.location, s.location],
    [values.pay, s.pay],
    [values.leave, s.leave],
    [values.governingLaw, s.governingLaw],
    [values.signer, s.signer],
  ] as const) {
    checkLength(text, label, MAX_NAME);
  }
  checkLength(values.duties, s.duties, MAX_TEXT);
  checkWhole(values.hoursPerWeek, s.hoursPerWeek, 1, 60);
  checkWhole(values.probationMonths, s.probation, 0, 12);
  checkWhole(values.noticeWeeks, s.noticeWeeks, 1, 26);
  const start = writtenDate(values.startDate);
  const end = values.endDate.trim() === '' ? null : writtenDate(values.endDate);

  const duties = answerLines(values.duties);
  const jobTitle = phrase(values.jobTitle);
  const frequency = {
    monthly: s.frequencyMonthly,
    twiceMonthly: s.frequencyTwiceMonthly,
    biweekly: s.frequencyBiweekly,
    weekly: s.frequencyWeekly,
  }[values.payFrequency];
  const atWill = values.ending === 'atWill';
  const probation = values.probationMonths > 0;
  // During probation the notice is one week, or the full notice when that is shorter.
  const ending = atWill
    ? s.endingAtWillText
    : s.endingNoticeText(values.noticeWeeks) +
      (probation && values.noticeWeeks > 1 ? s.endingProbation(1) : '');

  return {
    title: s.title,
    blocks: [
      { kind: 'title', text: s.title },
      {
        kind: 'paragraph',
        text: s.opening(
          start,
          partyText(values.employer, values.employerAddress),
          partyText(values.employee, values.employeeAddress),
        ),
      },
      ...numberClauses([
        duties.length > 0
          ? {
              heading: s.positionHeading,
              text: s.positionWithDuties(jobTitle),
              items: duties,
              after: s.positionTail,
            }
          : { heading: s.positionHeading, text: s.position(jobTitle) },
        { heading: s.termHeading, text: end === null ? s.termPermanent : s.termFixed(end) },
        probation && {
          heading: s.probationHeading,
          text: s.probationText(values.probationMonths),
        },
        { heading: s.placeHeading, text: s.place(phrase(values.location), values.hoursPerWeek) },
        { heading: s.payHeading, text: s.payText(phrase(values.pay), frequency) },
        {
          heading: s.leaveHeading,
          text: values.leave.trim() ? s.leaveStated(phrase(values.leave)) : s.leaveByPolicy,
        },
        { heading: s.confidentialityHeading, text: s.confidentialityText },
        values.inventions && { heading: s.inventionsHeading, text: s.inventionsText },
        { heading: s.conflictsHeading, text: s.conflicts },
        { heading: s.endingHeading, text: ending },
        { heading: s.returnHeading, text: s.returnText },
        values.nonSolicit && { heading: s.nonSolicitHeading, text: s.nonSolicitText },
        { heading: s.lawHeading, text: s.law(filled(values.governingLaw)) },
        { heading: s.generalHeading, text: s.general },
      ]),
      { kind: 'paragraph', text: s.signatureLead },
      { kind: 'signature', party: filled(values.employer), signer: filled(values.signer) },
      { kind: 'signature', party: filled(values.employee), role: s.employeeRole },
    ],
  };
}
