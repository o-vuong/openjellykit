import {
  checkLength,
  filled,
  numberClauses,
  partyText,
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
import { ToolError } from '@/lib/errors';
import { MAX_NAME, MAX_PURPOSE, type Options } from './options';
import { s } from './strings';

/** The agreement for a set of answers. Empty answers become blanks to fill in by hand. */
export function buildAgreement(values: Options): Agreement {
  checkLength(values.firstParty, s.firstParty, MAX_NAME);
  checkLength(values.firstAddress, s.firstAddress, MAX_NAME);
  checkLength(values.secondParty, s.secondParty, MAX_NAME);
  checkLength(values.secondAddress, s.secondAddress, MAX_NAME);
  checkLength(values.governingLaw, s.governingLaw, MAX_NAME);
  checkLength(values.firstSigner, s.firstSigner, MAX_NAME);
  checkLength(values.secondSigner, s.secondSigner, MAX_NAME);
  checkLength(values.purpose, s.purpose, MAX_PURPOSE);
  if (!Number.isInteger(values.termYears) || values.termYears < 1 || values.termYears > 20) {
    throw new ToolError(s.badTerm);
  }
  if (
    !Number.isInteger(values.survivalYears) ||
    values.survivalYears < 0 ||
    values.survivalYears > 20
  ) {
    throw new ToolError(s.badSurvival);
  }
  checkCounty(values.county);
  const date = writtenDate(values.effectiveDate);
  const mutual = values.kind === 'mutual';
  const first = partyText(values.firstParty, values.firstAddress);
  const second = partyText(values.secondParty, values.secondAddress);
  // A purpose written as a sentence would end in a full stop the clause adds itself.
  const purpose = phrase(values.purpose);
  const title = mutual ? s.titleMutual : s.titleOneWay;

  return {
    title,
    blocks: [
      { kind: 'title', text: title },
      {
        kind: 'paragraph',
        text: mutual ? s.openingMutual(date, first, second) : s.openingOneWay(date, first, second),
      },
      ...numberClauses([
        {
          heading: s.purposeHeading,
          text: mutual ? s.purposeMutual(purpose) : s.purposeOneWay(purpose),
        },
        { heading: s.definitionHeading, text: s.definition },
        {
          heading: s.exclusionsHeading,
          text: s.exclusionsLead,
          items: [
            s.exclusionPublic,
            s.exclusionKnown,
            s.exclusionThirdParty,
            s.exclusionIndependent,
          ],
        },
        {
          heading: s.obligationsHeading,
          text: s.obligationsLead,
          items: [s.obligationUse, s.obligationShare, s.obligationCare, s.obligationNotify],
          after: s.obligationsTail,
        },
        { heading: s.reverseHeading, text: s.reverse },
        { heading: s.requiredHeading, text: s.required },
        { heading: s.returnHeading, text: s.returnText },
        { heading: s.ownershipHeading, text: s.ownership },
        values.independent && { heading: s.independentHeading, text: s.independentText },
        { heading: s.termHeading, text: s.termText(values.termYears, values.survivalYears) },
        values.nonSolicit && {
          heading: s.nonSolicitHeading,
          text: mutual ? s.nonSolicitMutual : s.nonSolicitOneWay,
        },
        { heading: s.remediesHeading, text: s.remedies },
        values.individual && { heading: s.dtsaHeading, text: s.dtsa },
        noticesClause(s.agreementName),
        ...closingClauses({
          document: s.agreementName,
          usState: values.usState,
          governingLaw: values.governingLaw,
          county: values.county,
          disputes: values.disputes,
          attorneyFees: values.attorneyFees,
          juryWaiver: values.juryWaiver,
        }),
        severabilityClause(s.agreementName),
        { heading: s.generalHeading, text: s.general },
      ]),
      { kind: 'paragraph', text: s.signatureLead },
      { kind: 'signature', party: filled(values.firstParty), signer: filled(values.firstSigner) },
      { kind: 'signature', party: filled(values.secondParty), signer: filled(values.secondSigner) },
    ],
  };
}

/** What these answers run into under the chosen state's law. Shown beside the document. */
export const warnings = (values: Options): string[] => closingWarnings(values);
