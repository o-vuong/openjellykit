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
        vehicle && { heading: s.odometerHeading, text: s.odometerStatement },
        { heading: s.priceHeading, text: s.priceText(phrase(values.price), method) },
        { heading: s.titleHeading, text: s.ownership },
        {
          heading: s.conditionHeading,
          text: values.condition === 'asIs' ? s.asIsText : s.warrantyText(phrase(values.warranty)),
        },
        vehicle && { heading: s.transferHeading, text: s.transferVehicle },
        { heading: s.lawHeading, text: s.law(filled(values.governingLaw)) },
      ]),
      { kind: 'paragraph', text: s.signatureLead },
      { kind: 'signature', party: filled(values.seller), role: s.sellerRole },
      { kind: 'signature', party: filled(values.buyer), role: s.buyerRole },
      ...(values.witness
        ? [{ kind: 'signature', party: BLANK, role: s.witnessRole } as const]
        : []),
    ],
  };
}
