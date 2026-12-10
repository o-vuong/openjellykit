import { defineTool } from '@/lib/tool';

export default defineTool({
  slug: 'offer-letter-generator',
  category: 'business',
  title: 'Job Offer Letter Generator',
  description:
    'Write a job offer letter with the role, start date, pay, benefits and conditions, then download it as Word, PDF or text to sign.',
  intro:
    'Enter the employer and the candidate, the job title, start date, who they report to and where they work. Add the pay and how often it is paid, then any bonus, leave, benefits and probationary period. Choose which conditions the offer depends on and, if you want one, a date by which it must be accepted.\n\nThe letter ends with a signature block for the employer and an acceptance block for the candidate. Anything you leave empty becomes a blank line to complete by hand.',
  keywords: [
    'employment offer letter',
    'offer of employment template',
    'job offer template',
    'hiring letter',
    'offer letter format',
    'conditional job offer',
    'at will offer letter',
    'new hire letter',
    'docx',
  ],
  related: [
    'business/employment-agreement-generator',
    'business/termination-letter-generator',
    'business/nda-generator',
    'business/salary-converter',
    'business/contractor-agreement-generator',
  ],
  howItWorks: [
    'The letter is laid out as a business letter: employer and date at the top, the candidate’s name and address, the offer, and one short paragraph for each term.',
    'Bonus, leave, benefits, probation and the at-will statement appear only when you fill them in or switch them on.',
    'The conditions are listed line by line, and always include signing the employer’s standard employment and confidentiality terms.',
    'The Word and PDF files are built in this tab. The PDF uses the standard Times font, which covers Western European letters only; for other scripts, use the Word download.',
  ],
  faq: [
    {
      q: 'Is an offer letter a contract?',
      a: 'It can be. In many countries a signed offer letter forms part of the employment contract, and some require particular written terms from day one. In most US states employers keep offers at will and say so in the letter. Check which applies where the job is based.',
    },
    {
      q: 'What does “at will” mean, and should I switch it on?',
      a: 'At-will employment means either side can end the job at any time without giving a reason. It is the default in most of the United States and does not exist in most other countries, where notice periods and fair-dismissal rules apply instead. Leave it off outside the US.',
    },
    {
      q: 'Should the letter state pay per year or per hour?',
      a: 'Write it the way the job is paid, with the period: “USD 85,000 per year” or “USD 28 per hour”.',
    },
    {
      q: 'Are the candidate’s details stored or sent anywhere?',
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
