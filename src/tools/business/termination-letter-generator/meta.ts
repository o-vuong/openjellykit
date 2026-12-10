import { defineTool } from '@/lib/tool';

export default defineTool({
  slug: 'termination-letter-generator',
  category: 'business',
  title: 'Employee Termination Letter Generator',
  description:
    'Write a clear termination of employment letter with the last day, reason, notice, final pay and property to return, as Word, PDF or text.',
  intro:
    'Enter the employer and the employee, the last day of employment and, if you state one, the reason. Choose whether notice is worked, paid instead, or not given. Then add the final pay date, unused leave, any severance, when benefits end, what company property must come back and who to contact with questions.\n\nThe letter is short and factual. It can end with a line for the employee to confirm receipt, which says plainly that signing is not agreeing.',
  keywords: [
    'termination of employment letter',
    'dismissal letter',
    'letter of termination template',
    'layoff letter',
    'redundancy letter',
    'employee separation letter',
    'notice of termination',
    'firing letter',
    'docx',
  ],
  related: [
    'business/employment-agreement-generator',
    'business/offer-letter-generator',
    'business/nda-generator',
    'business/salary-converter',
  ],
  howItWorks: [
    'The letter is laid out as a business letter: employer and date, the employee’s name and address, a heading, then one short paragraph for each point.',
    'A reason paragraph appears only when you choose a reason, and the Details box is used only alongside one.',
    'Severance, benefits, property, the confidentiality reminder, the contact line and the receipt block each appear only when filled in or switched on.',
    'The Word and PDF files are built in this tab. The PDF uses the standard Times font, which covers Western European letters only; for other scripts, use the Word download.',
  ],
  faq: [
    {
      q: 'Do I have to give a reason?',
      a: 'It depends on the place. In most US states an at-will employee can be dismissed without a stated reason, though never for an unlawful one. In the UK, the EU, Canada, Australia and many other places, a fair reason and a fair process are usually required. Check before sending a letter with no reason.',
    },
    {
      q: 'What should the letter not say?',
      a: 'Keep to facts that have already been discussed with the employee and are documented. Avoid opinions about character, new accusations, and anything that touches on age, health, pregnancy, religion or other protected characteristics.',
    },
    {
      q: 'Why does the receipt line say signing is not agreeing?',
      a: 'Its only purpose is to record that the letter was delivered. An employee is more willing to sign a receipt that is clearly not an admission, and a signature given on any other understanding would be worth little.',
    },
    {
      q: 'Are the employee’s details stored or sent anywhere?',
      a: 'No. The letter and its files are made in this tab, and nothing is kept in the page address or anywhere else, so the details are gone when you close the tab.',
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
