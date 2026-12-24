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
    'Client: ownership passes once the work is paid for. Contractor: the Client gets a license to use it.',
  confidentiality: 'Add a confidentiality clause',
  nonSolicit: 'Add a no-poaching clause',
  nonSolicitHelp: 'Neither side may directly recruit the other’s staff met through the work.',
  liabilityCap: 'Cap each side’s liability',
  liabilityCapHelp: 'At the fees paid in the twelve months before the claim.',
  noticeDays: 'Either side can end it with notice of',
  latePercent: 'Monthly interest on late invoices',
  latePercentUnit: '% a month',
  latePercentHelp: 'Set to 0 to use the statutory rate instead, where the law provides one.',
  indemnity: 'Add indemnities',
  indemnityHelp:
    'Each side covers the other against claims by outsiders that it caused, including a claim that the work copies someone else’s.',
  insurance: 'Require liability insurance',
  insuranceHelp: 'The person doing the work keeps cover in place and shows proof when asked.',
  insuranceAmount: 'Minimum cover',
  insurancePlaceholder: 'USD 1,000,000 per occurrence',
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
  lateStatutory: (role: string) =>
    `The ${role} may charge interest on an overdue amount at the statutory rate for late payment, where the law provides one.`,
  lateRate: (role: string, percent: string) =>
    `An overdue amount bears interest at ${percent}% a month, or at the highest rate the law allows if that is lower, from its due date until it is paid. The ${role} may suspend the Services while an undisputed invoice is more than 15 days overdue, after giving the Client written notice.`,
  fees: (role: string, fee: string, invoicing: string, due: string, late: string) =>
    `The Client shall pay the ${role} ${fee} for the Services. The ${role} shall invoice the Client ${invoicing}. ${due} ${late} The Client shall tell the ${role} in writing within 10 days of an invoice if it disputes any part of it, and shall pay the undisputed part on time. Unless stated otherwise, fees do not include sales tax, VAT or similar taxes, which the Client shall pay where they apply.`,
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
  materialsHeading: 'Client Materials and Cooperation',
  materials: (role: string) =>
    `The Client shall give the ${role} the information, materials, access and decisions it reasonably needs to provide the Services, and shall do so in good time. Anything the Client supplies remains the Client’s property, and the ${role} may use it only to provide the Services. The Client confirms that it has the right to supply those materials. Any deadline moves by the length of a delay the Client causes.`,
  statusHeading: 'Independent Contractor',
  status: (role: string) =>
    `The ${role} is an independent contractor. Nothing in this Agreement makes the ${role} an employee, partner or agent of the Client, and the ${role} has no authority to bind the Client. The ${role} supplies its own equipment and tools, may work for others, and is responsible for its own taxes, insurance and social contributions and for those of anyone it engages. The ${role} is not entitled to employee benefits from the Client.`,
  subcontractHeading: 'Subcontractors',
  subcontract: (role: string) =>
    `The ${role} may use subcontractors only with the Client’s written consent, which shall not be unreasonably withheld. The ${role} remains responsible for their work and their compliance with this Agreement as if it were its own, and shall bind them to confidentiality and intellectual property terms at least as protective as this Agreement.`,
  complianceHeading: 'Compliance with Laws',
  compliance: (role: string) =>
    `Each Party shall comply with the laws that apply to it in connection with this Agreement. The ${role} shall hold every license, registration and permit it needs to provide the Services.`,
  complianceUs: (role: string) =>
    ` Before the first payment, the ${role} shall give the Client a completed IRS Form W-9, or the Form W-8 that applies to it. The Client will report its payments to the ${role} on IRS Form 1099-NEC where the law requires, and will not withhold income tax, Social Security or Medicare contributions from them.`,
  workHeading: 'Work Product',
  workClient: (role: string) =>
    `Once the Client has paid for it in full, everything the ${role} creates specifically for the Client in providing the Services (the “Work Product”), and all intellectual property rights in it, belongs to the Client, and the ${role} assigns those rights to the Client. The ${role} keeps its tools, methods, know-how and anything it created before or outside this Agreement, and grants the Client a perpetual, worldwide, royalty-free license to use any of them that form part of the Work Product. The ${role} shall sign any document reasonably needed to record the Client’s ownership and, as far as the law allows, shall not assert moral rights in the Work Product against the Client.`,
  workProvider: (role: string) =>
    `The ${role} owns everything it creates in providing the Services (the “Work Product”) and all intellectual property rights in it. Once the Client has paid for it in full, the ${role} grants the Client a perpetual, worldwide, royalty-free, non-exclusive license to use, copy and adapt the Work Product for the Client’s own business.`,
  confidentialityHeading: 'Confidentiality',
  confidentialityText:
    'Each Party shall keep confidential any information of the other that is not public and that it learns in connection with this Agreement, use it only to perform or receive the Services, and share it only with people who need it for that purpose and are bound to keep it confidential. This does not apply to information that is or becomes public without a breach of this Agreement, that the receiving Party already lawfully knew or lawfully receives from someone else, or that the law requires it to disclose. These duties continue for five years after this Agreement ends, and for a trade secret for as long as it remains one.',
  dataHeading: 'Personal Data',
  dataText: (role: string) =>
    `If the ${role} handles personal data for the Client in providing the Services, it shall do so only on the Client’s instructions and for the Services, keep it secure, tell the Client promptly of any breach that affects it, and delete or return it when this Agreement ends. Each Party shall comply with the data protection laws that apply to it, and the Parties shall sign any further data processing terms those laws require.`,
  warrantiesHeading: 'Warranties',
  warranties: (role: string) =>
    `Each Party confirms that it is free to enter into this Agreement. The ${role} confirms that, to its knowledge, the Work Product will be its own original work or work it has the right to supply, and will not infringe anyone else’s rights.`,
  warrantyRemedy: (role: string) =>
    ` The ${role} warrants that it will perform the Services in a professional manner, with the skill and care usual in its field. If the Client tells the ${role} in writing within 30 days of delivery that any Services fall short of that standard, the ${role} shall perform them again at no further charge, or refund the fees paid for them if it cannot put them right. EXCEPT AS THIS AGREEMENT EXPRESSLY STATES, NEITHER PARTY GIVES ANY WARRANTY, AND EACH DISCLAIMS ALL IMPLIED WARRANTIES, INCLUDING THOSE OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE, TO THE EXTENT THE LAW ALLOWS.`,
  indemnityHeading: 'Indemnities',
  indemnityText: (role: string) =>
    `The ${role} shall defend the Client against any claim by a third party that the Work Product, as delivered, infringes that third party’s copyright, trademark, trade secret or patent, and shall pay the damages and costs finally awarded or agreed in settlement. This does not apply to the extent a claim arises from materials or instructions the Client supplied, from a change the ${role} did not make, or from combining the Work Product with something the ${role} did not supply or approve. Each Party shall also defend the other against any third-party claim that arises from its own gross negligence or willful misconduct, from bodily injury or damage to physical property that it causes, or from its breach of the law, and shall pay the damages and costs finally awarded or agreed in settlement.`,
  indemnityProcess:
    'A Party that wants this protection shall tell the other promptly in writing of the claim, let the other control the defense and any settlement, and give the help the other reasonably asks for at the other’s expense. The Party defending the claim shall not agree to a settlement that admits fault for the other or imposes a duty on it without the other’s written consent. A late notice excuses the defending Party only as far as the delay harmed its defense.',
  insuranceHeading: 'Insurance',
  insuranceText: (role: string, amount: string) =>
    `While this Agreement runs and for one year after it ends, the ${role} shall keep in force commercial general liability insurance, and professional liability insurance where its work calls for it, each with limits of at least ${amount}, from an insurer authorized to do business where the Services are performed, together with any workers’ compensation insurance the law requires. The ${role} shall give the Client a certificate of insurance when asked.`,
  liabilityHeading: 'Liability',
  liabilityCapped:
    'Neither Party is liable to the other for loss of profit or for indirect or consequential loss. Each Party’s total liability under this Agreement is limited to the fees paid and payable under it in the twelve months before the claim arose. These limits do not reduce the fees the Client owes, and the limit on total liability does not apply to a breach of a duty of confidentiality or to a duty to defend and pay under the Indemnities clause, if this Agreement has one. Nothing in this Agreement limits liability for fraud, for deliberate wrongdoing, or for anything that the law does not allow to be limited.',
  liabilityOpen:
    'Neither Party is liable to the other for loss of profit or for indirect or consequential loss. This does not reduce the fees the Client owes. Nothing in this Agreement limits liability for fraud, for deliberate wrongdoing, or for anything that the law does not allow to be limited.',
  terminationHeading: 'Termination',
  terminationNotice: (count: number, role: string) =>
    `Either Party may end this Agreement by giving the other ${daysOf(count)} written notice. Either Party may end it immediately by written notice if the other commits a serious breach and does not put it right within 14 days of being asked to. When this Agreement ends, the Client shall pay for the Services provided up to the end date, and the ${role} shall hand over all Work Product that has been paid for and return the Client’s property.`,
  terminationImmediate: (role: string) =>
    `Either Party may end this Agreement at any time by written notice to the other. When this Agreement ends, the Client shall pay for the Services provided up to the end date, and the ${role} shall hand over all Work Product that has been paid for and return the Client’s property.`,
  nonSolicitHeading: 'No Solicitation of Staff',
  nonSolicitText:
    'While this Agreement runs and for twelve months after it ends, neither Party shall directly solicit for employment any employee of the other whom it met through the Services. General recruitment advertising that does not target those employees is not solicitation.',
  agreementName: 'this Agreement',
  badLatePercent: 'Monthly interest must be a number from 0 to 5 percent.',
  warnCalifornia:
    'California presumes that a worker is an employee unless the hiring business can meet the “ABC test” in Labor Code section 2775 or one of its exemptions. The wording of this agreement does not decide that.',
  generalHeading: 'General',
  general:
    'This Agreement is the entire agreement between the Parties about its subject and replaces any earlier understanding about it. It may be changed only in writing signed by both Parties. Neither Party may transfer it without the other’s written consent, which shall not be unreasonably withheld. A delay or failure to enforce a right is not a waiver of it, and a waiver is effective only in writing. The terms that are meant to continue, including those on payment, Work Product, confidentiality, indemnities and liability, continue after this Agreement ends. Headings are for convenience and do not affect meaning. This Agreement binds and benefits each Party’s successors and permitted assigns, and no one else has rights under it. It may be signed in counterparts and by electronic signature, each of which counts as an original.',
  signatureLead: 'Signed by the Parties on the dates below.',
  // Demo answers: made-up examples, `|` between entries.
  demoServices:
    'Design and build the Client’s online shop\nTrain two members of staff to run it|Audit the Client’s bookkeeping for the last two financial years\nPrepare a written report with recommendations|Plan and run a six-week social media campaign\nReport weekly on reach and sign-ups|Review the Client’s warehouse layout\nDesign a new picking route and train the shift leads|Write and test a mobile app for booking appointments\nPublish it to the Apple and Google app stores',
  demoFees:
    'USD 85 per hour|USD 95 per hour|USD 120 per hour|USD 6,500 in total|USD 1,200 per week|USD 14,000 in total',
  demoInsurance:
    'USD 1,000,000 per occurrence|USD 2,000,000 per occurrence|USD 500,000 per occurrence',
});
