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
import {
  assistanceAnimalNote,
  closingClauses,
  closingWarnings,
  depositRule,
  entryNoticeHours,
  isState,
  lateFeeRule,
  repairAndDeductNote,
  severabilityClause,
  STATE_NAMES,
  stateNotarization,
  tenantLockNote,
  warn,
} from '@/engines/us-contract';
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
    [values.notaryState, s.notaryState],
    [values.notaryCounty, s.notaryCounty],
    [values.occupants, s.occupants],
    [values.parking, s.parking],
    [values.earlyFee, s.earlyFee],
    [values.insuranceAmount, s.insuranceAmount],
    [values.guarantorName, s.guarantorName],
    [values.repairCap, s.repairCap],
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
  // A hidden answer is not used, so it is not checked either.
  if (values.pets !== 'no') {
    checkWhole(values.petComplaints, s.petComplaints, 2, 10);
    checkWhole(values.petRemovalDays, s.petRemovalDays, 3, 60);
  }
  if (values.repairDeduct) checkWhole(values.repairDays, s.repairDays, 1, 30);
  const pets =
    { no: s.petsNoText, consent: s.petsConsentText, yes: s.petsYesText }[values.pets] +
    (values.pets === 'no' ? '' : s.petsRevoke(values.petComplaints, values.petRemovalDays));

  const state = isState(values.usState) ? values.usState : null;
  const deposit = state ? depositRule(state) : null;
  // Never shorter than the five days the general wording gives.
  const lateGrace = Math.max(5, (state ? lateFeeRule(state)?.graceDays : null) ?? 5);
  const occupancy =
    values.occupants.trim() === ''
      ? s.occupantsDefault
      : s.occupantsNamed(phrase(values.occupants));
  const early = values.term === 'fixed' && values.earlyTermination;
  const notary = values.notarize
    ? stateNotarization(s.notaryDocument, values.usState, values.notaryState, values.notaryCounty)
    : null;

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
        {
          heading: s.rentHeading,
          text: s.rentText(
            phrase(values.rent),
            values.dueDay,
            values.term === 'fixed' ? s.rentIncreaseFixed : s.rentIncreaseMonthly,
          ),
        },
        values.lateFee.trim() !== '' && {
          heading: s.lateHeading,
          text: s.lateText(phrase(values.lateFee), lateGrace),
        },
        values.deposit.trim() !== '' && {
          heading: s.depositHeading,
          text: s.depositText(
            phrase(values.deposit),
            deposit ? s.depositReturnDays(deposit.returnDays, deposit.source) : s.depositReturnLaw,
          ),
        },
        utilities,
        { heading: s.useHeading, text: s.use + occupancy + s.guests },
        values.parking.trim() !== '' && {
          heading: s.parkingHeading,
          text: s.parkingText(phrase(values.parking)),
        },
        { heading: s.repairsHeading, text: s.repairs },
        values.repairDeduct && {
          heading: s.repairDeductHeading,
          text: s.repairDeductLead,
          items: [
            s.repairStepNotice,
            s.repairStepTime(values.repairDays),
            s.repairStepEstimate,
            s.repairStepWork,
            s.repairStepDeduct(
              values.repairCap.trim() === '' ? s.repairCapDefault : phrase(values.repairCap),
            ),
          ],
          after: s.repairDeductAfter,
        },
        {
          heading: s.alterationsHeading,
          text: values.smartLock ? s.alterationsSmartLock : s.alterations,
        },
        values.smartLock && {
          heading: s.locksHeading,
          text: s.locksLead,
          items: [s.locksAccess, s.locksUse, s.locksFailure, s.locksMoveOut],
          after: s.locksAfter,
        },
        { heading: s.petsHeading, text: pets },
        values.assistanceAnimals && {
          heading: s.animalsHeading,
          text: s.animals,
          after: s.animalsAfter,
        },
        !values.smoking && { heading: s.smokingHeading, text: s.smokingText },
        { heading: s.quietHeading, text: s.quiet },
        { heading: s.accessHeading, text: s.access(state ? entryNoticeHours(state) : 24) },
        { heading: s.sublettingHeading, text: s.subletting },
        {
          heading: s.insuranceHeading,
          text: values.rentersInsurance
            ? s.insuranceRequired(phrase(values.insuranceAmount))
            : s.insurance,
        },
        early && { heading: s.earlyHeading, text: s.earlyText(phrase(values.earlyFee)) },
        { heading: s.defaultHeading, text: s.defaultText },
        { heading: s.moveOutHeading, text: s.moveOut },
        values.leadPaint && { heading: s.leadHeading, text: s.leadWarning, after: s.leadAfter },
        state !== null && { heading: s.militaryHeading, text: s.military },
        values.guarantor && {
          heading: s.guarantyHeading,
          text: s.guaranty(filled(values.guarantorName)),
        },
        notary && notary.clause,
        ...closingClauses({
          document: s.leaseName,
          usState: values.usState,
          governingLaw: values.governingLaw,
          attorneyFees: values.attorneyFees,
          courts: false,
          lawTail: s.lawTail,
        }),
        severabilityClause(s.leaseName),
        { heading: s.generalHeading, text: s.general },
      ]),
      { kind: 'paragraph', text: s.signatureLead },
      { kind: 'signature', party: filled(values.landlord), role: s.landlordRole },
      { kind: 'signature', party: filled(values.tenant), role: s.tenantRole },
      ...(values.guarantor
        ? [
            {
              kind: 'signature',
              party: filled(values.guarantorName),
              role: s.guarantorRole,
            } as const,
          ]
        : []),
      ...(notary ? notary.blocks : []),
    ],
  };
}

/** What these answers run into under the chosen state's law. Shown beside the document. */
export function warnings(values: Options): string[] {
  const state = values.usState;
  if (!isState(state)) return [];
  const name = STATE_NAMES[state];
  const deposit = depositRule(state);
  const late = lateFeeRule(state);
  const note = (found: { note: string; source: string } | null) =>
    found ? [warn.stateNote(name, found.note, found.source)] : [];
  return [
    ...(values.deposit.trim() !== '' && deposit?.capMonths !== undefined
      ? [warn.depositCap(name, deposit.capMonths, deposit.source)]
      : []),
    ...(values.lateFee.trim() !== '' && late?.cap !== undefined
      ? [warn.lateFee(name, late.cap, late.source)]
      : []),
    ...(state === 'TX' ? [warn.texasRemedies] : []),
    ...(values.repairDeduct ? note(repairAndDeductNote(state)) : []),
    ...(values.assistanceAnimals
      ? [...note(assistanceAnimalNote(state)), warn.assistanceAnimals]
      : []),
    ...(values.smartLock ? note(tenantLockNote(state)) : []),
    ...closingWarnings(values),
  ];
}
