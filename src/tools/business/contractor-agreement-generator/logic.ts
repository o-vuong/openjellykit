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
  checkCounty,
  closingClauses,
  closingWarnings,
  forceMajeureClause,
  freelanceLaw,
  isState,
  noticesClause,
  severabilityClause,
  warn,
} from '@/engines/us-contract';
import { ToolError } from '@/lib/errors';
import { MAX_NAME, MAX_TEXT, type Options } from './options';
import { s } from './strings';

/** The agreement for a set of answers. Empty answers become blanks to fill in by hand. */
export function buildAgreement(values: Options): Agreement {
  for (const [text, label] of [
    [values.client, s.client],
    [values.clientAddress, s.clientAddress],
    [values.provider, s.provider],
    [values.providerAddress, s.providerAddress],
    [values.fee, s.fee],
    [values.governingLaw, s.governingLaw],
    [values.insuranceAmount, s.insuranceAmount],
    [values.clientSigner, s.clientSigner],
    [values.providerSigner, s.providerSigner],
  ] as const) {
    checkLength(text, label, MAX_NAME);
  }
  checkLength(values.services, s.services, MAX_TEXT);
  checkWhole(values.paymentDays, s.paymentDays, 0, 120);
  checkWhole(values.noticeDays, s.noticeDays, 0, 180);
  checkCounty(values.county);
  if (!Number.isFinite(values.latePercent) || values.latePercent < 0 || values.latePercent > 5) {
    throw new ToolError(s.badLatePercent);
  }
  const date = writtenDate(values.effectiveDate);
  const end = values.endDate.trim() === '' ? null : writtenDate(values.endDate);

  const consultant = values.role === 'consultant';
  const role = consultant ? s.consultant : s.contractor;
  const title = consultant ? s.titleConsultant : s.titleContractor;
  const services = answerLines(values.services);
  const invoicing = {
    monthly: s.invoicingMonthly,
    milestone: s.invoicingMilestone,
    completion: s.invoicingCompletion,
  }[values.invoicing];
  const due = values.paymentDays === 0 ? s.dueOnReceipt : s.dueWithin(values.paymentDays);
  const late =
    values.latePercent === 0
      ? s.lateStatutory(role)
      : s.lateRate(role, String(Math.round(values.latePercent * 100) / 100));
  const us = isState(values.usState);

  return {
    title,
    blocks: [
      { kind: 'title', text: title },
      {
        kind: 'paragraph',
        text: s.opening(
          title,
          date,
          partyText(values.client, values.clientAddress),
          partyText(values.provider, values.providerAddress),
          role,
        ),
      },
      ...numberClauses([
        services.length > 0
          ? {
              heading: s.servicesHeading,
              text: s.servicesListed(role),
              items: services,
              after: s.servicesTail(role),
            }
          : {
              heading: s.servicesHeading,
              text: s.servicesBlank(role),
              after: s.servicesTail(role),
            },
        { heading: s.termHeading, text: end === null ? s.termOpen : s.termFixed(end) },
        { heading: s.feesHeading, text: s.fees(role, phrase(values.fee), invoicing, due, late) },
        {
          heading: s.expensesHeading,
          text: values.expenses ? s.expensesRepaid(role) : s.expensesOwn(role),
        },
        { heading: s.materialsHeading, text: s.materials(role) },
        { heading: s.statusHeading, text: s.status(role) },
        { heading: s.subcontractHeading, text: s.subcontract(role) },
        {
          heading: s.complianceHeading,
          text: s.compliance(role) + (us ? s.complianceUs(role) : ''),
        },
        {
          heading: s.workHeading,
          text: values.ownership === 'client' ? s.workClient(role) : s.workProvider(role),
        },
        values.confidentiality && {
          heading: s.confidentialityHeading,
          text: s.confidentialityText,
        },
        { heading: s.dataHeading, text: s.dataText(role) },
        { heading: s.warrantiesHeading, text: s.warranties(role) + s.warrantyRemedy(role) },
        values.indemnity && {
          heading: s.indemnityHeading,
          text: s.indemnityText(role),
          after: s.indemnityProcess,
        },
        values.insurance && {
          heading: s.insuranceHeading,
          text: s.insuranceText(role, phrase(values.insuranceAmount)),
        },
        {
          heading: s.liabilityHeading,
          text: values.liabilityCap ? s.liabilityCapped : s.liabilityOpen,
        },
        {
          heading: s.terminationHeading,
          text:
            values.noticeDays === 0
              ? s.terminationImmediate(role)
              : s.terminationNotice(values.noticeDays, role),
        },
        values.nonSolicit && { heading: s.nonSolicitHeading, text: s.nonSolicitText },
        values.forceMajeure && forceMajeureClause(s.agreementName),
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
      { kind: 'signature', party: filled(values.client), signer: filled(values.clientSigner) },
      { kind: 'signature', party: filled(values.provider), signer: filled(values.providerSigner) },
    ],
  };
}

/** What these answers run into under the chosen state's law. Shown beside the document. */
export function warnings(values: Options): string[] {
  const state = values.usState;
  if (!isState(state)) return [];
  const freelance = freelanceLaw(state);
  return [
    ...(state === 'CA' ? [s.warnCalifornia] : []),
    ...(freelance ? [warn.freelance(freelance.law, freelance.threshold, freelance.keepYears)] : []),
    ...closingWarnings(values),
  ];
}
