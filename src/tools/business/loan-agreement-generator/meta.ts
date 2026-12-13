import { defineTool } from '@/lib/tool';

export default defineTool({
  slug: 'loan-agreement-generator',
  category: 'business',
  title: 'Loan Agreement Generator',
  description:
    'Write a loan agreement signed by lender and borrower, with interest, a monthly payment schedule, default terms, security and a guarantor, as Word, PDF or text.',
  intro:
    'Name the lender and the borrower, the amount and the interest rate, then choose how the loan is repaid: in equal monthly installments, interest monthly with the amount lent at the end, in one payment on a date, or when the lender asks. The monthly payment is worked out for you, and a schedule of every payment can be attached.\n\nAdd a fee for repaying early, late charges and a default rate, property that secures the loan, a guarantor, and the state whose law applies. The agreement updates as you type, and empty answers become blanks to complete by hand. Download a Word document to edit, a PDF to sign, or plain text.',
  keywords: [
    'loan agreement template',
    'loan contract',
    'personal loan agreement',
    'business loan agreement',
    'secured loan agreement',
    'family loan agreement',
    'loan agreement with payment schedule',
    'amortization schedule',
    'loan with guarantor',
    'docx',
  ],
  related: [
    'business/promissory-note-generator',
    'business/loan-calculator',
    'business/emi-calculator',
    'business/simple-interest-calculator',
    'business/demand-letter-generator',
  ],
  howItWorks: [
    'The agreement opens with a summary of its main terms, then sets out the loan and its payout, interest, repayment, early repayment, late charges, the borrower’s representations and undertakings, events of default, the lender’s remedies, security, any guaranty, transfer, notices, governing law and general terms.',
    'For equal monthly installments, the payment is the standard level payment that clears the loan over the term at a twelfth of the yearly rate each month, rounded to the cent; the last installment is adjusted to clear what is left. Schedule A lists every payment with its interest, principal and remaining balance.',
    'Interest is capped by the agreement at the highest rate the law allows. If you choose a US state, rates above its general limit for loans between individuals are flagged, and a secured loan gets a security interest under that state’s Uniform Commercial Code.',
    'Both parties sign on a separate signature page; a guarantor signs too, and a notary certificate can be added.',
  ],
  faq: [
    {
      q: 'Should I use a loan agreement or a promissory note?',
      a: 'A promissory note is the borrower’s one-sided promise to repay and suits a simple loan. A loan agreement is signed by both sides and adds the conditions for paying out the money, the borrower’s statements and undertakings, a fuller list of defaults and the lender’s remedies, which suits a larger, longer or business loan. Some lenders use both: the agreement for the terms and a note as the evidence of the debt.',
    },
    {
      q: 'How is the monthly payment worked out?',
      a: 'It is the fixed payment that repays the amount lent, with interest at a twelfth of the yearly rate on the balance each month, over the number of months chosen. Each payment is rounded to the cent, so the last one is a little different to clear the loan exactly. A payment made late or early changes the figures, and the agreement’s terms, not the schedule, then decide what is owed.',
    },
    {
      q: 'Do I have to charge interest on a loan to family or friends?',
      a: 'No, though tax authorities in some countries treat an interest-free or low-interest loan above a certain size as a gift or as income for the lender. In the United States the IRS publishes minimum rates for this each month. Check the rules where you live for a large loan.',
    },
    {
      q: 'Does naming security make the loan secured?',
      a: 'It records the agreement, but many places require a further step before security holds against other creditors, such as filing a financing statement or noting the lender on a vehicle title. The agreement commits the borrower to sign whatever that step needs.',
    },
    {
      q: 'Are the names and amounts stored or sent anywhere?',
      a: 'No. The agreement and its files are made in this tab, and nothing is kept in the page address or anywhere else, so the details are gone when you close the tab.',
    },
  ],
  produces: {
    kinds: [
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/pdf',
      'text/plain',
    ],
  },
});
