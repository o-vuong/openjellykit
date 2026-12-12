import {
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
  checkCounty,
  closingClauses,
  closingWarnings,
  isState,
  severabilityClause,
  STATE_NAMES,
  stateLaw,
  stateNotarization,
  usuryCeiling,
  warn,
} from '@/engines/us-contract';
import { ToolError } from '@/lib/errors';
import { MAX_NAME, type Options } from './options';
import { s } from './strings';

/** 5 → "5", 7.5 → "7.5", 4.250 → "4.25". */
export function rateText(rate: number): string {
  return String(Math.round(rate * 100) / 100);
}

/** The note for a set of answers. Empty answers become blanks to fill in by hand. */
export function buildAgreement(values: Options): Agreement {
  for (const [text, label] of [
    [values.borrower, s.borrower],
    [values.borrowerAddress, s.borrowerAddress],
    [values.lender, s.lender],
    [values.lenderAddress, s.lenderAddress],
    [values.principal, s.principal],
    [values.installment, s.installment],
    [values.collateral, s.collateral],
    [values.governingLaw, s.governingLaw],
    [values.notaryState, s.notaryState],
    [values.notaryCounty, s.notaryCounty],
    [values.paymentMethod, s.paymentMethod],
    [values.guarantorName, s.guarantorName],
  ] as const) {
    checkLength(text, label, MAX_NAME);
  }
  if (
    !Number.isFinite(values.interestRate) ||
    values.interestRate < 0 ||
    values.interestRate > 100
  ) {
    throw new ToolError(s.badRate);
  }
  if (!Number.isFinite(values.lateCharge) || values.lateCharge < 0 || values.lateCharge > 10) {
    throw new ToolError(s.badLateCharge);
  }
  if (!Number.isFinite(values.defaultRate) || values.defaultRate < 0 || values.defaultRate > 100) {
    throw new ToolError(s.badDefaultRate);
  }
  checkCounty(values.county);
  checkWhole(values.demandDays, s.demandDays, 1, 365);
  checkWhole(values.graceDays, s.graceDays, 0, 60);
  const date = writtenDate(values.noteDate);
  const due = writtenDate(values.dueDate);
  const first = writtenDate(values.firstPayment);

  const repayment = {
    lump: () => s.repayLumpText(due),
    installments: () => s.repayInstallmentsText(phrase(values.installment), first, due),
    demand: () => s.repayDemandText(values.demandDays),
  }[values.repayment]();
  const secured = values.collateral.trim() !== '';

  const state = isState(values.usState) ? values.usState : null;
  const late = [
    ...(values.lateCharge > 0 ? [s.lateChargeText(rateText(values.lateCharge))] : []),
    ...(values.defaultRate > 0 ? [s.defaultRateText(rateText(values.defaultRate))] : []),
  ].join(' ');
  const notary = values.notarize
    ? stateNotarization(s.notaryDocument, values.usState, values.notaryState, values.notaryCounty)
    : null;

  return {
    title: s.title,
    blocks: [
      { kind: 'title', text: s.title },
      {
        kind: 'paragraph',
        text: s.promise(
          partyText(values.borrower, values.borrowerAddress),
          partyText(values.lender, values.lenderAddress),
          phrase(values.principal),
          date,
        ),
      },
      ...numberClauses([
        {
          heading: s.interestHeading,
          text:
            values.interestRate === 0
              ? s.interestNone
              : s.interestText(rateText(values.interestRate)),
        },
        { heading: s.repaymentHeading, text: repayment },
        {
          heading: s.paymentsHeading,
          text: s.payments(
            values.paymentMethod.trim() === '' ? s.paymentsAtAddress : phrase(values.paymentMethod),
          ),
        },
        { heading: s.prepaymentHeading, text: s.prepayment },
        {
          heading: s.defaultHeading,
          text:
            (values.graceDays === 0 ? s.defaultNoGrace : s.defaultGrace(values.graceDays)) +
            s.costs,
        },
        late !== '' && { heading: s.lateHeading, text: late },
        secured
          ? {
              heading: s.securityHeading,
              text:
                s.securityText(phrase(values.collateral)) +
                (state ? s.securityUcc(stateLaw(state)) : ''),
            }
          : { heading: s.unsecuredHeading, text: s.unsecured },
        { heading: s.transferHeading, text: s.transfer },
        notary && notary.clause,
        values.guarantor && {
          heading: s.guarantyHeading,
          text: s.guaranty(filled(values.guarantorName)),
        },
        ...closingClauses({
          document: s.noteName,
          usState: values.usState,
          governingLaw: values.governingLaw,
          county: values.county,
          juryWaiver: values.juryWaiver,
          courts: state !== null,
        }),
        severabilityClause(s.noteName),
        { heading: s.generalHeading, text: s.general },
      ]),
      { kind: 'paragraph', text: values.lenderSigns ? s.signatureLeadBoth : s.signatureLead },
      { kind: 'signature', party: filled(values.borrower), role: s.borrowerRole },
      ...(values.lenderSigns
        ? [{ kind: 'signature', party: filled(values.lender), role: s.lenderRole } as const]
        : []),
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
  const ceiling = usuryCeiling(state);
  const highest = Math.max(values.interestRate, values.defaultRate);
  return [
    ...(ceiling && highest > ceiling.percent
      ? [warn.usury(STATE_NAMES[state], ceiling.percent, ceiling.source)]
      : []),
    ...closingWarnings(values),
  ];
}
