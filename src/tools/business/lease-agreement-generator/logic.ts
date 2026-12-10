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
  type ClauseDraft,
} from '@/engines/agreement-document';
import { MAX_NAME, MAX_TEXT, type Options } from './options';
import { s } from './strings';

/** The lease for a set of answers. Empty answers become blanks to fill in by hand. */
export function buildAgreement(values: Options): Agreement {
  for (const [text, label] of [
    [values.landlord, s.landlord],
    [values.landlordAddress, s.landlordAddress],
    [values.tenant, s.tenant],
    [values.property, s.property],
    [values.rent, s.rent],
    [values.lateFee, s.lateFee],
    [values.deposit, s.deposit],
    [values.governingLaw, s.governingLaw],
  ] as const) {
    checkLength(text, label, MAX_NAME);
  }
  checkLength(values.includedUtilities, s.includedUtilities, MAX_TEXT);
  checkWhole(values.noticeDays, s.noticeDays, 7, 180);
  checkWhole(values.dueDay, s.dueDay, 1, 28);
  const start = writtenDate(values.startDate);
  const end = writtenDate(values.endDate);

  const property = phrase(values.property);
  const included = answerLines(values.includedUtilities);
  const utilities: ClauseDraft =
    values.utilities === 'tenant'
      ? { heading: s.utilitiesHeading, text: s.utilitiesTenantText }
      : values.utilities === 'landlord'
        ? { heading: s.utilitiesHeading, text: s.utilitiesLandlordText }
        : included.length > 0
          ? {
              heading: s.utilitiesHeading,
              text: s.utilitiesSplitLead,
              items: included,
              after: s.utilitiesSplitTail,
            }
          : { heading: s.utilitiesHeading, text: s.utilitiesTenantText };
  const pets = { no: s.petsNoText, consent: s.petsConsentText, yes: s.petsYesText }[values.pets];

  return {
    title: s.title,
    blocks: [
      { kind: 'title', text: s.title },
      {
        kind: 'paragraph',
        text: s.opening(partyText(values.landlord, values.landlordAddress), filled(values.tenant)),
      },
      ...numberClauses([
        {
          heading: s.propertyHeading,
          text: values.furnished ? s.propertyFurnished(property) : s.propertyText(property),
        },
        {
          heading: s.termHeading,
          text:
            values.term === 'fixed'
              ? s.termFixedText(start, end)
              : s.termMonthlyText(start, values.noticeDays),
        },
        { heading: s.rentHeading, text: s.rentText(phrase(values.rent), values.dueDay) },
        values.lateFee.trim() !== '' && {
          heading: s.lateHeading,
          text: s.lateText(phrase(values.lateFee)),
        },
        values.deposit.trim() !== '' && {
          heading: s.depositHeading,
          text: s.depositText(phrase(values.deposit)),
        },
        utilities,
        { heading: s.useHeading, text: s.use },
        { heading: s.repairsHeading, text: s.repairs },
        { heading: s.alterationsHeading, text: s.alterations },
        { heading: s.petsHeading, text: pets },
        !values.smoking && { heading: s.smokingHeading, text: s.smokingText },
        { heading: s.accessHeading, text: s.access },
        { heading: s.sublettingHeading, text: s.subletting },
        { heading: s.insuranceHeading, text: s.insurance },
        { heading: s.defaultHeading, text: s.defaultText },
        { heading: s.lawHeading, text: s.law(filled(values.governingLaw)) },
        { heading: s.generalHeading, text: s.general },
      ]),
      { kind: 'paragraph', text: s.signatureLead },
      { kind: 'signature', party: filled(values.landlord), role: s.landlordRole },
      { kind: 'signature', party: filled(values.tenant), role: s.tenantRole },
    ],
  };
}
