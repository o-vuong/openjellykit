import {
  BLANK,
  answerLines,
  checkLength,
  filled,
  numberClauses,
  phrase,
  writtenDate,
  type Agreement,
} from '@/engines/agreement-document';
import { severabilityClause } from '@/engines/us-contract';
import { MAX_NAME, MAX_TEXT, type Options } from './options';
import { s } from './strings';

/** The amendment for a set of answers. Empty answers become blanks to fill in by hand. */
export function buildAgreement(values: Options): Agreement {
  for (const [text, label] of [
    [values.firstParty, s.firstParty],
    [values.secondParty, s.secondParty],
    [values.agreementName, s.agreementName],
    [values.reason, s.reason],
    [values.firstSigner, s.firstSigner],
    [values.secondSigner, s.secondSigner],
  ] as const) {
    checkLength(text, label, MAX_NAME);
  }
  checkLength(values.changes, s.changes, MAX_TEXT);
  const date = writtenDate(values.effectiveDate);
  const agreementDate = writtenDate(values.agreementDate);
  const changeDate =
    values.changesEffective.trim() === '' ? null : writtenDate(values.changesEffective);

  const title = {
    none: s.titleNone,
    first: s.titleFirst,
    second: s.titleSecond,
    third: s.titleThird,
  }[values.number];
  const first = filled(values.firstParty);
  const second = filled(values.secondParty);
  const changes = answerLines(values.changes);

  return {
    title,
    blocks: [
      { kind: 'title', text: title },
      {
        kind: 'paragraph',
        text: s.opening(title, date, first, second, filled(values.agreementName), agreementDate),
      },
      ...(values.reason.trim()
        ? [{ kind: 'paragraph', text: s.background(phrase(values.reason)) } as const]
        : []),
      ...numberClauses([
        { heading: s.definitionsHeading, text: s.definitions },
        {
          heading: s.changesHeading,
          text: changeDate === null ? s.changesLead : s.changesLeadDated(changeDate),
          items: changes.length > 0 ? changes : [BLANK, BLANK, BLANK],
        },
        { heading: s.remainsHeading, text: s.remains },
        { heading: s.conflictHeading, text: s.conflict },
        { heading: s.authorityHeading, text: s.authority },
        values.noWaiver && { heading: s.noWaiverHeading, text: s.noWaiverText },
        severabilityClause(s.amendmentName),
        { heading: s.generalHeading, text: s.general },
      ]),
      { kind: 'paragraph', text: s.signatureLead },
      { kind: 'signature', party: first, signer: filled(values.firstSigner) },
      { kind: 'signature', party: second, signer: filled(values.secondSigner) },
    ],
  };
}
