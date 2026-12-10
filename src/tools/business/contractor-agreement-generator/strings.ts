import { defineStrings, plural } from '@/lib/strings';

const days = (count: number) => plural(count, { one: `${count} day`, other: `${count} days` });
const daysOf = (count: number) => plural(count, { one: `${count} day’s`, other: `${count} days’` });

export const s = defineStrings('business/contractor-agreement-generator', {
  // Controls
  role: 'The person doing the work is called',
  contractor: 'Contractor',
  consultant: 'Consultant',
  roleHelp: 'Changes the title and the name used throughout. The terms are the same.',
  client: 'Client',
  clientAddress: 'Client’s address',
  provider: 'Contractor or consultant',
  providerAddress: 'Their address',
  partyPlaceholder: 'Company or person',
  addressPlaceholder: 'Registered or business address',
  effectiveDate: 'Start date',
  endDate: 'End date',
  datePlaceholder: 'YYYY-MM-DD',
  dateHelp: 'Leave empty to fill it in by hand.',
  endDateHelp: 'Leave empty for an agreement that runs until one side ends it.',
  services: 'Services',
  servicesPlaceholder:
    'Design and build the client’s online shop\nTrain two members of staff to run it',
  servicesHelp: 'One service per line. Leave empty to describe them in a schedule by hand.',
  fee: 'Fee',
  feePlaceholder: 'USD 85 per hour',
  feeHelp: 'Completes the sentence “The Client shall pay…”.',
  invoicing: 'Invoices are sent',
  invoiceMonthly: 'Monthly',
  invoiceMilestone: 'At each milestone',
  invoiceCompletion: 'When the work is complete',
  paymentDays: 'Invoices are due within',
  daysUnit: 'days',
  expenses: 'Client repays approved expenses',
  expensesHelp: 'Only expenses the Client approved in writing beforehand.',
  ownership: 'The finished work belongs to',
  ownerClient: 'Client',
  ownerProvider: 'Contractor or consultant',
  ownershipHelp:
    'Client: ownership passes once the work is paid for. Contractor: the Client gets a licence to use it.',
  confidentiality: 'Add a confidentiality clause',
  nonSolicit: 'Add a no-poaching clause',
  nonSolicitHelp: 'Neither side may directly recruit the other’s staff met through the work.',
  liabilityCap: 'Cap each side’s liability',
  liabilityCapHelp: 'At the fees paid in the twelve months before the claim.',
  noticeDays: 'Either side can end it with notice of',
  governingLaw: 'Governing law',
  lawPlaceholder: 'the State of New York',
  lawHelp: 'The country, state or province whose law and courts apply.',
  clientSigner: 'Client signs as',
  providerSigner: 'Contractor or consultant signs as',
  signerPlaceholder: 'Name, Title',
  pageSize: 'PDF page size',
  letter: 'Letter',
  a4: 'A4',
  notAdvice:
    'This is a general template, not legal advice. Whether someone is a contractor or an employee is decided by law and by how the work is actually done, not by this document. Have a lawyer check it before you rely on it.',

  // The agreement
  titleContractor: 'Independent Contractor Agreement',
  titleConsultant: 'Consulting Agreement',
  opening: (title: string, date: string, client: string, provider: string, role: string) =>
    `This ${title} (the “Agreement”) is made on ${date} (the “Effective Date”) between ${client} (the “Client”) and ${provider} (the “${role}”), each a “Party” and together the “Parties”.`,
  servicesHeading: 'Services',
  servicesListed: (role: string) =>
    `The ${role} shall provide the following services to the Client (the “Services”):`,
  servicesBlank: (role: string) =>
    `The ${role} shall provide to the Client the services described in the schedule attached to this Agreement (the “Services”).`,
  servicesTail: (role: string) =>
    `The ${role} shall perform the Services with reasonable skill and care, and decides how, when and where the work is done, subject to any deadlines the Parties agree. The Parties may change the Services only in writing.`,
  termHeading: 'Term',
  termOpen:
    'This Agreement starts on the Effective Date and continues until either Party ends it under the Termination clause.',
  termFixed: (end: string) =>
    `This Agreement starts on the Effective Date and ends on ${end}, unless it is ended earlier under the Termination clause or the Parties extend it in writing.`,
  feesHeading: 'Fees and Payment',
  fees: (role: string, fee: string, invoicing: string, due: string) =>
    `The Client shall pay the ${role} ${fee} for the Services. The ${role} shall invoice the Client ${invoicing}. ${due} Unless stated otherwise, fees do not include sales tax, VAT or similar taxes, which the Client shall pay where they apply.`,
  invoicingMonthly: 'monthly in arrears',
  invoicingMilestone: 'when each agreed milestone is reached',
  invoicingCompletion: 'when the Services are complete',
  dueOnReceipt: 'Each invoice is due on receipt.',
  dueWithin: (count: number) => `Each invoice is due within ${days(count)} of its date.`,
  expensesHeading: 'Expenses',
  expensesRepaid: (role: string) =>
    `The Client shall repay the reasonable expenses that the ${role} incurs in providing the Services, provided the Client approved them in writing beforehand and the ${role} supplies receipts.`,
  expensesOwn: (role: string) =>
    `The ${role} bears its own costs and expenses of providing the Services.`,
  statusHeading: 'Independent Contractor',
  status: (role: string) =>
    `The ${role} is an independent contractor. Nothing in this Agreement makes the ${role} an employee, partner or agent of the Client, and the ${role} has no authority to bind the Client. The ${role} supplies its own equipment and tools, may work for others, and is responsible for its own taxes, insurance and social contributions and for those of anyone it engages. The ${role} is not entitled to employee benefits from the Client.`,
  workHeading: 'Work Product',
  workClient: (role: string) =>
    `Once the Client has paid for it in full, everything the ${role} creates specifically for the Client in providing the Services (the “Work Product”), and all intellectual property rights in it, belongs to the Client, and the ${role} assigns those rights to the Client. The ${role} keeps its tools, methods, know-how and anything it created before or outside this Agreement, and grants the Client a perpetual, worldwide, royalty-free licence to use any of them that form part of the Work Product.`,
  workProvider: (role: string) =>
    `The ${role} owns everything it creates in providing the Services (the “Work Product”) and all intellectual property rights in it. Once the Client has paid for it in full, the ${role} grants the Client a perpetual, worldwide, royalty-free, non-exclusive licence to use, copy and adapt the Work Product for the Client’s own business.`,
  confidentialityHeading: 'Confidentiality',
  confidentialityText:
    'Each Party shall keep confidential any information of the other that is not public and that it learns in connection with this Agreement, use it only to perform or receive the Services, and share it only with people who need it for that purpose and are bound to keep it confidential. This does not apply to information that is or becomes public without a breach of this Agreement, that the receiving Party already lawfully knew or lawfully receives from someone else, or that the law requires it to disclose. These duties continue after this Agreement ends.',
  warrantiesHeading: 'Warranties',
  warranties: (role: string) =>
    `Each Party confirms that it is free to enter into this Agreement. The ${role} confirms that, to its knowledge, the Work Product will be its own original work or work it has the right to supply, and will not infringe anyone else’s rights.`,
  liabilityHeading: 'Liability',
  liabilityCapped:
    'Neither Party is liable to the other for loss of profit or for indirect or consequential loss. Each Party’s total liability under this Agreement is limited to the fees paid and payable under it in the twelve months before the claim arose. Nothing in this Agreement limits liability for fraud, for deliberate wrongdoing, or for anything that the law does not allow to be limited.',
  liabilityOpen:
    'Neither Party is liable to the other for loss of profit or for indirect or consequential loss. Nothing in this Agreement limits liability for fraud, for deliberate wrongdoing, or for anything that the law does not allow to be limited.',
  terminationHeading: 'Termination',
  terminationNotice: (count: number, role: string) =>
    `Either Party may end this Agreement by giving the other ${daysOf(count)} written notice. Either Party may end it immediately by written notice if the other commits a serious breach and does not put it right within 14 days of being asked to. When this Agreement ends, the Client shall pay for the Services provided up to the end date, and the ${role} shall hand over all Work Product that has been paid for and return the Client’s property.`,
  terminationImmediate: (role: string) =>
    `Either Party may end this Agreement at any time by written notice to the other. When this Agreement ends, the Client shall pay for the Services provided up to the end date, and the ${role} shall hand over all Work Product that has been paid for and return the Client’s property.`,
  nonSolicitHeading: 'No Solicitation of Staff',
  nonSolicitText:
    'While this Agreement runs and for twelve months after it ends, neither Party shall directly solicit for employment any employee of the other whom it met through the Services. General recruitment advertising that does not target those employees is not solicitation.',
  lawHeading: 'Governing Law',
  law: (place: string) =>
    `This Agreement is governed by the laws of ${place}, and the courts of ${place} have exclusive jurisdiction over any dispute arising from it.`,
  generalHeading: 'General',
  general:
    'This Agreement is the entire agreement between the Parties about its subject and replaces any earlier understanding about it. It may be changed only in writing signed by both Parties. Neither Party may transfer it without the other’s written consent, which shall not be unreasonably withheld. If any part of it is found unenforceable, the rest remains in force. Notices must be in writing. It may be signed in counterparts and by electronic signature, each of which counts as an original.',
  signatureLead: 'Signed by the Parties on the dates below.',
});
