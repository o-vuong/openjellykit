import {
  BLANK,
  answerLines,
  checkLength,
  checkWhole,
  filled,
  numberClauses,
  phrase,
  writtenDate,
  type Agreement,
} from '@/engines/agreement-document';
import {
  checkCounty,
  closingClauses,
  closingWarnings,
  noticesClause,
  severabilityClause,
} from '@/engines/us-contract';
import { MAX_NAME, MAX_TEXT, type Options } from './options';
import { s } from './strings';

/** The lines of a list answer, or three blank lines to complete by hand. */
const listOrBlanks = (text: string): string[] => {
  const lines = answerLines(text);
  return lines.length > 0 ? lines : [BLANK, BLANK, BLANK];
};

/** The statement of work for a set of answers. Empty answers become blanks to fill in by hand. */
export function buildAgreement(values: Options): Agreement {
  for (const [text, label] of [
    [values.masterAgreement, s.masterAgreement],
    [values.project, s.project],
    [values.client, s.client],
    [values.provider, s.provider],
    [values.fee, s.fee],
    [values.governingLaw, s.governingLaw],
    [values.clientLead, s.clientLead],
    [values.providerLead, s.providerLead],
    [values.clientSigner, s.clientSigner],
    [values.providerSigner, s.providerSigner],
  ] as const) {
    checkLength(text, label, MAX_NAME);
  }
  checkLength(values.sowNumber, s.sowNumber, 40);
  for (const [text, label] of [
    [values.scope, s.scope],
    [values.deliverables, s.deliverables],
    [values.milestones, s.milestones],
    [values.outOfScope, s.outOfScope],
    [values.assumptions, s.assumptions],
    [values.acceptanceCriteria, s.acceptanceCriteria],
  ] as const) {
    checkLength(text, label, MAX_TEXT);
  }
  checkWhole(values.paymentDays, s.paymentDays, 0, 120);
  checkWhole(values.acceptanceDays, s.acceptanceDays, 1, 60);
  checkWhole(values.revisionRounds, s.revisionRounds, 0, 10);
  checkWhole(values.warrantyDays, s.warrantyDays, 0, 365);
  checkWhole(values.cancelDays, s.cancelDays, 0, 180);
  checkCounty(values.county);
  const criteria = answerLines(values.acceptanceCriteria);
  const leads = values.clientLead.trim() !== '' || values.providerLead.trim() !== '';
  const date = writtenDate(values.effectiveDate);
  const end = writtenDate(values.endDate);
  const masterDate = writtenDate(values.masterDate);

  const standalone = values.basis === 'standalone';
  const number = values.sowNumber.trim();
  const title = number === '' ? s.title : s.titleNumbered(number);
  const client = filled(values.client);
  const provider = filled(values.provider);
  const outOfScope = answerLines(values.outOfScope);
  const assumptions = answerLines(values.assumptions);
  const due = values.paymentDays === 0 ? s.dueOnReceipt : s.dueWithin(values.paymentDays);
  const fee = phrase(values.fee);

  return {
    title,
    blocks: [
      { kind: 'title', text: title },
      {
        kind: 'paragraph',
        text: standalone
          ? s.openingStandalone(date, client, provider)
          : s.openingMaster(date, client, provider, filled(values.masterAgreement), masterDate),
      },
      ...numberClauses([
        !standalone && { heading: s.relationshipHeading, text: s.relationship },
        { heading: s.projectHeading, text: s.projectText(phrase(values.project)) },
        { heading: s.scopeHeading, text: s.scopeLead, items: listOrBlanks(values.scope) },
        {
          heading: s.deliverablesHeading,
          text: s.deliverablesLead,
          items: listOrBlanks(values.deliverables),
        },
        {
          heading: s.timelineHeading,
          text: s.timelineDates(date, end),
          items: listOrBlanks(values.milestones),
          after: s.timelineTail,
        },
        outOfScope.length > 0 && {
          heading: s.outOfScopeHeading,
          text: s.outOfScopeLead,
          items: outOfScope,
        },
        {
          heading: s.feesHeading,
          text: values.feeKind === 'fixed' ? s.feesFixed(fee, due) : s.feesTime(fee, due),
        },
        values.expenses && { heading: s.expensesHeading, text: s.expensesText },
        {
          heading: s.acceptanceHeading,
          text: s.acceptance(values.acceptanceDays) + (criteria.length > 0 ? s.criteriaLead : ''),
          ...(criteria.length > 0 ? { items: criteria } : {}),
          ...(values.revisionRounds > 0 ? { after: s.revisions(values.revisionRounds) } : {}),
        },
        values.warrantyDays > 0 && {
          heading: s.warrantyHeading,
          text: s.warranty(values.warrantyDays),
        },
        leads && {
          heading: s.leadsHeading,
          text: s.leads(filled(values.clientLead), filled(values.providerLead)),
        },
        assumptions.length > 0
          ? {
              heading: s.responsibilitiesHeading,
              text: s.responsibilitiesLead,
              items: assumptions,
              after: s.responsibilitiesTail,
            }
          : { heading: s.responsibilitiesHeading, text: s.responsibilitiesOnly },
        { heading: s.changesHeading, text: s.changes },
        standalone &&
          values.cancelDays > 0 && { heading: s.cancelHeading, text: s.cancel(values.cancelDays) },
        standalone && severabilityClause(s.sowName),
        standalone && { heading: s.generalHeading, text: s.general },
        standalone && noticesClause(s.sowName),
        ...(standalone
          ? closingClauses({
              document: s.sowName,
              usState: values.usState,
              governingLaw: values.governingLaw,
              county: values.county,
              disputes: values.disputes,
              attorneyFees: values.attorneyFees,
              juryWaiver: values.juryWaiver,
            })
          : []),
      ]),
      { kind: 'paragraph', text: s.signatureLead },
      { kind: 'signature', party: client, signer: filled(values.clientSigner) },
      { kind: 'signature', party: provider, signer: filled(values.providerSigner) },
    ],
  };
}

/** What these answers run into under the chosen state's law. Shown beside the document. */
export const warnings = (values: Options): string[] =>
  values.basis === 'standalone' ? closingWarnings(values) : [];
