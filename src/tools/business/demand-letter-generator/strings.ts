import { defineStrings, plural } from '@/lib/strings';

const days = (count: number) => plural(count, { one: `${count} day`, other: `${count} days` });

export const s = defineStrings('business/demand-letter-generator', {
  // Controls
  sender: 'From',
  senderAddress: 'Your address',
  recipient: 'Sent to',
  recipientAddress: 'Their address',
  partyPlaceholder: 'Company or person',
  addressPlaceholder: 'Street, city, postcode',
  letterDate: 'Letter date',
  datePlaceholder: 'YYYY-MM-DD',
  dateHelp: 'Leave empty to fill it in by hand.',
  amount: 'Amount owed',
  amountPlaceholder: 'USD 2,400',
  amountHelp: 'The amount with its currency.',
  owedFor: 'Owed for',
  owedForPlaceholder: 'invoice 1042 dated 3 January 2026 for website design',
  owedForHelp: 'Completes “This amount is owed for…”.',
  dueDate: 'It was due on',
  dueDateHelp: 'Leave empty to leave the date out.',
  history: 'Earlier reminders',
  historyPlaceholder: 'Reminder emailed on 10 February 2026\nPhone call on 24 February 2026',
  historyHelp: 'Optional. One per line.',
  deadlineDays: 'Pay within',
  daysUnit: 'days',
  payTo: 'How to pay',
  payToPlaceholder:
    'Bank transfer to Northwind Ltd, account 12345678, sort code 01-02-03\nReference: invoice 1042',
  payToHelp: 'One line per detail. Leave empty to ask them to contact you.',
  interest: 'Say that interest and costs will be claimed',
  interestHelp: 'Only where your contract or the law gives you that right.',
  nextStep: 'If it is not paid, you will',
  nextCourt: 'Start a court claim',
  nextCollection: 'Pass the debt to a collection agency',
  nextAdvice: 'Take legal advice on next steps',
  open: 'Invite them to get in touch',
  openHelp: 'Offers to discuss a dispute or a payment plan before the deadline.',
  signer: 'Signed by',
  signerPlaceholder: 'Name, Title',
  pageSize: 'PDF page size',
  letter: 'Letter',
  a4: 'A4',
  previewLabel: 'Letter preview',
  notAdvice:
    'This is a general template for someone collecting money owed to them, not legal advice. Some courts expect particular steps before a claim, and businesses that collect debts for others face stricter rules. State only what is true, and threaten only steps you are entitled and prepared to take.',

  // The letter
  title: 'Demand for Payment',
  dear: (name: string) => `Dear ${name},`,
  owes: (sender: string, amount: string, owedFor: string) =>
    `You owe ${sender} ${amount}. This amount is owed for ${owedFor}.`,
  wasDue: (date: string) => ` Payment was due on ${date} and has not been received.`,
  notReceived: ' Payment is overdue and has not been received.',
  historyLead: 'We have already asked for payment:',
  demand: (amount: string, count: number) =>
    `Please pay ${amount} in full within ${days(count)} of the date of this letter.`,
  payLead: 'Payment can be made as follows:',
  payContact: 'Please contact us at the address above to arrange payment.',
  interestText:
    'If payment is not made by then, we will also claim the interest and recovery costs that our agreement or the law allows.',
  nextCourtText:
    'If we do not receive payment or hear from you within that time, we intend to start a court claim for the amount owed, without further notice.',
  nextCollectionText:
    'If we do not receive payment or hear from you within that time, we intend to pass this debt to a collection agency.',
  nextAdviceText:
    'If we do not receive payment or hear from you within that time, we will take legal advice on recovering the amount owed.',
  openText:
    'We would prefer to settle this without further steps. If you dispute the amount, or need to arrange payment in instalments, please reply in writing before the deadline and explain your position.',
  paid: 'If you have already paid, please send us the payment details so that we can trace it.',
  yours: 'Yours sincerely,',
  // Demo answers: made-up examples, `|` between entries.
  demoOwedFor:
    'invoice 2087 for website design|invoice 314 for catering at the spring open house|the unpaid balance of the March office cleaning contract|invoice 1150 for kitchen cabinet installation|rent for the storage unit for August and September',
  demoHistory: (first: string, second: string) =>
    `Reminder emailed on ${first}\nPhone call and second reminder on ${second}`,
  demoPayTo: (payee: string, reference: string) =>
    `Bank transfer to ${payee}, account number 000123456 (demo)\nReference: ${reference}`,
  demoReference: (number: number) => `demand ${number}`,
});
