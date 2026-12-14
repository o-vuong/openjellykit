import { defineStrings } from '@/lib/strings';

export const s = defineStrings('business/termination-letter-generator', {
  // Controls
  employer: 'Employer',
  employerPlaceholder: 'Company name',
  employerAddress: 'Employer’s address',
  addressPlaceholder: 'Street, city, postcode',
  employee: 'Employee',
  personPlaceholder: 'Full name',
  employeeAddress: 'Employee’s address',
  jobTitle: 'Job title',
  jobTitlePlaceholder: 'Product Designer',
  letterDate: 'Letter date',
  datePlaceholder: 'YYYY-MM-DD',
  dateHelp: 'Leave empty to fill it in by hand.',
  lastDay: 'Last day of employment',
  reason: 'Reason',
  reasonUnstated: 'Not stated',
  reasonRedundancy: 'Position eliminated',
  reasonPerformance: 'Performance',
  reasonMisconduct: 'Misconduct',
  reasonProbation: 'Probation not passed',
  reasonFixedTerm: 'Fixed term ended',
  reasonHelp: 'Many countries require a stated, fair reason. Check before choosing “Not stated”.',
  details: 'Details',
  detailsPlaceholder:
    'the written warnings of 12 January and 9 February 2026 about missed deadlines',
  detailsHelp:
    'Optional. Completes “This follows…”. Keep to facts already discussed with the employee.',
  notice: 'Notice',
  noticeWorked: 'Worked until the last day',
  noticePaid: 'Paid instead of worked',
  noticeNone: 'None: effective immediately',
  finalPayDate: 'Final pay date',
  finalPayHelp: 'Leave empty to say “on or before the date the law requires”.',
  leavePaid: 'Unused leave is paid out',
  severance: 'Severance',
  severancePlaceholder: 'four weeks’ pay',
  benefitsEnd: 'Benefits end',
  benefitsEndPlaceholder: 'Your health cover continues until 30 April 2026',
  optionalHelp: 'Optional. Leave empty to leave it out.',
  property: 'Property to return',
  propertyDefault: 'Laptop and charger\nAccess card and keys',
  propertyHelp: 'One per line. Leave empty to leave the paragraph out.',
  confidentiality: 'Remind of confidentiality duties',
  contact: 'Contact for questions',
  contactPlaceholder: 'Sam Lee at people@northwind.example',
  signer: 'Signed by',
  signerPlaceholder: 'Name, Title',
  acknowledgement: 'Add a receipt line for the employee',
  acknowledgementHelp: 'Confirms the letter was received, not that the employee agrees with it.',
  pageSize: 'PDF page size',
  letter: 'Letter',
  a4: 'A4',
  previewLabel: 'Letter preview',
  notAdvice:
    'This is a general template, not legal advice. Ending someone’s employment is closely regulated: required reasons, procedures, notice, final pay deadlines and protected groups all differ between countries and states. Take advice before you send this letter.',

  // The letter
  title: 'Notice of Termination of Employment',
  dear: (name: string) => `Dear ${name},`,
  openingWithTitle: (employer: string, jobTitle: string, lastDay: string) =>
    `This letter confirms that your employment with ${employer} as ${jobTitle} will end. Your last day of employment will be ${lastDay}.`,
  opening: (employer: string, lastDay: string) =>
    `This letter confirms that your employment with ${employer} will end. Your last day of employment will be ${lastDay}.`,
  reasonRedundancyText:
    'The reason is that your position is being eliminated. This decision is about the role and not about your performance.',
  reasonPerformanceText:
    'The reason is that your performance has not met the requirements of the role.',
  reasonMisconductText: 'The reason is your conduct, which breached the standards we require.',
  reasonProbationText:
    'The reason is that you have not successfully completed your probationary period.',
  reasonFixedTermText:
    'The reason is that the fixed term of your employment is coming to an end and will not be renewed.',
  detailsText: (details: string) => `This follows ${details}.`,
  noticeWorkedText:
    'You will continue to work, and to be paid as usual, until your last day, which gives you the notice you are entitled to.',
  noticePaidText:
    'You are not required to work your notice period. Instead you will be paid in place of the notice you are entitled to.',
  noticeNoneText: 'Your employment ends without notice.',
  finalPayOn: (date: string) =>
    `Final pay. You will receive your final pay, covering everything earned up to your last day, on ${date}.`,
  finalPayByLaw:
    'Final pay. You will receive your final pay, covering everything earned up to your last day, on or before the date the law requires.',
  leavePaidText: ' It will include payment for leave you have accrued and not taken.',
  severanceText: (severance: string) =>
    `Severance. You will also receive ${severance}. If this is offered under a separate agreement, it depends on your signing that agreement.`,
  benefitsText: (text: string) =>
    `Benefits. ${text}. We will send you separately any information the law requires about continuing your cover.`,
  propertyLead: 'Company property. Please return the following on or before your last day:',
  confidentialityText:
    'Confidentiality. The duties you owe about our confidential information continue after your employment ends. This does not stop you from reporting a suspected breach of the law to a public authority.',
  contactText: (contact: string) =>
    `If you have questions about this letter or your final pay, please contact ${contact}.`,
  closing: 'We thank you for your work and wish you well.',
  yours: 'Yours sincerely,',
  receipt:
    'I confirm that I have received this letter. Signing does not mean that I agree with it.',
  receivedBy: 'Received by',
  // Demo answers: made-up examples, `|` between entries.
  demoJobs:
    'Product Designer|Operations Coordinator|Account Executive|Junior Accountant|Support Specialist',
  demoDetails: (first: string, second: string) =>
    `the written warnings of ${first} and ${second} about missed deadlines`,
  demoSeverance: 'four weeks’ pay|two weeks’ pay for each full year of service|eight weeks’ pay',
  demoBenefitsEnd: (date: string) => `Your health cover continues until ${date}`,
  demoProperty:
    'Laptop and charger\nAccess card and keys|Company phone\nAccess card|Laptop\nParking permit\nCorporate credit card',
  demoContact: (name: string, email: string) => `${name} at ${email}`,
});
