import { defineStrings, plural } from '@/lib/strings';

const days = (count: number) => plural(count, { one: `${count} day`, other: `${count} days` });
const businessDays = (count: number) =>
  plural(count, { one: `${count} business day`, other: `${count} business days` });

export const s = defineStrings('business/statement-of-work-generator', {
  // Controls
  basis: 'This statement of work',
  basisMaster: 'Sits under an agreement',
  basisStandalone: 'Stands alone',
  basisHelp:
    'Under an agreement: the master agreement’s terms apply. Stands alone: short general terms and a governing law are added.',
  masterAgreement: 'Master agreement',
  masterPlaceholder: 'Master Services Agreement',
  masterHelp: 'The name of the agreement this work is done under.',
  masterDate: 'Master agreement date',
  sowNumber: 'Statement of work number',
  sowNumberPlaceholder: 'SOW-003',
  project: 'Project',
  projectPlaceholder: 'Online shop redesign',
  client: 'Client',
  provider: 'Service provider',
  partyPlaceholder: 'Company or person',
  effectiveDate: 'Start date',
  endDate: 'Expected end date',
  datePlaceholder: 'YYYY-MM-DD',
  dateHelp: 'Leave empty to fill it in by hand.',
  scope: 'Scope of work',
  scopePlaceholder:
    'Audit the current shop\nDesign new product and checkout pages\nBuild and test the new theme',
  deliverables: 'Deliverables',
  deliverablesPlaceholder: 'Audit report\nPage designs\nWorking theme installed on the live shop',
  milestones: 'Milestones',
  milestonesPlaceholder:
    'Audit report delivered: 16 March 2026\nDesigns approved: 6 April 2026\nLaunch: 4 May 2026',
  milestonesHelp: 'One per line, with its date. Leave empty to leave a blank schedule.',
  outOfScope: 'Out of scope',
  outOfScopePlaceholder: 'Product photography\nCopywriting',
  assumptions: 'Assumptions',
  assumptionsPlaceholder:
    'The Client supplies product data in a spreadsheet\nOne round of revisions per design',
  listHelp: 'One per line. Leave empty to leave blank lines to complete by hand.',
  optionalListHelp: 'One per line. Leave empty to leave this section out.',
  fee: 'Fee',
  feePlaceholder: 'USD 12,000',
  feeHelp: 'A fixed price, or a rate such as “USD 110 per hour”.',
  feeKind: 'The fee is',
  feeFixed: 'A fixed price',
  feeTime: 'Time and materials',
  paymentDays: 'Invoices are due within',
  daysUnit: 'days',
  acceptanceDays: 'Client reviews each deliverable within',
  businessDaysUnit: 'business days',
  acceptanceHelp: 'A deliverable counts as accepted if the Client says nothing in this time.',
  governingLaw: 'Governing law',
  lawPlaceholder: 'the State of New York',
  lawHelp: 'Only used when the statement of work stands alone.',
  clientSigner: 'Client signs as',
  providerSigner: 'Service provider signs as',
  signerPlaceholder: 'Name, Title',
  pageSize: 'PDF page size',
  letter: 'Letter',
  a4: 'A4',
  documentPreview: 'Statement of work preview',
  notAdvice:
    'This is a general template, not legal advice. A statement of work describes one project; the legal terms normally live in the agreement it sits under. Have a lawyer check both for anything important.',

  // The document
  title: 'Statement of Work',
  titleNumbered: (number: string) => `Statement of Work ${number}`,
  openingMaster: (
    date: string,
    client: string,
    provider: string,
    master: string,
    masterDate: string,
  ) =>
    `This Statement of Work (the “SOW”) is made on ${date} (the “SOW Effective Date”) between ${client} (the “Client”) and ${provider} (the “Provider”) under the ${master} between them dated ${masterDate} (the “Agreement”).`,
  openingStandalone: (date: string, client: string, provider: string) =>
    `This Statement of Work (the “SOW”) is made on ${date} (the “SOW Effective Date”) between ${client} (the “Client”) and ${provider} (the “Provider”).`,
  relationshipHeading: 'Relationship to the Agreement',
  relationship:
    'This SOW forms part of the Agreement, and the terms of the Agreement apply to it. Words defined in the Agreement have the same meaning here. If this SOW conflicts with the Agreement, the Agreement prevails unless this SOW says expressly that it changes a named clause of the Agreement for this project only.',
  projectHeading: 'Project',
  projectText: (project: string) =>
    `The Provider shall carry out the following project for the Client: ${project} (the “Project”).`,
  scopeHeading: 'Scope of Work',
  scopeLead: 'The Provider shall perform the following work:',
  deliverablesHeading: 'Deliverables',
  deliverablesLead: 'The Provider shall deliver the following to the Client (the “Deliverables”):',
  timelineHeading: 'Timeline and Milestones',
  timelineDates: (start: string, end: string) =>
    `Work starts on ${start} and is expected to be complete by ${end}. The milestones are:`,
  timelineTail:
    'These dates depend on the Client meeting its responsibilities on time. If the Client causes a delay, the dates move by at least the length of that delay.',
  outOfScopeHeading: 'Out of Scope',
  outOfScopeLead:
    'The following are not part of this SOW. The Provider will do them only under a written change or a separate statement of work:',
  feesHeading: 'Fees and Payment',
  feesFixed: (fee: string, due: string) =>
    `The Client shall pay the Provider a fixed fee of ${fee} for the work in this SOW. The Provider shall invoice the fee as the milestones are reached, in the proportions the Parties agree, or on completion if no proportions are agreed. ${due}`,
  feesTime: (fee: string, due: string) =>
    `The Client shall pay the Provider for the time spent on the work in this SOW at ${fee}, plus the cost of any materials the Client approved in writing beforehand. The Provider shall invoice monthly in arrears with a record of the time spent. ${due}`,
  dueOnReceipt: 'Each invoice is due on receipt.',
  dueWithin: (count: number) => `Each invoice is due within ${days(count)} of its date.`,
  acceptanceHeading: 'Acceptance',
  acceptance: (count: number) =>
    `The Client shall review each Deliverable within ${businessDays(count)} of receiving it and either accept it or tell the Provider in writing how it fails to meet this SOW. The Provider shall correct any such failure and deliver it again. A Deliverable is accepted if the Client does not respond within that time or uses it in its business.`,
  responsibilitiesHeading: 'Assumptions and Client Responsibilities',
  responsibilitiesLead: 'This SOW is based on the following assumptions:',
  responsibilitiesTail:
    'The Client shall give the Provider the information, access and decisions it reasonably needs, when it needs them. If an assumption proves wrong, the Parties shall agree a change under the Changes clause.',
  responsibilitiesOnly:
    'The Client shall give the Provider the information, access and decisions it reasonably needs, when it needs them.',
  changesHeading: 'Changes',
  changes:
    'Either Party may ask for a change to this SOW. A change takes effect only when both Parties have agreed in writing what changes and its effect on the fees and the dates. The Provider need not start changed work before then.',
  lawHeading: 'Governing Law',
  law: (place: string) =>
    `This SOW is governed by the laws of ${place}, and the courts of ${place} have exclusive jurisdiction over any dispute arising from it.`,
  generalHeading: 'General',
  general:
    'The Provider acts as an independent contractor. Each Party shall keep the other’s non-public information confidential and use it only for the Project. Once paid for in full, the Deliverables belong to the Client; the Provider keeps its tools, methods and earlier work and licenses the Client to use any of them that form part of the Deliverables. Either Party may end this SOW by written notice if the other commits a serious breach and does not put it right within 14 days of being asked to, and the Client shall pay for work done up to the end date. This SOW is the entire agreement between the Parties about the Project and may be changed only in writing signed by both. It may be signed in counterparts and by electronic signature.',
  signatureLead: 'Signed by the Parties on the dates below.',
});
