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
import {
  atWillLimited,
  checkCounty,
  closingClauses,
  closingWarnings,
  customerNonSolicitVoid,
  inventionStatute,
  isState,
  nonCompeteVoid,
  noticesClause,
  severabilityClause,
  STATE_NAMES,
  warn,
} from '@/engines/us-contract';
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
    [values.bonus, s.bonus],
    [values.equity, s.equity],
    [values.benefits, s.benefits],
    [values.nonCompeteArea, s.nonCompeteArea],
    [values.signer, s.signer],
  ] as const) {
    checkLength(text, label, MAX_NAME);
  }
  checkLength(values.duties, s.duties, MAX_TEXT);
  checkWhole(values.hoursPerWeek, s.hoursPerWeek, 1, 60);
  checkWhole(values.probationMonths, s.probation, 0, 12);
  checkWhole(values.noticeWeeks, s.noticeWeeks, 1, 26);
  checkWhole(values.nonCompeteMonths, s.nonCompeteMonths, 1, 24);
  checkCounty(values.county);
  const state = isState(values.usState) ? values.usState : null;
  const statute = state ? inventionStatute(state) : null;
  const classification = { none: '', exempt: s.payExempt, nonExempt: s.payNonExempt }[
    values.classification
  ];
  const conditions = state
    ? s.eligibility + (values.backgroundCheck ? s.background : '')
    : values.backgroundCheck
      ? s.backgroundOnly
      : null;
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
          text: atWill
            ? s.probationAtWill(values.probationMonths)
            : s.probationText(values.probationMonths),
        },
        { heading: s.placeHeading, text: s.place(phrase(values.location), values.hoursPerWeek) },
        { heading: s.payHeading, text: s.payText(phrase(values.pay), frequency) + classification },
        values.bonus.trim() !== '' && {
          heading: s.bonusHeading,
          text: s.bonusText(phrase(values.bonus)),
        },
        values.equity.trim() !== '' && {
          heading: s.equityHeading,
          text: s.equityText(phrase(values.equity)),
        },
        {
          heading: s.leaveHeading,
          text:
            (values.leave.trim() ? s.leaveStated(phrase(values.leave)) : s.leaveByPolicy) +
            (values.benefits.trim() ? s.benefitsNamed(phrase(values.benefits)) : ''),
        },
        conditions !== null && { heading: s.eligibilityHeading, text: conditions },
        { heading: s.confidentialityHeading, text: s.confidentialityText },
        values.inventions && {
          heading: s.inventionsHeading,
          text: s.inventionsText + (statute ? s.inventionsNotice(statute) : ''),
        },
        { heading: s.conflictsHeading, text: s.conflicts },
        { heading: s.endingHeading, text: ending },
        { heading: s.returnHeading, text: s.returnText },
        values.nonSolicit && { heading: s.nonSolicitHeading, text: s.nonSolicitText },
        values.customerNonSolicit &&
          !(state && customerNonSolicitVoid(state)) && {
            heading: s.customerHeading,
            text: s.customerText,
          },
        values.nonCompete &&
          !(state && nonCompeteVoid(state)) && {
            heading: s.nonCompeteHeading,
            text: s.nonCompeteText(values.nonCompeteMonths, phrase(values.nonCompeteArea)),
          },
        noticesClause(s.agreementName),
        ...closingClauses({
          document: s.agreementName,
          usState: values.usState,
          governingLaw: values.governingLaw,
          county: values.county,
          juryWaiver: values.juryWaiver,
          courts: state !== null,
          lawTail: s.lawTail,
        }),
        severabilityClause(s.agreementName),
        { heading: s.generalHeading, text: s.general },
      ]),
      { kind: 'paragraph', text: s.signatureLead },
      { kind: 'signature', party: filled(values.employer), signer: filled(values.signer) },
      { kind: 'signature', party: filled(values.employee), role: s.employeeRole },
    ],
  };
}

/** What these answers run into under the chosen state's law. Shown beside the document. */
export function warnings(values: Options): string[] {
  const state = values.usState;
  if (!isState(state)) return values.nonCompete ? [warn.nonCompeteGeneral] : [];
  const name = STATE_NAMES[state];
  return [
    ...(values.nonCompete
      ? [nonCompeteVoid(state) ? warn.nonCompete(name) : warn.nonCompeteGeneral]
      : []),
    ...(values.customerNonSolicit && customerNonSolicitVoid(state)
      ? [warn.customerNonSolicit(name)]
      : []),
    ...(values.ending === 'atWill' && atWillLimited(state) ? [warn.atWill] : []),
    ...closingWarnings(values),
  ];
}
