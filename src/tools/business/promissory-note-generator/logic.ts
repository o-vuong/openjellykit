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
        { heading: s.prepaymentHeading, text: s.prepayment },
        {
          heading: s.defaultHeading,
          text:
            (values.graceDays === 0 ? s.defaultNoGrace : s.defaultGrace(values.graceDays)) +
            s.costs,
        },
        secured
          ? { heading: s.securityHeading, text: s.securityText(phrase(values.collateral)) }
          : { heading: s.unsecuredHeading, text: s.unsecured },
        { heading: s.transferHeading, text: s.transfer },
        { heading: s.lawHeading, text: s.law(filled(values.governingLaw)) },
        { heading: s.generalHeading, text: s.general },
      ]),
      { kind: 'paragraph', text: values.lenderSigns ? s.signatureLeadBoth : s.signatureLead },
      { kind: 'signature', party: filled(values.borrower), role: s.borrowerRole },
      ...(values.lenderSigns
        ? [{ kind: 'signature', party: filled(values.lender), role: s.lenderRole } as const]
        : []),
    ],
  };
}
