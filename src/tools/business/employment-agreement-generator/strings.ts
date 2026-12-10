import { defineStrings, plural } from '@/lib/strings';

const months = (count: number) =>
  plural(count, { one: `${count} month`, other: `${count} months` });
const hours = (count: number) => plural(count, { one: `${count} hour`, other: `${count} hours` });
const weeksOf = (count: number) =>
  plural(count, { one: `${count} week’s`, other: `${count} weeks’` });

export const s = defineStrings('business/employment-agreement-generator', {
  // Controls
  employer: 'Employer',
  employerPlaceholder: 'Company name',
  employerAddress: 'Employer’s address',
  addressPlaceholder: 'Street, city, postcode',
  employee: 'Employee',
  personPlaceholder: 'Full name',
  employeeAddress: 'Employee’s address',
  startDate: 'Start date',
  endDate: 'End date',
  datePlaceholder: 'YYYY-MM-DD',
  dateHelp: 'Leave empty to fill it in by hand.',
  endDateHelp: 'Only for a fixed-term job. Leave empty for a permanent one.',
  jobTitle: 'Job title',
  jobTitlePlaceholder: 'Product Designer',
  duties: 'Main duties',
  dutiesPlaceholder: 'Design new product features\nRun user research sessions',
  dutiesHelp: 'Optional. One per line.',
  location: 'Place of work',
  locationPlaceholder: 'the Employer’s Bristol office',
  hoursPerWeek: 'Normal hours',
  hoursUnit: 'hours a week',
  pay: 'Pay',
  payPlaceholder: 'USD 85,000 per year',
  payHelp: 'Before tax, with its period: per year, per month or per hour.',
  payFrequency: 'Paid',
  monthly: 'Monthly',
  twiceMonthly: 'Twice a month',
  biweekly: 'Every two weeks',
  weekly: 'Weekly',
  leave: 'Paid leave',
  leavePlaceholder: '25 days of paid holiday per year',
  leaveHelp: 'Leave empty to refer to the Employer’s policies and the law.',
  probation: 'Probationary period',
  monthsUnit: 'months',
  probationHelp: '0 for none.',
  ending: 'Either side can end the job',
  endingNotice: 'With notice',
  endingAtWill: 'At will',
  endingHelp: 'At will is usual in most of the United States. Elsewhere, choose notice.',
  noticeWeeks: 'Notice period',
  weeksUnit: 'weeks',
  noticeHelp: 'Only used with notice. The law may require longer.',
  inventions: 'Work created in the job belongs to the Employer',
  inventionsHelp: 'Adds an intellectual property clause.',
  nonSolicit: 'Add a no-poaching clause',
  nonSolicitHelp:
    'For twelve months after leaving, the Employee may not recruit the Employer’s staff.',
  governingLaw: 'Governing law',
  lawPlaceholder: 'the State of New York',
  lawHelp: 'The country, state or province whose law and courts apply.',
  signer: 'Employer signs as',
  signerPlaceholder: 'Name, Title',
  pageSize: 'PDF page size',
  letter: 'Letter',
  a4: 'A4',
  notAdvice:
    'This is a general template, not legal advice. Employment law sets minimum pay, leave, notice and dismissal rights that differ between countries and states and that this document cannot reduce. Have it checked where the job is based before anyone signs.',

  // The agreement
  title: 'Employment Agreement',
  opening: (date: string, employer: string, employee: string) =>
    `This Employment Agreement (the “Agreement”) is made between ${employer} (the “Employer”) and ${employee} (the “Employee”). Employment under it starts on ${date} (the “Start Date”).`,
  positionHeading: 'Position and Duties',
  position: (jobTitle: string) =>
    `The Employer employs the Employee as ${jobTitle}. The Employee shall carry out the duties of that position and any other reasonable duties the Employer assigns that fit the Employee’s skills, and shall follow the Employer’s lawful and reasonable instructions and its policies as they apply from time to time.`,
  positionWithDuties: (jobTitle: string) =>
    `The Employer employs the Employee as ${jobTitle}. The main duties of the position are:`,
  positionTail:
    'The Employee shall also carry out any other reasonable duties the Employer assigns that fit the Employee’s skills, and shall follow the Employer’s lawful and reasonable instructions and its policies as they apply from time to time.',
  termHeading: 'Term',
  termPermanent:
    'The employment starts on the Start Date and continues until either Party ends it under the Ending the Employment clause.',
  termFixed: (end: string) =>
    `The employment starts on the Start Date and ends on ${end} without the need for notice, unless either Party ends it earlier under the Ending the Employment clause or the Parties agree in writing to extend it.`,
  probationHeading: 'Probationary Period',
  probationText: (count: number) =>
    `The first ${months(count)} of the employment are a probationary period, during which the Employer will assess the Employee’s suitability for the position. The Employer may extend the period once, in writing, where the law allows.`,
  placeHeading: 'Place and Hours of Work',
  place: (location: string, count: number) =>
    `The Employee’s normal place of work is ${location}. Normal working hours are ${hours(count)} a week, at the times the Employer reasonably sets. Any additional hours are worked and paid as the law requires.`,
  payHeading: 'Pay',
  payText: (pay: string, frequency: string) =>
    `The Employer shall pay the Employee ${pay}, ${frequency}, less tax and other deductions that the law requires or the Employee has agreed to in writing. The Employer shall repay reasonable business expenses that the Employee incurs with its approval and supports with receipts.`,
  frequencyMonthly: 'paid monthly',
  frequencyTwiceMonthly: 'paid twice a month',
  frequencyBiweekly: 'paid every two weeks',
  frequencyWeekly: 'paid weekly',
  leaveHeading: 'Leave and Benefits',
  leaveStated: (leave: string) =>
    `The Employee is entitled to ${leave}, in addition to public holidays, and to sick leave, family leave and any other leave the law provides. The Employee may take part in the benefit plans the Employer offers to employees in similar positions, under the terms of each plan.`,
  leaveByPolicy:
    'The Employee is entitled to paid holiday under the Employer’s policies and never less than the law requires, and to sick leave, family leave and any other leave the law provides. The Employee may take part in the benefit plans the Employer offers to employees in similar positions, under the terms of each plan.',
  confidentialityHeading: 'Confidentiality',
  confidentialityText:
    'During and after the employment, the Employee shall keep confidential the Employer’s information that is not public, including its business plans, finances, customers, products, software and trade secrets, and shall use it only to do the job. This does not apply to information that becomes public without the Employee’s fault, and nothing in this Agreement stops the Employee from reporting a suspected breach of the law to a public authority or from making any other disclosure that the law protects.',
  inventionsHeading: 'Intellectual Property',
  inventionsText:
    'Everything the Employee creates in the course of the employment, and all intellectual property rights in it, belongs to the Employer, and the Employee assigns those rights to the Employer as far as the law allows. This does not apply to anything the Employee creates entirely in their own time, without the Employer’s equipment or confidential information, that does not relate to the Employer’s business or to the Employee’s work for it.',
  conflictsHeading: 'Other Work',
  conflicts:
    'While employed, the Employee shall not do work for a competitor of the Employer, or other work that conflicts with the Employee’s duties, without the Employer’s written consent.',
  endingHeading: 'Ending the Employment',
  endingNoticeText: (count: number) =>
    `Either Party may end the employment by giving the other ${weeksOf(count)} written notice, or any longer notice the law requires. The Employer may instead pay the Employee’s basic pay for all or part of the notice period. The Employer may end the employment without notice for serious misconduct, where the law allows. Any legal protection against unfair or unlawful dismissal is unaffected.`,
  endingProbation: (count: number) =>
    ` During the probationary period, either Party may end the employment by giving ${weeksOf(count)} written notice, or any longer notice the law requires.`,
  endingAtWillText:
    'The employment is at will. Either Party may end it at any time, with or without cause and with or without notice, subject to the law. Nothing in this Agreement or in the Employer’s policies promises employment for any fixed period, and this can be changed only in a written agreement signed by an authorised officer of the Employer.',
  returnHeading: 'Return of Property',
  returnText:
    'When the employment ends, the Employee shall return all of the Employer’s property, documents and equipment and shall not keep copies of its confidential information. The Employer shall pay all pay and accrued entitlements owed to the Employee up to the last day, when the law requires them to be paid.',
  nonSolicitHeading: 'No Solicitation of Staff',
  nonSolicitText:
    'For twelve months after the employment ends, the Employee shall not directly solicit any employee of the Employer with whom the Employee worked to leave the Employer. General job advertising that does not target those employees is not solicitation. This clause applies only as far as the governing law allows.',
  lawHeading: 'Governing Law',
  law: (place: string) =>
    `This Agreement is governed by the laws of ${place}. Any rights the Employee has under the mandatory employment laws of the place where the Employee works are unaffected.`,
  generalHeading: 'General',
  general:
    'This Agreement is the entire agreement between the Parties about the employment and replaces any earlier offer or understanding about it. It may be changed only in writing signed by both Parties. If any part of it is found unenforceable, the rest remains in force. It may be signed in counterparts and by electronic signature, each of which counts as an original.',
  signatureLead: 'Signed by the Parties on the dates below.',
  employeeRole: 'Employee',
});
