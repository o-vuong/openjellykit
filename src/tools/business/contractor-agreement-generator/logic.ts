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
    [values.clientSigner, s.clientSigner],
    [values.providerSigner, s.providerSigner],
  ] as const) {
    checkLength(text, label, MAX_NAME);
  }
  checkLength(values.services, s.services, MAX_TEXT);
  checkWhole(values.paymentDays, s.paymentDays, 0, 120);
  checkWhole(values.noticeDays, s.noticeDays, 0, 180);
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
        { heading: s.feesHeading, text: s.fees(role, phrase(values.fee), invoicing, due) },
        {
          heading: s.expensesHeading,
          text: values.expenses ? s.expensesRepaid(role) : s.expensesOwn(role),
        },
        { heading: s.statusHeading, text: s.status(role) },
        {
          heading: s.workHeading,
          text: values.ownership === 'client' ? s.workClient(role) : s.workProvider(role),
        },
        values.confidentiality && {
          heading: s.confidentialityHeading,
          text: s.confidentialityText,
        },
        { heading: s.warrantiesHeading, text: s.warranties(role) },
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
        { heading: s.lawHeading, text: s.law(filled(values.governingLaw)) },
        { heading: s.generalHeading, text: s.general },
      ]),
      { kind: 'paragraph', text: s.signatureLead },
      { kind: 'signature', party: filled(values.client), signer: filled(values.clientSigner) },
      { kind: 'signature', party: filled(values.provider), signer: filled(values.providerSigner) },
    ],
  };
}
