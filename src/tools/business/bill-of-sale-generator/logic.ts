import {
  BLANK,
  answerLines,
  checkLength,
  filled,
  numberClauses,
  partyText,
  phrase,
  writtenDate,
  type Agreement,
  type ClauseDraft,
} from '@/engines/agreement-document';
import {
  closingClauses,
  closingWarnings,
  isState,
  severabilityClause,
  stateNotarization,
} from '@/engines/us-contract';
import { MAX_NAME, MAX_TEXT, type Options } from './options';
import { s } from './strings';

/** The bill of sale for a set of answers. Empty answers become blanks to fill in by hand. */
export function buildAgreement(values: Options): Agreement {
  for (const [text, label] of [
    [values.seller, s.seller],
    [values.sellerAddress, s.sellerAddress],
    [values.buyer, s.buyer],
    [values.buyerAddress, s.buyerAddress],
    [values.vehicle, s.vehicle],
    [values.vin, s.vin],
    [values.odometer, s.odometer],
    [values.price, s.price],
    [values.warranty, s.warranty],
    [values.governingLaw, s.governingLaw],
    [values.notaryState, s.notaryState],
    [values.notaryCounty, s.notaryCounty],
    [values.lienHolder, s.lienHolder],
  ] as const) {
    checkLength(text, label, MAX_NAME);
  }
  checkLength(values.description, s.description, MAX_TEXT);
  const date = writtenDate(values.saleDate);

  const vehicle = values.kind === 'vehicle';
  const title = vehicle ? s.titleVehicle : s.title;
  const items = answerLines(values.description);
  const property: ClauseDraft = vehicle
    ? {
        heading: s.goodsHeading,
        text: s.vehicleText(phrase(values.vehicle), filled(values.vin), filled(values.odometer)),
      }
    : items.length > 0
      ? { heading: s.goodsHeading, text: s.goodsLead, items }
      : { heading: s.goodsHeading, text: s.goodsBlank };
  const method = {
    cash: s.methodCash,
    transfer: s.methodTransfer,
    check: s.methodCheck,
    other: s.methodOther,
  }[values.payment];
  // A check is not money until the bank pays it, so the Seller acknowledges only the check.
  const byCheck = values.payment === 'check';

  const us = isState(values.usState);
  const claims =
    values.lienHolder.trim() === '' ? s.claimsNone : s.claimsLien(phrase(values.lienHolder));
  const odometer = {
    actual: s.odometerCertifyActual,
    exceeds: s.odometerCertifyExceeds,
    notActual: s.odometerCertifyNotActual,
  }[values.odometerStatus];
  const notary = values.notarize
    ? stateNotarization(s.notaryDocument, values.usState, values.notaryState, values.notaryCounty)
    : null;

  return {
    title,
    blocks: [
      { kind: 'title', text: title },
      {
        kind: 'paragraph',
        text: s.opening(
          date,
          partyText(values.seller, values.sellerAddress),
          partyText(values.buyer, values.buyerAddress),
        ),
      },
      ...numberClauses([
        property,
        vehicle && items.length > 0 && { heading: s.extrasHeading, text: s.vehicleExtras, items },
        vehicle &&
          (us
            ? {
                heading: s.odometerHeading,
                text: s.odometerFederal,
                after: `${odometer} ${s.odometerBuyer}`,
              }
            : { heading: s.odometerHeading, text: s.odometerStatement }),
        {
          heading: s.priceHeading,
          text: byCheck
            ? s.priceCheck(phrase(values.price))
            : s.priceText(phrase(values.price), method),
        },
        {
          heading: s.titleHeading,
          text: byCheck ? s.ownershipCheck(claims) : s.ownership(claims),
        },
        {
          heading: s.conditionHeading,
          text:
            values.condition !== 'asIs'
              ? s.warrantyText(phrase(values.warranty))
              : us
                ? s.asIsUs
                : s.asIsText,
        },
        vehicle && { heading: s.transferHeading, text: s.transferVehicle },
        notary && notary.clause,
        { heading: s.taxesHeading, text: s.taxes },
        ...closingClauses({
          document: s.billName,
          usState: values.usState,
          governingLaw: values.governingLaw,
          courts: false,
        }),
        severabilityClause(s.billName),
      ]),
      { kind: 'paragraph', text: s.signatureLead },
      { kind: 'signature', party: filled(values.seller), role: s.sellerRole },
      { kind: 'signature', party: filled(values.buyer), role: s.buyerRole },
      ...(values.witness
        ? [{ kind: 'signature', party: BLANK, role: s.witnessRole } as const]
        : []),
      ...(notary ? notary.blocks : []),
    ],
  };
}

/** What these answers run into under the chosen state's law. Shown beside the document. */
export const warnings = (values: Options): string[] => closingWarnings(values);
