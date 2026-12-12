import { defineTool } from '@/lib/tool';

export default defineTool({
  slug: 'earnings-statement-generator',
  category: 'business',
  title: 'Earnings Statement Generator',
  description:
    'Make a pay stub that shows how gross pay becomes net pay: earnings, each deduction and year-to-date figures, as a plain PDF built on your device.',
  intro:
    'For a small employer who pays a handful of people and wants each of them to have a clear record. Enter the employer, the employee and the pay period, list the earnings as hours and a rate or as an amount, then list each deduction as a percent of gross pay or as an amount. The statement shows gross pay, every deduction, total deductions and net pay, with a year-to-date column when you type those figures.\n\nThe PDF is plain on purpose: black text, thin rules, figures lined up in columns, and net pay as the one line that stands out. This tool does the arithmetic and the layout only. It does not work out income tax, it is not payroll software, and it files nothing with anyone.',
  keywords: [
    'pay stub',
    'payslip',
    'wage statement',
    'paycheck stub',
    'pay stub maker',
    'salary slip',
    'gross to net',
    'payroll deductions',
    'net pay',
    'year to date',
  ],
  related: [
    'business/salary-converter',
    'business/timesheet-to-invoice',
    'business/expense-report',
    'business/invoice-generator',
    'business/employment-agreement-generator',
  ],
  flags: { needsWorker: true },
  howItWorks: [
    'Hours times rate is worked out exactly and rounded once to the smallest unit of the currency, halves away from zero. A row with only an amount is taken as typed: salary, a bonus, tips.',
    'A percent deduction is taken on gross pay and rounded the same way, and its rate is printed beside its name. A deduction row with no percent and no amount is left off; a typed 0 is printed as 0.00.',
    'Net pay is gross pay less total deductions. If the deductions come to more than gross pay, the tool says so and makes no statement.',
    'A year-to-date total appears only when every row above it has a year-to-date figure. A figure smaller than the row’s amount for this period is refused, because year to date includes this period.',
  ],
  faq: [
    {
      q: 'Does it work out income tax withholding?',
      a: 'No. It has no tax tables. Work the withholding out from your tax authority’s tables or calculator and type the amounts. Only flat rates on gross pay can be entered as a percent, such as the two that are filled in to start with.',
    },
    {
      q: 'What are the percentages taken on?',
      a: 'On gross pay: the sum of the earnings rows. If some pay is exempt from a tax, or a benefit comes out before tax so the tax is due on less than gross pay, work that deduction out yourself and type it as an amount.',
    },
    {
      q: 'Is this payroll software?',
      a: 'No. It makes a document. It does not pay anyone, keep records, file returns or send anything to a tax office. You still have to withhold, pay over and report what the law where you are requires.',
    },
    {
      q: 'Does the statement show everything the law requires?',
      a: 'That depends on where you are. Many states and countries list what a wage statement must show, such as the employer’s address, the pay period, hours and rates, and each deduction. Check the list for your state or country and add what it asks for in the rows or the notes.',
    },
    {
      q: 'Can I make a statement for income I want to show a lender or a landlord?',
      a: 'Only for pay that was really paid, in the amounts that were paid. A statement made to misstate income is fraud, whoever it is shown to.',
    },
    {
      q: 'Where do the names and amounts go?',
      a: 'Nowhere. The statement and the PDF are made in this page, nothing is uploaded, nothing is put in the page address and nothing is kept after you close the page. Download the PDF or the CSV before you leave.',
    },
  ],
  produces: { kinds: ['application/pdf', 'text/csv'] },
});
