import { defineStrings } from '@/lib/strings';

export const s = defineStrings('business/public-records-request', {
  // Controls
  requester: 'Your name',
  requesterPlaceholder: 'Name or organisation',
  requesterAddress: 'Your address',
  addressPlaceholder: 'Street, city, postcode',
  contact: 'Email or phone',
  contactPlaceholder: 'ada@example.org',
  contactHelp: 'Where the agency can reach you with questions or the records.',
  agency: 'Agency',
  agencyPlaceholder: 'City of Springfield Police Department',
  officer: 'Addressed to',
  officerPlaceholder: 'Records Officer',
  optionalHelp: 'Optional.',
  agencyAddress: 'Agency’s address',
  letterDate: 'Letter date',
  datePlaceholder: 'YYYY-MM-DD',
  dateHelp: 'Leave empty to fill it in by hand.',
  law: 'Law you are relying on',
  lawPlaceholder: 'the Freedom of Information Act',
  lawHelp:
    'The name of the freedom of information or public records law that covers this agency, with its citation if you know it. Leave empty for a blank.',
  records: 'Records requested',
  recordsPlaceholder:
    'All contracts between the department and Acme Towing\nInvoices paid under those contracts\nEmails between the Chief of Police and Acme Towing about contract renewal',
  recordsHelp:
    'One kind of record per line. Describe documents, not questions, as precisely as you can.',
  period: 'Time period',
  periodPlaceholder: '1 January 2025 to 30 June 2026',
  format: 'How you want them',
  formatElectronic: 'Electronic copies',
  formatPaper: 'Paper copies',
  formatInspect: 'To inspect in person',
  feeLimit: 'Fee limit',
  feeLimitPlaceholder: 'USD 25',
  feeLimitHelp:
    'The agency is asked to contact you before costs go above this. Leave empty to ask for an estimate first.',
  feeWaiver: 'Ask for fees to be waived',
  feeWaiverHelp: 'For requests made in the public interest and not for commercial use.',
  purpose: 'Public interest reason',
  purposePlaceholder: 'reporting on how the city awards towing contracts',
  purposeHelp: 'Completes “The records will be used for…”. Only used when asking for a waiver.',
  pageSize: 'PDF page size',
  letter: 'Letter',
  a4: 'A4',
  previewLabel: 'Letter preview',
  notAdvice:
    'This is a general template, not legal advice. Each jurisdiction has its own records law with its own name, deadlines, fees and exemptions, and many agencies have their own request form or portal. Name the law that covers the agency you are writing to, and check its rules before you send this.',

  // The letter
  title: 'Request for Public Records',
  toOfficer: (officer: string) => `Attention: ${officer}`,
  dear: 'To the records officer,',
  dearNamed: (officer: string) => `Dear ${officer},`,
  request: (law: string) => `Under ${law}, I request access to the following records:`,
  periodText: (period: string) =>
    `The request covers records created or dated in this period: ${period}.`,
  formatElectronicText:
    'Please provide the records as electronic copies, in the format in which they are held where possible, sent to the contact details below.',
  formatPaperText: 'Please provide paper copies of the records, sent to the address above.',
  formatInspectText:
    'I would like to inspect the records in person. Please tell me when and where they will be available.',
  feesLimit: (limit: string) =>
    `Fees. I agree to pay reasonable fees that the law allows, up to ${limit}. Please contact me before doing any work that would cost more.`,
  feesEstimate:
    'Fees. Please send me an estimate of any fees before doing work that will be charged for.',
  waiver: (purpose: string) =>
    `I ask that any fees be waived or reduced, as far as the law allows. The records will be used for ${purpose}, which is in the public interest and is not for commercial use.`,
  waiverPlain:
    'I ask that any fees be waived or reduced, as far as the law allows. Disclosing these records is in the public interest, and this request is not made for commercial use.',
  partial:
    'If any part of this request is refused, please release the rest, including any part of a record that can be separated from the part withheld, and tell me in writing which provision of the law you rely on for each refusal and how I can appeal.',
  clarify:
    'If the request is unclear or too broad, please contact me so that I can narrow it before you refuse or delay it. If you do not hold these records, please tell me who does.',
  timing: 'Please acknowledge this request and respond within the time the law sets.',
  thanks: 'Thank you for your help.',
  yours: 'Yours faithfully,',
  contactLine: (contact: string) => `Contact: ${contact}`,
  requesterRole: 'Requester',
  // Demo answers: made-up examples, `|` between entries.
  demoAgencies: (town: string) =>
    [
      `City of ${town} Police Department`,
      `City of ${town} Department of Public Works`,
      `${town} Unified School District`,
      `City of ${town} Planning Department`,
    ].join('|'),
  demoRecords:
    'All contracts between the department and Bluefinch Towing since 2024\nInvoices paid under those contracts\nEmails about renewing those contracts|The bid documents and scoring sheets for the 2025 road resurfacing contract\nThe signed contract and any change orders|Budget reports for school transportation for the last two school years\nThe current bus route contract|All permits issued for the Riverbend Plaza development\nCorrespondence with the developer about those permits',
  demoPeriod: (from: string, to: string) => `${from} to ${to}`,
  demoPurposes:
    'reporting on how the city awards towing contracts|a neighborhood association review of road repair spending|research on school transportation costs|understanding the approval of a local development',
  demoFeeLimits: 'USD 25|USD 50|USD 100',
});
