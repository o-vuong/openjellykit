import { defineTool } from '@/lib/tool';

export default defineTool({
  slug: 'employment-agreement-generator',
  category: 'business',
  title: 'Employment Agreement Generator',
  description:
    'Fill in an employment agreement with the job, pay, hours, leave, probation and notice terms, then download it as Word, PDF or text.',
  intro:
    'Name the employer and the employee, the job title and duties, where and how many hours they work, and what they are paid. Set paid leave, a probationary period, and how the job can end: with a notice period, or at will where that applies. Optional clauses cover ownership of work created in the job and recruiting former colleagues.\n\nThe agreement updates as you type, and empty answers become blanks to complete by hand. Download a Word document to edit, a PDF to sign, or plain text.',
  keywords: [
    'employment contract template',
    'employment contract generator',
    'contract of employment',
    'job contract',
    'employee agreement',
    'work contract',
    'fixed term contract',
    'at will employment agreement',
    'docx',
  ],
  related: [
    'business/offer-letter-generator',
    'business/termination-letter-generator',
    'business/contractor-agreement-generator',
    'business/nda-generator',
    'business/salary-converter',
  ],
  howItWorks: [
    'The agreement is assembled from a fixed set of clauses: position, term, probation, place and hours, pay, leave and benefits, confidentiality, intellectual property, other work, ending the employment, return of property, governing law and general terms.',
    'An end date turns it into a fixed-term agreement. Without one the employment runs until one side ends it.',
    'With notice, either side gives the number of weeks you set, or longer if the law requires it, and one week during probation. At will, either side may end it at any time, as is usual in most of the United States.',
    'There is no non-compete clause. Many places restrict or ban them for employees, so one should be drafted for the place where it must hold.',
  ],
  faq: [
    {
      q: 'Is a written employment agreement required?',
      a: 'Many countries require employers to give employees the main terms in writing, some from the first day. In the United States most jobs need no written contract, though employers often use one for senior roles. Check the rule where the job is based.',
    },
    {
      q: 'Why is there no non-compete clause?',
      a: 'Whether an employee can be stopped from joining a competitor depends heavily on the place: some ban such clauses outright and others enforce only narrow ones. A generic clause would be misleading, so the template leaves it out. It does cover confidentiality and, if you choose, recruiting former colleagues.',
    },
    {
      q: 'What is the difference between this and an offer letter?',
      a: 'An offer letter invites someone to take the job and summarises the main terms. The employment agreement is the full contract both sides sign. Some employers use only one of the two.',
    },
    {
      q: 'Are the employee’s details stored or sent anywhere?',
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
