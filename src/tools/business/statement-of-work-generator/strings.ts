import { defineStrings, plural } from '@/lib/strings';

const days = (count: number) => plural(count, { one: `${count} day`, other: `${count} days` });
const businessDays = (count: number) =>
  plural(count, { one: `${count} business day`, other: `${count} business days` });

const daysOf = (count: number) => plural(count, { one: `${count} day’s`, other: `${count} days’` });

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
  acceptanceCriteria: 'Acceptance criteria',
  criteriaPlaceholder:
    'Checkout completes on current Chrome, Safari and Firefox\nPages load in under two seconds',
  revisionRounds: 'Rounds of revisions included',
  revisionHelp: 'Per deliverable. Set to 0 to say nothing about revisions.',
  warrantyDays: 'Provider fixes faults for',
  warrantyHelp: 'Counted from acceptance of each deliverable. Set to 0 for no warranty period.',
  expenses: 'Client repays approved expenses',
  expensesHelp: 'Only expenses the Client approved in writing beforehand.',
  clientLead: 'Client’s project lead',
  providerLead: 'Provider’s project lead',
  leadPlaceholder: 'Name, email',
  cancelDays: 'Client may cancel with notice of',
  cancelHelp: 'Set to 0 if the project cannot be canceled without a breach.',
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
    `The Client shall review each Deliverable within ${businessDays(count)} of receiving it and either accept it or tell the Provider in writing how it fails to meet this SOW. The Provider shall correct any such failure and deliver it again. A Deliverable is accepted if the Client does not respond within that time or uses it for anything other than testing.`,
  criteriaLead: ' A Deliverable meets this SOW when it satisfies the following:',
  revisions: (count: number) =>
    `The fees include ${count === 1 ? 'one round' : `${count} rounds`} of revisions to each Deliverable, where a round is one consolidated set of comments from the Client. Further rounds, and changes to anything the Client has already accepted, are extra work under the Changes clause.`,
  warrantyHeading: 'Warranty',
  warranty: (count: number) =>
    `For ${days(count)} after a Deliverable is accepted, the Provider shall correct, at no charge, any failure of it to meet this SOW that the Client reports in writing. This does not cover a fault caused by a change the Provider did not make, by use other than as intended, or by materials or systems the Client or a third party supplied. This is the Client’s only remedy for a Deliverable that has been accepted, apart from any remedy the law does not allow to be excluded.`,
  expensesHeading: 'Expenses',
  expensesText:
    'The Client shall repay the reasonable out-of-pocket expenses the Provider incurs for the Project, provided the Client approved them in writing beforehand and the Provider supplies receipts. The Provider shall invoice them at cost, without a mark-up.',
  leadsHeading: 'Project Leads',
  leads: (client: string, provider: string) =>
    `Each Party names a person to manage the Project day to day and to give and receive approvals under this SOW: for the Client, ${client}; for the Provider, ${provider}. A Party may replace its lead by written notice to the other.`,
  cancelHeading: 'Cancellation',
  cancel: (count: number) =>
    `The Client may cancel this SOW by giving the Provider ${daysOf(count)} written notice. On cancellation the Client shall pay for the work done up to the end date, at the agreed rates or as a fair proportion of a fixed fee, and for any costs the Provider has reasonably committed to and cannot cancel. The Provider shall hand over the work in progress that has been paid for.`,
  sowName: 'this SOW',
  responsibilitiesHeading: 'Assumptions and Client Responsibilities',
  responsibilitiesLead: 'This SOW is based on the following assumptions:',
  responsibilitiesTail:
    'The Client shall give the Provider the information, access and decisions it reasonably needs, when it needs them. If an assumption proves wrong, the Parties shall agree a change under the Changes clause.',
  responsibilitiesOnly:
    'The Client shall give the Provider the information, access and decisions it reasonably needs, when it needs them.',
  changesHeading: 'Changes',
  changes:
    'Either Party may ask for a change to this SOW. A change takes effect only when both Parties have agreed in writing what changes and its effect on the fees and the dates. The Provider need not start changed work before then.',
  generalHeading: 'General',
  general:
    'The Provider acts as an independent contractor. Each Party shall keep the other’s non-public information confidential and use it only for the Project. Once paid for in full, the Deliverables belong to the Client; the Provider keeps its tools, methods and earlier work and licenses the Client to use any of them that form part of the Deliverables, and shall sign any document reasonably needed to record the Client’s ownership. Neither Party is liable to the other for loss of profit or for indirect or consequential loss, and each Party’s total liability under this SOW is limited to the fees paid and payable under it; these limits do not reduce the fees the Client owes and do not apply to fraud, deliberate wrongdoing or anything the law does not allow to be limited. Either Party may end this SOW by written notice if the other commits a serious breach and does not put it right within 14 days of being asked to, and the Client shall pay for work done up to the end date. The terms on payment, ownership, confidentiality and liability continue after this SOW ends. This SOW is the entire agreement between the Parties about the Project and may be changed only in writing signed by both. It may be signed in counterparts and by electronic signature.',
  signatureLead: 'Signed by the Parties on the dates below.',
  // Demo answers: made-up examples, `|` between entries.
  demoProjects: 'Online shop redesign|Customer portal build|Brand refresh|Warehouse routing study',
  demoScope:
    'Audit the current shop\nDesign new product and checkout pages\nBuild and test the new theme|Gather requirements from the Client’s support team\nBuild a portal where customers see orders and invoices\nTest it with ten customers|Interview the Client’s leadership and five customers\nDesign a new logo, palette and type system\nApply them to the website and two print pieces|Measure current picking times\nDesign a new route through the warehouse\nTrain the shift leads on it',
  demoDeliverables:
    'Audit report\nPage designs\nWorking theme installed on the live shop|Requirements document\nWorking portal on the Client’s servers\nTest report|Brand guidelines\nLogo files\nUpdated website pages|Baseline report\nNew route plan\nTraining session notes',
  demoOutOfScope:
    'Product photography\nCopywriting|Mobile apps\nData migration from the old system|Packaging design\nSigns for the shop|Buying new shelving or equipment',
  demoAssumptions:
    'The Client supplies product data in a spreadsheet\nOne round of revisions per design|The Client names one person who can approve each stage\nThe Client’s systems allow the access needed|The Client gives feedback within five business days|The warehouse runs normal hours during the study',
  demoCriteria:
    'Every page loads in under two seconds\nCheckout completes on current Chrome, Safari and Firefox|Each deliverable matches the scope above\nNo error of severity 1 or 2 remains open',
  demoMilestone: (name: string, date: string) => `${name}: ${date}`,
  demoMilestoneNames: 'Kick-off|First deliverable|Final delivery',
  demoLead: (name: string, email: string) => `${name}, ${email}`,
  demoSowNumber: (number: number) => `SOW-${String(number).padStart(3, '0')}`,
  demoFee: (amount: string) => `USD ${amount}`,
});
