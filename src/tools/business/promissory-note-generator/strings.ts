import { defineStrings, plural } from '@/lib/strings';

const days = (count: number) => plural(count, { one: `${count} day`, other: `${count} days` });

export const s = defineStrings('business/promissory-note-generator', {
  // Controls
  borrower: 'Borrower',
  personPlaceholder: 'Name or company',
  borrowerAddress: 'Borrower’s address',
  addressPlaceholder: 'Street, city, postcode',
  lender: 'Lender',
  lenderAddress: 'Lender’s address',
  noteDate: 'Date of the note',
  datePlaceholder: 'YYYY-MM-DD',
  dateHelp: 'Leave empty to fill it in by hand.',
  principal: 'Amount lent',
  principalPlaceholder: 'USD 10,000',
  principalHelp: 'The amount with its currency.',
  interestRate: 'Interest',
  percentPerYear: '% a year',
  interestHelp:
    '0 for an interest-free loan. Many places cap the rate a private lender may charge.',
  repayment: 'Repaid',
  repayLump: 'In one payment on a date',
  repayInstallments: 'In monthly installments',
  repayDemand: 'When the lender asks',
  dueDate: 'Final due date',
  dueDateHelp: 'The date the whole balance must be paid. Not used when repaid on demand.',
  installment: 'Monthly installment',
  installmentPlaceholder: 'USD 450',
  installmentHelp: 'Only used with monthly installments.',
  firstPayment: 'First installment due',
  demandDays: 'Notice for a demand',
  daysUnit: 'days',
  demandHelp: 'Only used when repaid on demand.',
  graceDays: 'Grace period for a late payment',
  collateral: 'Security',
  collateralPlaceholder: 'the Borrower’s 2019 Honda Civic, VIN 2HGFC2F69KH500000',
  collateralHelp: 'Optional. Property the lender can claim if the loan is not repaid.',
  paymentMethod: 'Payments are made',
  paymentMethodPlaceholder: 'by bank transfer to the account the Lender names',
  paymentMethodHelp: 'Leave empty for “at the Lender’s address above”.',
  lateCharge: 'Late charge',
  percentOfPayment: '% of the late payment',
  lateChargeHelp:
    'Charged once on a payment that is still unpaid after the grace period. 0 for none.',
  defaultRate: 'Interest rate after a default',
  defaultRateHelp:
    'Replaces the normal rate while the Borrower is in default. 0 to keep the normal rate.',
  guarantor: 'Add a guarantor',
  guarantorHelp: 'Someone who promises to pay if the Borrower does not, and signs the note.',
  guarantorName: 'Guarantor',
  governingLaw: 'Governing law',
  lawPlaceholder: 'the State of New York',
  lawHelp: 'The country, state or province whose law applies.',
  lenderSigns: 'Add a signature line for the lender',
  lenderSignsHelp:
    'A note needs only the borrower’s signature; some lenders sign to acknowledge it.',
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
  previewLabel: 'Promissory note preview',
  notAdvice:
    'This is a general template, not legal advice. Interest limits, tax on loans between individuals, and the steps needed to make security over property effective all vary by place. Have it checked for a large loan or one that is secured.',
  badRate: 'Enter an interest rate from 0 to 100 percent a year.',

  // The note
  title: 'Promissory Note',
  promise: (borrower: string, lender: string, principal: string, date: string) =>
    `On ${date}, for value received, ${borrower} (the “Borrower”) promises to pay ${lender} (the “Lender”) the principal sum of ${principal} (the “Principal”), on the terms of this Note.`,
  interestHeading: 'Interest',
  interestNone: 'No interest is charged on the Principal.',
  interestText: (rate: string) =>
    `The unpaid Principal bears simple interest at ${rate}% a year from the date of this Note until it is paid in full, calculated on the actual number of days elapsed in a year of 365 days. If this rate is higher than the law allows, the highest rate the law allows applies instead.`,
  repaymentHeading: 'Repayment',
  repayLumpText: (due: string) =>
    `The Borrower shall pay the Principal and all interest in one payment on ${due} (the “Due Date”).`,
  repayInstallmentsText: (amount: string, first: string, due: string) =>
    `The Borrower shall pay installments of ${amount} each month, the first on ${first} and the rest on the same day of each following month, until the Principal and all interest are paid. Any balance still unpaid is due on ${due} (the “Due Date”). Each payment is applied first to interest and then to the Principal.`,
  repayDemandText: (count: number) =>
    `The Borrower shall pay the Principal and all interest within ${days(count)} of the Lender’s written demand for payment. The Lender may make that demand at any time.`,
  paymentsHeading: 'How Payments Are Made',
  payments: (method: string) =>
    `Each payment must be made in United States dollars, ${method}, without set-off or deduction. A payment that falls due on a Saturday, a Sunday or a public holiday is due on the next business day. Each payment is applied first to the costs of collection and late charges, then to interest, then to the Principal.`,
  paymentsAtAddress: 'at the Lender’s address above or another place the Lender names in writing',
  prepaymentHeading: 'Early Repayment',
  prepayment:
    'The Borrower may repay all or part of the Principal early at any time, without penalty. Interest is charged only up to the date of repayment.',
  defaultHeading: 'Default',
  defaultGrace: (count: number) =>
    `The Borrower is in default if a payment is not made within ${days(count)} of the date it is due, or if the Borrower becomes insolvent or bankrupt. On default the Lender may, by written notice, require the whole unpaid Principal and interest to be paid at once.`,
  defaultNoGrace:
    'The Borrower is in default if a payment is not made on the date it is due, or if the Borrower becomes insolvent or bankrupt. On default the Lender may, by written notice, require the whole unpaid Principal and interest to be paid at once.',
  costs:
    ' The Borrower shall pay the reasonable costs the Lender incurs in collecting what is owed after a default, including legal fees, as far as the law allows.',
  lateHeading: 'Late Charges and Default Interest',
  lateChargeText: (percent: string) =>
    `If a payment is still unpaid when the Borrower goes into default, the Borrower shall pay a late charge of ${percent}% of that payment, once for each late payment, or the highest charge the law allows if that is lower.`,
  defaultRateText: (rate: string) =>
    `While the Borrower is in default, the unpaid Principal bears interest at ${rate}% a year instead of the rate above, or at the highest rate the law allows if that is lower.`,
  securityUcc: (law: string) =>
    ` To secure everything owed under this Note, the Borrower grants the Lender a security interest in the Collateral and its proceeds under the Uniform Commercial Code as in force in ${law}, and authorizes the Lender to file a financing statement to perfect it. On default the Lender has the rights of a secured party under that law.`,
  guarantyHeading: 'Guaranty',
  guaranty: (guarantor: string) =>
    `${guarantor} (the “Guarantor”) guarantees to the Lender that every amount due under this Note will be paid in full when due. This is a guaranty of payment, not only of collection: the Lender may claim from the Guarantor without first claiming from the Borrower or the Collateral. The Guarantor waives presentment, demand, protest and notice of dishonor, and is not released by an extension of time or other change the Lender gives the Borrower.`,
  guarantorRole: 'Guarantor',
  noteName: 'this Note',
  securityHeading: 'Security',
  securityText: (collateral: string) =>
    `This Note is secured by ${collateral} (the “Collateral”). The Borrower shall keep the Collateral in good condition and shall not sell or give it away, or use it as security for another debt, while any amount remains unpaid. On default the Lender may take and sell the Collateral as the law allows and apply the proceeds to what is owed. The Borrower shall sign any further document the law requires to make this security effective.`,
  unsecuredHeading: 'No Security',
  unsecured: 'This Note is unsecured.',
  transferHeading: 'Transfer',
  transfer:
    'The Lender may transfer this Note to someone else and shall tell the Borrower in writing if it does. The Borrower may not transfer its obligations without the Lender’s written consent.',
  notaryDocument: 'This Note',
  generalHeading: 'General',
  general:
    'The Borrower waives presentment, demand for payment, protest and notice of dishonor, and any other formal step the Lender would otherwise have to take before enforcing this Note. If more than one person signs as Borrower, each is liable for the whole amount. If the Lender delays in enforcing a right or accepts a late payment, it does not give up that right. This Note may be changed only in writing signed by the Borrower and the Lender. This Note binds the Borrower’s heirs, successors and permitted assigns and benefits the Lender’s. A notice under it must be in writing and sent to the address above or a later address given by notice.',
  badLateCharge: 'Late charge must be a number from 0 to 10 percent.',
  badDefaultRate: 'Enter a default interest rate from 0 to 100 percent a year.',
  signatureLead: 'Signed by the Borrower on the date below.',
  signatureLeadBoth: 'Signed by the Borrower, and acknowledged by the Lender, on the dates below.',
  borrowerRole: 'Borrower',
  lenderRole: 'Lender',
  // Demo answers: made-up examples, `|` between entries.
  demoCollateral:
    'the Borrower’s 2018 Subaru Outback|the Borrower’s commercial espresso machine|the Borrower’s inventory and accounts receivable',
});
