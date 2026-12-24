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
  classification: 'Overtime',
  classNone: 'Not stated',
  classExempt: 'Exempt (salary covers all hours)',
  classNonExempt: 'Non-exempt (overtime is paid)',
  classificationHelp:
    'The legal classification under United States wage law. It depends on the duties and the pay, not on this choice.',
  bonus: 'Bonus or commission',
  bonusPlaceholder: 'an annual bonus of up to 10% of base salary',
  equity: 'Equity',
  equityPlaceholder: 'an option to buy 10,000 shares of common stock',
  benefits: 'Benefits',
  benefitsPlaceholder: 'health, dental and vision insurance and a 401(k) plan',
  optionalHelp: 'Optional. Leave empty to leave the clause out.',
  customerNonSolicit: 'Add a no-poaching-of-customers clause',
  customerNonSolicitHelp: 'For twelve months after leaving. Void in California and North Dakota.',
  nonCompete: 'Add a non-compete clause',
  nonCompeteHelp:
    'Void in California, Minnesota, North Dakota and Oklahoma, and limited in many other states.',
  nonCompeteMonths: 'Non-compete lasts',
  nonCompeteArea: 'Non-compete area',
  nonCompeteAreaPlaceholder: 'within 50 miles of Austin, Texas',
  backgroundCheck: 'Depends on background and reference checks',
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
  probationAtWill: (count: number) =>
    `The first ${months(count)} of the employment are an introductory period, during which the Employer will assess the Employee’s suitability for the position. The employment is at will during this period and after it, and completing the period does not change that.`,
  placeHeading: 'Place and Hours of Work',
  place: (location: string, count: number) =>
    `The Employee’s normal place of work is ${location}. Normal working hours are ${hours(count)} a week, at the times the Employer reasonably sets. Any additional hours are worked and paid as the law requires.`,
  payHeading: 'Pay',
  payText: (pay: string, frequency: string) =>
    `The Employer shall pay the Employee ${pay}, ${frequency}, less tax and other deductions that the law requires or the Employee has agreed to in writing. The Employer shall repay reasonable business expenses that the Employee incurs with its approval and supports with receipts.`,
  payExempt:
    ' The position is classified as exempt from the overtime rules of the Fair Labor Standards Act and of state law, so this pay covers all hours worked.',
  payNonExempt:
    ' The position is classified as non-exempt. The Employee shall record all time worked accurately, shall not work overtime without approval in advance, and will be paid overtime at the rate the law requires.',
  bonusHeading: 'Bonus and Incentive Pay',
  bonusText: (bonus: string) =>
    `The Employee is eligible for ${bonus}. The Employer sets the targets and decides in good faith whether they are met, under any written plan that applies. Unless that plan or the law says otherwise, an incentive payment is earned only if the Employee is still employed on the day it is paid.`,
  equityHeading: 'Equity',
  equityText: (equity: string) =>
    `Subject to the approval of the Employer’s board of directors, the Employee will be granted ${equity}. The grant is governed by the Employer’s equity plan and the award agreement the Employee signs, including their vesting terms, and this Agreement gives no right to equity apart from them.`,
  benefitsNamed: (benefits: string) =>
    ` These currently include ${benefits}. The Employer may change or end a benefit plan at any time, as the plan and the law allow.`,
  eligibilityHeading: 'Conditions of Employment',
  eligibility:
    'As federal law requires, this employment depends on the Employee showing, within three business days of the Start Date, that the Employee is legally allowed to work in the United States (Form I-9).',
  background:
    ' It also depends on the satisfactory completion of the reference and background checks that the Employer carries out as the law allows.',
  backgroundOnly:
    'This employment depends on the satisfactory completion of the reference and background checks that the Employer carries out as the law allows.',
  frequencyMonthly: 'paid monthly',
  frequencyTwiceMonthly: 'paid twice a month',
  frequencyBiweekly: 'paid every two weeks',
  frequencyWeekly: 'paid weekly',
  leaveHeading: 'Leave and Benefits',
  leaveStated: (leave: string) =>
    `The Employee is entitled to ${leave}, in addition to public holidays, and to sick leave, family leave and any other leave the law provides. The Employee may take part in the benefit plans the Employer offers to employees in similar positions, under the terms of each plan.`,
  leaveByPolicy:
    'The Employee is entitled to paid vacation under the Employer’s policies and never less than the law requires, and to sick leave, family leave and any other leave the law provides. The Employee may take part in the benefit plans the Employer offers to employees in similar positions, under the terms of each plan.',
  confidentialityHeading: 'Confidentiality',
  confidentialityText:
    'During and after the employment, the Employee shall keep confidential the Employer’s information that is not public, including its business plans, finances, customers, products, software and trade secrets, and shall use it only to do the job. This does not apply to information that becomes public without the Employee’s fault, and nothing in this Agreement stops the Employee from reporting a suspected breach of the law to a public authority, from discussing pay or working conditions with others where the law protects that, or from making any other disclosure that the law protects. The Employee is not liable, under this Agreement or under any trade secret law that gives this protection, for disclosing a trade secret in confidence to a government official or a lawyer solely to report or investigate a suspected breach of the law, or in a document filed under seal in a court proceeding.',
  inventionsHeading: 'Intellectual Property',
  inventionsText:
    'Everything the Employee creates in the course of the employment, and all intellectual property rights in it, belongs to the Employer, and the Employee assigns those rights to the Employer as far as the law allows. This does not apply to anything the Employee creates entirely in their own time, without the Employer’s equipment or confidential information, that does not relate to the Employer’s business or to the Employee’s work for it.',
  inventionsNotice: (statute: string) =>
    ` This clause does not apply to an invention that ${statute} keeps out of an assignment to an employer, and this sentence is the written notice of that law.`,
  conflictsHeading: 'Other Work',
  conflicts:
    'While employed, the Employee shall not do work for a competitor of the Employer, or other work that conflicts with the Employee’s duties, without the Employer’s written consent.',
  endingHeading: 'Ending the Employment',
  endingNoticeText: (count: number) =>
    `Either Party may end the employment by giving the other ${weeksOf(count)} written notice, or any longer notice the law requires. The Employer may instead pay the Employee’s basic pay for all or part of the notice period. The Employer may end the employment without notice for serious misconduct, where the law allows. Any legal protection against unfair or unlawful dismissal is unaffected.`,
  endingProbation: (count: number) =>
    ` During the probationary period, either Party may end the employment by giving ${weeksOf(count)} written notice, or any longer notice the law requires.`,
  endingAtWillText:
    'The employment is at will. Either Party may end it at any time, with or without cause and with or without notice, subject to the law. Nothing in this Agreement or in the Employer’s policies promises employment for any fixed period, and this can be changed only in a written agreement signed by an authorized officer of the Employer.',
  returnHeading: 'Return of Property',
  returnText:
    'When the employment ends, the Employee shall return all of the Employer’s property, documents and equipment and shall not keep copies of its confidential information. The Employer shall pay all pay and accrued entitlements owed to the Employee up to the last day, when the law requires them to be paid.',
  nonSolicitHeading: 'No Solicitation of Staff',
  nonSolicitText:
    'For twelve months after the employment ends, the Employee shall not directly solicit any employee of the Employer with whom the Employee worked to leave the Employer. General job advertising that does not target those employees is not solicitation. This clause applies only as far as the governing law allows.',
  customerHeading: 'No Solicitation of Customers',
  customerText:
    'For twelve months after the employment ends, the Employee shall not solicit, for a business that competes with the Employer, any customer of the Employer with whom the Employee dealt, or about whom the Employee held confidential information, during the last twelve months of the employment. This clause applies only as far as the governing law allows.',
  nonCompeteHeading: 'Non-Competition',
  nonCompeteText: (count: number, area: string) =>
    `For ${months(count)} after the employment ends, the Employee shall not, ${area}, work for or own a business that competes with the part of the Employer’s business in which the Employee worked during the last twelve months of the employment, in a role like the Employee’s own or one in which the Employee would be likely to use the Employer’s confidential information. Owning up to two percent of a publicly traded company is not a breach. The Employee agrees that this restriction is no wider than is needed to protect the Employer’s legitimate business interests, and that the pay and benefits under this Agreement are given partly in return for it. This clause applies only as far as the governing law allows, and a court may narrow it to what the law permits.`,
  agreementName: 'this Agreement',
  lawTail:
    ' Any rights the Employee has under the mandatory employment laws of the place where the Employee works are unaffected.',
  generalHeading: 'General',
  general:
    'This Agreement is the entire agreement between the Parties about the employment and replaces any earlier offer or understanding about it. It may be changed only in writing signed by both Parties. A delay or failure to enforce a right is not a waiver of it. The Employer may transfer this Agreement to a successor to its business; the Employee may not transfer it. The terms that are meant to continue after the employment ends do so. It may be signed in counterparts and by electronic signature, each of which counts as an original.',
  signatureLead: 'Signed by the Parties on the dates below.',
  employeeRole: 'Employee',
  // Demo answers: made-up examples, `|` between entries.
  demoJobs:
    'Product Designer|Operations Manager|Senior Accountant|Customer Success Lead|Software Engineer|Marketing Coordinator|Warehouse Supervisor',
  demoDuties:
    'Lead the work of the team day to day\nReport progress to the Employer’s leadership each month\nTake on other reasonable duties that fit the role',
  demoLocation: (town: string) => `the Employer’s ${town} office`,
  demoPay: (amount: string) => `USD ${amount} per year`,
  demoBonuses:
    'an annual bonus of up to 10% of base salary|an annual bonus of up to 15% of base salary, based on company results|a quarterly bonus of up to USD 2,500',
  demoEquity:
    'an option to buy 5,000 shares of common stock|an option to buy 12,000 shares of common stock|a grant of 2,500 restricted stock units',
  demoLeave:
    '15 days of paid vacation per year|20 days of paid vacation per year|25 days of paid time off per year',
  demoBenefits:
    'health, dental and vision insurance and a 401(k) plan with a 4% match|health and dental insurance and a 401(k) plan|health insurance, a commuter allowance and a 401(k) plan',
  demoArea: (town: string, state: string) => `within 25 miles of ${town}, ${state}`,
});
