import { defineStrings, plural } from '@/lib/strings';

const months = (count: number) =>
  plural(count, { one: `${count} month`, other: `${count} months` });

export const s = defineStrings('business/offer-letter-generator', {
  // Controls
  employer: 'Employer',
  employerPlaceholder: 'Company name',
  employerAddress: 'Employer’s address',
  addressPlaceholder: 'Street, city, postcode',
  candidate: 'Candidate',
  personPlaceholder: 'Full name',
  candidateAddress: 'Candidate’s address',
  letterDate: 'Letter date',
  datePlaceholder: 'YYYY-MM-DD',
  dateHelp: 'Leave empty to fill it in by hand.',
  jobTitle: 'Job title',
  jobTitlePlaceholder: 'Product Designer',
  hours: 'Hours',
  fullTime: 'Full-time',
  partTime: 'Part-time',
  startDate: 'Start date',
  manager: 'Reports to',
  managerPlaceholder: 'Name or job title',
  location: 'Place of work',
  locationPlaceholder: 'Our Bristol office, or remote',
  pay: 'Pay',
  payPlaceholder: 'USD 85,000 per year',
  payHelp: 'Before tax, with its period: per year, per month or per hour.',
  payFrequency: 'Paid',
  monthly: 'Monthly',
  twiceMonthly: 'Twice a month',
  biweekly: 'Every two weeks',
  weekly: 'Weekly',
  bonus: 'Bonus or commission',
  bonusPlaceholder: 'an annual bonus of up to 10% of salary',
  leave: 'Paid leave',
  leavePlaceholder: '25 days of paid holiday per year',
  optionalHelp: 'Optional. Leave empty to leave it out.',
  benefits: 'Benefits',
  benefitsPlaceholder: 'Health insurance\nPension contribution of 5%\nHome office allowance',
  benefitsHelp: 'Optional. One per line.',
  probation: 'Probationary period',
  monthsUnit: 'months',
  probationHelp: '0 for none.',
  atWill: 'State that employment is at will',
  atWillHelp: 'Usual in most of the United States. Leave off elsewhere.',
  rightToWork: 'Conditional on proof of the right to work',
  backgroundCheck: 'Conditional on a background check',
  references: 'Conditional on satisfactory references',
  acceptBy: 'Offer open until',
  acceptByHelp: 'Leave empty for no deadline.',
  signer: 'Signed by',
  signerPlaceholder: 'Name, Title',
  pageSize: 'PDF page size',
  letter: 'Letter',
  a4: 'A4',
  previewLabel: 'Letter preview',
  notAdvice:
    'This is a general template, not legal advice. Employment law differs widely between countries and states, including what an offer must say and whether at-will employment exists. Have it checked before you send it.',

  // The letter
  title: 'Offer of Employment',
  dear: (name: string) => `Dear ${name},`,
  offer: (employer: string, jobTitle: string, hours: string) =>
    `We are pleased to offer you the ${hours} position of ${jobTitle} at ${employer}. This letter sets out the main terms of the offer.`,
  hoursFull: 'full-time',
  hoursPart: 'part-time',
  start: (date: string, manager: string, location: string) =>
    `Start and place of work. Your first day will be ${date}. You will report to ${manager} and work from ${location}.`,
  payText: (pay: string, frequency: string) =>
    `Pay. You will be paid ${pay}, before tax and other deductions required by law, ${frequency}.`,
  frequencyMonthly: 'monthly',
  frequencyTwiceMonthly: 'twice a month',
  frequencyBiweekly: 'every two weeks',
  frequencyWeekly: 'weekly',
  bonusText: (bonus: string) =>
    `Bonus. You will be eligible for ${bonus}, under the rules of the scheme as they apply from time to time.`,
  leaveText: (leave: string) =>
    `Leave. You will be entitled to ${leave}, in addition to public holidays.`,
  benefitsLead: 'Benefits. You will be eligible for the following, under the terms of each plan:',
  probationText: (count: number) =>
    `Probation. The first ${months(count)} of your employment will be a probationary period, during which we will review how the role is going with you.`,
  atWillText: (employer: string) =>
    `At-will employment. Your employment with ${employer} is at will. Either you or ${employer} may end it at any time, with or without cause or notice. This letter is not a contract of employment for any fixed period.`,
  conditionsLead: 'Conditions. This offer depends on:',
  conditionRightToWork:
    'proof that you have the right to work in the country where the job is based;',
  conditionBackground: 'a background check with a result that is satisfactory to us;',
  conditionReferences: 'references that are satisfactory to us;',
  conditionAgreements: 'your signing our standard employment and confidentiality terms.',
  acceptDeadline: (date: string) =>
    `To accept, please sign and return a copy of this letter by ${date}. After that date the offer lapses.`,
  acceptOpen: 'To accept, please sign and return a copy of this letter.',
  closing: 'We look forward to welcoming you to the team.',
  yours: 'Yours sincerely,',
  forEmployer: (employer: string) => `For ${employer}`,
  acceptance: (employer: string) =>
    `I accept this offer of employment with ${employer} on the terms set out above.`,
  acceptedBy: 'Accepted by',
  // Demo answers: made-up examples, `|` between entries.
  demoJobs:
    'Product Designer|Operations Manager|Senior Accountant|Customer Success Lead|Software Engineer|Marketing Coordinator',
  demoManagers:
    'the Head of Design|the Director of Operations|the Chief Financial Officer|the VP of Customer Success|the Engineering Manager|the Marketing Director',
  demoLocation: (town: string) => `our ${town} office`,
  demoPay: (amount: string) => `USD ${amount} per year`,
  demoBonuses:
    'an annual bonus of up to 10% of salary|a signing bonus of USD 5,000|an annual bonus of up to 8% of salary, based on company results',
  demoLeave:
    '15 days of paid vacation per year|20 days of paid vacation per year|25 days of paid time off per year',
  demoBenefits:
    'Health, dental and vision insurance\n401(k) plan with a 4% match\nHome office allowance|Health insurance\n401(k) plan\nCommuter allowance|Health and dental insurance\nTwo paid volunteer days a year',
});
