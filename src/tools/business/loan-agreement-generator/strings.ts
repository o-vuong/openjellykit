import { defineStrings, plural } from '@/lib/strings';

const days = (count: number) => plural(count, { one: `${count} day`, other: `${count} days` });
const months = (count: number) =>
  plural(count, { one: `${count} month`, other: `${count} months` });
const installments = (count: number) =>
  plural(count, {
    one: `${count} monthly installment`,
    other: `${count} equal monthly installments`,
  });

export const s = defineStrings('business/loan-agreement-generator', {
  // Controls: the parties
  lender: 'Lender',
  partyPlaceholder: 'Name or company',
  lenderAddress: 'Lender’s address',
  addressPlaceholder: 'Street, city, postcode',
  lenderSigner: 'Signing for the lender',
  borrower: 'Borrower',
  borrowerAddress: 'Borrower’s address',
  borrowerSigner: 'Signing for the borrower',
  signerPlaceholder: 'Name, Title',
  signerHelp: 'Only for a company: the person who signs for it, and their title.',
  agreementDate: 'Date of the agreement',
  datePlaceholder: 'YYYY-MM-DD',
  dateHelp: 'Leave empty to fill it in by hand.',

  // Controls: the loan
  amount: 'Amount lent',
  amountHelp: '0 leaves a blank to fill in by hand, and no payment schedule.',
  currency: 'Currency',
  currencyHelp: 'A code or name written before each amount, such as USD or EUR.',
  purpose: 'Purpose of the loan',
  purposePlaceholder: 'buying equipment for the Borrower’s bakery',
  purposeHelp: 'Optional. The Borrower then promises to use the money only for it.',
  advance: 'Money paid to the borrower',
  advanceSigning: 'When the agreement is signed',
  advanceDate: 'On a later date',
  advanceOn: 'Date the money is paid',
  advanceMethod: 'Paid to the borrower',
  advanceMethodPlaceholder: 'by bank transfer to the account the Borrower names',
  advanceMethodHelp: 'Optional. How the lender hands over the money.',

  // Controls: interest and repayment
  interestRate: 'Interest',
  percentPerYear: '% a year',
  interestHelp:
    '0 for an interest-free loan. Many places cap the rate a private lender may charge.',
  repayment: 'Repaid',
  repayAmortizing: 'In equal monthly installments',
  repayInterestOnly: 'Interest monthly, the amount lent at the end',
  repayLump: 'In one payment on a date',
  repayDemand: 'When the lender asks',
  termMonths: 'Number of monthly payments',
  monthsUnit: 'months',
  termHelp:
    '36 for three years. The last payment falls this many months after the first, less one.',
  firstPayment: 'First payment due',
  firstPaymentHelp: 'Later payments fall on the same day of each month.',
  maturityDate: 'Date the loan must be repaid',
  maturityHelp: 'The whole amount and interest are due on this date.',
  demandDays: 'Notice for a demand',
  daysUnit: 'days',
  demandHelp: 'How long the borrower has to pay once the lender asks.',
  schedule: 'Attach a payment schedule',
  scheduleHelp:
    'Lists every payment with its interest, principal and the balance left, assuming each is paid on time.',
  paymentMethod: 'Payments are made',
  paymentMethodPlaceholder: 'by bank transfer to the account the Lender names',
  paymentMethodHelp: 'Leave empty for “at the Lender’s address above”.',
  prepayment: 'Repaying early',
  prepayFree: 'No fee',
  prepayFee: 'With a fee',
  prepaymentFee: 'Fee for repaying early',
  percentOfPrepaid: '% of the amount repaid early',
  prepaymentFeeHelp: 'Some places forbid or limit this fee, especially on consumer loans.',

  // Controls: late payment and default
  graceDays: 'Grace period for a late payment',
  lateCharge: 'Late charge',
  percentOfPayment: '% of the late payment',
  lateChargeHelp:
    'Charged once on a payment that is still unpaid after the grace period. 0 for none.',
  defaultRate: 'Interest rate after a default',
  defaultRateHelp:
    'Replaces the normal rate while the borrower is in default. 0 to keep the normal rate.',
  cureDays: 'Time to fix another breach',
  cureDaysHelp:
    'How long the borrower has, after notice, to put right a breach other than a missed payment.',

  // Controls: security and support
  collateral: 'Security',
  collateralPlaceholder: 'the Borrower’s 2019 Honda Civic, VIN 2HGFC2F69KH500000',
  collateralHelp: 'Optional. Property the lender can claim if the loan is not repaid.',
  insurance: 'Borrower insures the security',
  insuranceHelp: 'Requires insurance for its full value, with the lender named on the policy.',
  guarantor: 'Add a guarantor',
  guarantorHelp: 'Someone who promises to pay if the borrower does not, and signs the agreement.',
  guarantorName: 'Guarantor',
  guarantorAddress: 'Guarantor’s address',
  reporting: 'Borrower shares financial information',
  reportingHelp:
    'The borrower must give the lender reasonable financial information on request. Common for business loans.',

  // Controls: law and signing
  governingLaw: 'Governing law',
  county: 'County',
  lawPlaceholder: 'the State of New York',
  lawHelp: 'The country, state or province whose law applies.',
  notarize: 'Valid only when notarized',
  notarizeHelp:
    'Adds a clause that makes notarization a condition, and a certificate for the notary to complete. Some places require the notary’s own certificate wording instead.',
  notaryState: 'Notarized in (state or country)',
  notaryStatePlaceholder: 'Texas',
  notaryCounty: 'County or city',
  notaryCountyPlaceholder: 'Travis County',
  notaryOnly: 'Only used when notarization is switched on.',
  pageSize: 'PDF page size',
  letter: 'Letter',
  a4: 'A4',
  previewLabel: 'Loan agreement preview',
  notAdvice:
    'This is a general template, not legal advice. Interest limits, rules on late and early repayment fees, consumer lending law, tax on loans between individuals, and the steps that make security over property effective all vary by place. Have it checked for a large loan, a secured loan, or a loan to a consumer made in the course of business.',

  // Errors and warnings
  badAmount: 'Enter an amount from 0 to 1,000,000,000,000.',
  badRate: 'Enter an interest rate from 0 to 100 percent a year.',
  badDefaultRate: 'Enter a default interest rate from 0 to 100 percent a year.',
  badLateCharge: 'Late charge must be a number from 0 to 10 percent.',
  badPrepaymentFee: 'The fee for repaying early must be a number from 0 to 10 percent.',
  warnInterestOnlyFree:
    'An interest-free loan repaid as “interest monthly” has no monthly payments: the whole amount is simply due at the end. Choosing “in one payment on a date” says the same more plainly.',

  // The agreement
  title: 'Loan Agreement',
  agreementName: 'this Agreement',
  opening: (date: string, lender: string, borrower: string) =>
    `This Loan Agreement (the “Agreement”) is made on ${date} between ${lender} (the “Lender”) and ${borrower} (the “Borrower”). Each is a “Party”.`,
  summaryLead: 'The main terms, set out in full below, are:',
  summaryPrincipal: (amount: string) => `Amount lent: ${amount}`,
  summaryRate: (rate: string) => `Interest: ${rate}`,
  summaryNoInterest: 'none',
  summaryRepayment: (how: string) => `Repaid: ${how}`,
  summaryAmortizing: (count: number, payment: string) => `in ${installments(count)} of ${payment}`,
  summaryInterestOnly: (count: number) =>
    `interest monthly for ${months(count)}, the amount lent with the last payment`,
  summaryLump: 'in one payment',
  summaryDemand: (count: number) => `within ${days(count)} of the Lender’s written demand`,
  summaryFirst: (date: string) => `First payment: ${date}`,
  summaryMaturity: (date: string) => `Final payment due: ${date}`,
  summaryInterest: (total: string) => `Total interest if every payment is made on time: ${total}`,
  agreed: 'The Parties agree as follows.',

  loanHeading: 'The Loan',
  loanText: (amount: string, words: string) =>
    `The Lender shall lend the Borrower ${amount}${words} (the “Loan”).`,
  loanWords: (words: string, currency: string) =>
    currency === '' ? ` (${words})` : ` (${words} ${currency})`,
  inWords: (whole: string, hundredths: string) => `${whole} and ${hundredths}/100`,
  purposeText: (purpose: string) => ` The Borrower shall use the Loan only for ${purpose}.`,
  notRevolving: ' An amount repaid may not be borrowed again.',

  advanceHeading: 'Payment of the Loan to the Borrower',
  advanceOnSigning:
    'The Lender shall pay the Loan to the Borrower when both Parties have signed this Agreement',
  advanceOnDate: (date: string) => `The Lender shall pay the Loan to the Borrower on ${date}`,
  advanceBy: (method: string) => `, ${method}`,
  advanceConditions: (secured: boolean, guaranteed: boolean) =>
    `. The Lender need not pay it if, at that time, an Event of Default has happened or would happen on payment, or a statement in the clause on the Borrower’s representations is untrue${
      secured || guaranteed
        ? `, or the Lender has not received ${
            secured && guaranteed
              ? 'this Agreement signed by the Guarantor and any document needed to make the security effective'
              : secured
                ? 'any document needed to make the security effective'
                : 'this Agreement signed by the Guarantor'
          }`
        : ''
    }. Interest runs from the day the Loan is paid.`,

  interestHeading: 'Interest',
  interestNone:
    'No interest is charged on the Loan, except as this Agreement provides after a default.',
  interestMonthly: (rate: string) =>
    `The unpaid principal of the Loan bears interest at ${rate}% a year, calculated monthly as one twelfth of that rate on the balance outstanding, on the basis of a 360-day year of twelve 30-day months.`,
  interestDaily: (rate: string) =>
    `The unpaid principal of the Loan bears simple interest at ${rate}% a year, calculated on the actual number of days elapsed in a year of 365 days.`,
  interestLimit:
    ' Interest is never charged at more than the highest rate the law allows. If any amount paid would be interest above that rate, it is applied to the principal, or refunded once the principal is paid.',

  repaymentHeading: 'Repayment',
  repayAmortizingText: (count: number, payment: string, first: string, last: string) =>
    `The Borrower shall repay the Loan with interest in ${installments(count)} of ${payment} each, the first on ${first} and the rest on the same day of each following month (each a “Payment Date”), the last on ${last} (the “Maturity Date”). The last installment is whatever amount then clears all principal and interest still unpaid.`,
  finalInstallment: (amount: string) =>
    ` If every installment is paid on time, the last will be ${amount}.`,
  repayInterestOnlyText: (payment: string, first: string, last: string, count: number) =>
    `${
      payment === ''
        ? ''
        : `The Borrower shall pay the interest that has accrued, ${payment} a month while the full principal is outstanding, on ${first} and on the same day of each following month (each a “Payment Date”). `
    }The Borrower shall repay the whole principal, with all interest still unpaid, on ${last} (the “Maturity Date”)${
      payment === ''
        ? ''
        : plural(count, {
            one: ', which is the only Payment Date',
            other: `, which is the last of ${count} monthly Payment Dates`,
          })
    }.`,
  repayLumpText: (due: string) =>
    `The Borrower shall repay the principal and all interest in one payment on ${due} (the “Maturity Date”).`,
  repayDemandText: (count: number) =>
    `The Borrower shall repay the principal and all interest within ${days(count)} after the Lender’s written demand for repayment. The Lender may make that demand at any time.`,
  scheduleRef:
    ' Schedule A sets out each payment, assuming each is made on its Payment Date. If a payment is late or early, the figures in Schedule A change, and this clause prevails over them.',

  paymentsHeading: 'How Payments Are Made',
  payments: (method: string) =>
    `Each payment must be made in the currency of the Loan, ${method}, in funds available on the day, without set-off, counterclaim or deduction. A payment that falls due on a Saturday, a Sunday or a public holiday is due on the next business day. Each payment is applied first to costs of collection and late charges, then to interest, then to principal.`,
  paymentsAtAddress: 'at the Lender’s address above or another place the Lender names in writing',

  prepaymentHeading: 'Early Repayment',
  prepaymentFree:
    'The Borrower may repay all or part of the Loan early at any time without a fee, on giving the Lender 5 business days’ written notice. Interest stops on the amount repaid from the day it is paid.',
  prepaymentWithFee: (percent: string) =>
    `The Borrower may repay all or part of the Loan early on giving the Lender 5 business days’ written notice, and shall then pay a fee of ${percent}% of the principal repaid early, or the highest fee the law allows if that is lower. No fee is due on a payment made on a Payment Date as scheduled, or on an amount the Lender demands after a default. Interest stops on the amount repaid from the day it is paid.`,
  prepaymentPartial:
    ' A partial early repayment reduces the principal and shortens the term: the installments stay the same and the Borrower keeps paying them until the Loan is repaid.',

  lateHeading: 'Late Charges and Default Interest',
  lateChargeText: (percent: string) =>
    `If a payment is not made within the grace period in the clause on Events of Default, the Borrower shall pay a late charge of ${percent}% of that payment, once for each late payment, or the highest charge the law allows if that is lower.`,
  defaultRateText: (rate: string) =>
    `While an Event of Default continues, the unpaid principal bears interest at ${rate}% a year instead of the rate above, or at the highest rate the law allows if that is lower.`,

  repsHeading: 'The Borrower’s Representations',
  repsLead:
    'The Borrower states to the Lender, on signing and again when the Loan is paid to it, that:',
  repCapacity:
    'the Borrower has the legal capacity and, if a company, the corporate authority to sign and perform this Agreement, and the person signing for it is authorized to do so;',
  repBinding: 'this Agreement is a legal, valid and binding obligation of the Borrower;',
  repNoConflict:
    'signing and performing this Agreement does not break any law, court order or other agreement that binds the Borrower;',
  repInformation:
    'all information the Borrower has given the Lender about its finances and circumstances is true and complete in every material respect;',
  repNoClaims:
    'no lawsuit, claim or proceeding is pending or threatened against the Borrower that could materially affect its ability to repay the Loan;',
  repCollateral:
    'the Borrower owns the Collateral outright, and nobody else has a lien, security interest or other claim on it.',

  dutiesHeading: 'The Borrower’s Undertakings',
  dutiesLead:
    'Until the Loan and everything else owed under this Agreement is paid, the Borrower shall:',
  dutyPurpose: 'use the Loan only for the purpose stated in this Agreement;',
  dutyNotify:
    'tell the Lender in writing within 10 days of any change in its name or address, and promptly of any Event of Default or anything that, with notice or time, would become one;',
  dutyComply:
    'pay its taxes when due and comply with the laws that apply to it, where failing to do so could materially affect its ability to repay the Loan;',
  dutyReporting:
    'give the Lender, within 30 days of a written request, such reasonable information about its finances as the Lender asks for, which the Lender shall keep confidential except as needed to enforce this Agreement;',
  dutyFurther:
    'sign any further document, and take any further step, reasonably needed to give the Lender the full benefit of this Agreement.',

  defaultHeading: 'Events of Default',
  defaultLead: 'Each of the following is an “Event of Default”:',
  eventPayment: (count: number) =>
    `the Borrower does not make a payment within ${days(count)} after it is due;`,
  eventPaymentNoGrace: 'the Borrower does not make a payment on the day it is due;',
  eventBreach: (count: number) =>
    `the Borrower breaks any other term of this Agreement and, if the breach can be put right, does not put it right within ${days(count)} after the Lender’s written notice;`,
  eventBreachNoCure: 'the Borrower breaks any other term of this Agreement;',
  eventRepresentation:
    'a statement the Borrower has made in or in connection with this Agreement proves to have been materially untrue when made;',
  eventInsolvency:
    'the Borrower becomes insolvent, cannot pay its debts as they fall due, makes an arrangement with or an assignment for the benefit of its creditors, has a receiver, trustee or similar officer appointed over any of its assets, or becomes the subject of bankruptcy, insolvency or liquidation proceedings that, if brought by someone else, are not dismissed within 60 days;',
  eventJudgment:
    'a court judgment against the Borrower that could materially affect its ability to repay the Loan remains unpaid and unstayed for 30 days;',
  eventCollateral:
    'the Collateral is lost, destroyed, seized or attached, or is sold, transferred or used as security for another debt without the Lender’s written consent;',
  eventGuarantor:
    'the Guarantor dies, becomes insolvent, or disputes, revokes or fails to honor the guaranty in this Agreement, unless the Borrower provides a replacement guarantor acceptable to the Lender within 30 days;',
  eventDeath:
    'if the Borrower is an individual, the Borrower dies or is declared legally incapable of managing their affairs, or, if a company, it is dissolved.',

  remediesHeading: 'The Lender’s Remedies',
  remedies:
    'While an Event of Default continues, the Lender may, by written notice to the Borrower, declare the whole unpaid principal, all accrued interest and every other amount owed under this Agreement immediately due and payable. If the Event of Default is a bankruptcy or insolvency proceeding, that happens automatically, without notice. The Lender may then enforce this Agreement and any security or guaranty for the Loan, in any order it chooses. The Borrower shall pay the reasonable costs the Lender incurs in collecting what is owed after an Event of Default, including legal fees, as far as the law allows. The Lender’s rights under this Agreement add to, and do not replace, its other rights under the law.',

  securityHeading: 'Security',
  securityText: (collateral: string) =>
    `The Loan is secured by ${collateral} (the “Collateral”). The Borrower shall keep the Collateral in good condition and in its possession, and shall not sell, lease or give it away, or use it as security for another debt, while any amount remains owed under this Agreement. After an Event of Default the Lender may take and sell the Collateral as the law allows and apply the proceeds to what is owed, and the Borrower remains liable for any shortfall. The Borrower shall sign any further document the law requires to make this security effective.`,
  securityUcc: (law: string) =>
    ` To secure everything owed under this Agreement, the Borrower grants the Lender a security interest in the Collateral and its proceeds under the Uniform Commercial Code as in force in ${law}, and authorizes the Lender to file a financing statement to perfect it. After an Event of Default the Lender has the rights of a secured party under that law.`,
  securityInsurance:
    ' The Borrower shall keep the Collateral insured against loss and damage for its full replacement value with a reputable insurer, name the Lender as loss payee or additional insured, and give the Lender proof of that insurance on request. If the Borrower does not, the Lender may insure the Collateral and add the premiums to what the Borrower owes.',
  unsecuredHeading: 'No Security',
  unsecured: 'The Loan is unsecured.',

  guarantyHeading: 'Guaranty',
  guaranty: (guarantor: string) =>
    `${guarantor} (the “Guarantor”) unconditionally guarantees to the Lender that every amount owed under this Agreement will be paid in full when due, and shall pay any such amount on the Lender’s written demand. This is a guaranty of payment, not only of collection: the Lender may claim from the Guarantor without first claiming from the Borrower or enforcing any security. The Guarantor waives presentment, demand, protest and notice of dishonor, and is not released by an extension of time, a change to this Agreement, or a release of security that the Lender gives the Borrower. The Guarantor signs this Agreement to accept this clause.`,
  guarantorRole: 'Guarantor',

  assignmentHeading: 'Transfer',
  assignment:
    'The Lender may transfer its rights under this Agreement to someone else and shall tell the Borrower in writing if it does; payments made to the Lender before the Borrower receives that notice count as payments to the new lender. The Borrower may not transfer its rights or obligations without the Lender’s written consent.',

  notaryDocument: 'This Agreement',

  generalHeading: 'General',
  general:
    'This Agreement, with any Schedule, is the entire agreement between the Parties about the Loan and replaces any earlier understanding about it. It may be changed only in writing signed by both Parties. If the Lender delays in enforcing a right, or accepts a late or partial payment, it does not give up that right, and a waiver is effective only in writing. If more than one person signs as Borrower, each is liable for the whole amount. Time is of the essence for every payment. The Borrower waives presentment, demand for payment, protest and notice of dishonor. This Agreement binds and benefits each Party’s heirs, successors and permitted assigns, and no one else has rights under it. Headings are for convenience only. This Agreement may be signed in counterparts and by electronic signature, each of which counts as an original.',
  signatureLead: 'Signed by the Parties on the dates below.',
  lenderRole: 'Lender',
  borrowerRole: 'Borrower',

  // Schedule A
  scheduleTitle: 'Schedule A: Payment Schedule',
  scheduleLead: (rate: string, currency: string) =>
    `Each payment below assumes every earlier payment was made in full on its Payment Date, with interest at ${rate}% a year calculated monthly. Amounts are ${currency === '' ? 'in the currency of the Loan' : `in ${currency}`}, rounded to the cent. Each line gives the payment, how it splits between interest and principal, and the principal still owed after it.`,
  scheduleRow: (
    number: number,
    due: string | null,
    payment: string,
    interest: string,
    principal: string,
    balance: string,
  ) =>
    `${number}.${due === null ? '' : ` ${due}:`} ${payment} = ${interest} interest + ${principal} principal; balance ${balance}`,
  scheduleTotals: (paid: string, interest: string) =>
    `Total of all payments: ${paid}, of which interest: ${interest}.`,
});
