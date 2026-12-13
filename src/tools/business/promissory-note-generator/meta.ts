import { defineTool } from '@/lib/tool';

export default defineTool({
  slug: 'promissory-note-generator',
  category: 'business',
  title: 'Promissory Note Generator',
  description:
    'Write a promissory note for a personal or business loan with the amount, interest, repayment schedule and security, as Word, PDF or text.',
  intro:
    'Name the borrower and the lender, the amount lent and the interest rate, then choose how the loan is repaid: in one payment on a date, in monthly installments, or when the lender asks. Add a grace period for late payments and, if the loan is secured, describe the property that backs it.\n\nThe note is the borrower’s written promise to repay. It updates as you type, and empty answers become blanks to complete by hand. Download a Word document to edit, a PDF to sign, or plain text.',
  keywords: [
    'loan agreement template',
    'iou template',
    'personal loan contract',
    'promissory note template',
    'loan note',
    'family loan agreement',
    'secured promissory note',
    'demand note',
    'docx',
  ],
  related: [
    'business/loan-agreement-generator',
    'business/loan-calculator',
    'business/emi-calculator',
    'business/simple-interest-calculator',
    'business/bill-of-sale-generator',
    'business/receipt-generator',
  ],
  howItWorks: [
    'The note opens with the promise to pay, then sets out interest, repayment, early repayment, default, security, transfer, governing law and general terms.',
    'Interest is simple interest on the unpaid amount. A rate of 0 writes an interest-free note, and any rate is limited by the note to the highest the law allows.',
    'Each repayment choice uses its own fields: a due date for one payment, an installment amount and first date for monthly payments, and a notice period for repayment on demand.',
    'Only the borrower needs to sign. You can add a line for the lender to acknowledge the note.',
  ],
  faq: [
    {
      q: 'What is the difference between a promissory note and a loan agreement?',
      a: 'A promissory note is a one-sided promise by the borrower to repay, and is usually enough for a simple loan between people who know each other. A loan agreement is signed by both sides and adds duties for the lender and more detailed conditions, which suits larger or commercial loans.',
    },
    {
      q: 'Do I have to charge interest?',
      a: 'No, though tax authorities in some countries treat an interest-free or low-interest loan above a certain size as a gift or as income. If you do charge interest, many places cap the rate a private lender may charge. Check both for a large loan.',
    },
    {
      q: 'Does naming security in the note make the loan secured?',
      a: 'It records the agreement, but many places require a further step before security holds against other creditors, such as registering it or noting it on a vehicle title. The note commits the borrower to sign whatever that step needs.',
    },
    {
      q: 'Are the names and amounts stored or sent anywhere?',
      a: 'No. The note and its files are made in this tab, and nothing is kept in the page address or anywhere else, so the details are gone when you close the tab.',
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
