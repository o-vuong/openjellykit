import { defineTool } from '@/lib/tool';

export default defineTool({
  slug: 'contractor-agreement-generator',
  category: 'business',
  title: 'Independent Contractor Agreement Generator',
  description:
    'Fill in an independent contractor agreement with the services, fee, ownership of the work and notice period, then download it as Word, PDF or text.',
  intro:
    'Name the client and the contractor, list the services, and say what is paid and when. Then choose who owns the finished work, whether expenses are repaid, whether confidentiality and no-poaching clauses are included, and how much notice ends the arrangement. The agreement updates as you type.\n\nAnything you leave empty becomes a blank line to complete by hand. Download the result as a Word document to edit further, a PDF ready to sign, or plain text. It is a general template written in plain English, not legal advice.',
  keywords: [
    'independent contractor agreement',
    'freelance contract',
    'freelancer agreement',
    'contractor contract template',
    'services agreement',
    '1099 contractor agreement',
    'work for hire',
    'self employed contract',
    'docx',
  ],
  related: [
    'business/consulting-agreement-generator',
    'business/nda-generator',
    'business/invoice-generator',
    'business/freelance-rate-calculator',
    'business/quote-generator',
  ],
  howItWorks: [
    'The agreement is assembled from a fixed set of clauses: services, term, fees and payment, expenses, independent contractor status, work product, confidentiality, warranties, liability, termination, governing law and general terms.',
    'With ownership set to Client, the work passes to the client once it is paid for and the contractor keeps its own tools and know-how. Set to Contractor, the contractor keeps the work and the client receives a permanent licence to use it.',
    'Optional clauses are numbered in sequence when switched on, so the numbering never has gaps.',
    'The Word and PDF files are built in this tab. The PDF uses the standard Times font, which covers Western European letters only; for other scripts, use the Word download.',
  ],
  faq: [
    {
      q: 'Does signing this make someone a contractor rather than an employee?',
      a: 'No. Tax and employment authorities look at how the work is really done: who controls it, who supplies the tools, and whether the person runs their own business. The agreement records your intention, but it cannot override those tests. Check the rules where the work is done.',
    },
    {
      q: 'Who should own the finished work?',
      a: 'Clients usually expect to own what they pay for, and that is the default here. Contractors who reuse their work across clients, such as photographers or template designers, often keep ownership and grant a licence instead.',
    },
    {
      q: 'Can I change the wording?',
      a: 'Download the Word document and edit it in any word processor. The clauses here are fixed so that the template stays consistent.',
    },
    {
      q: 'Are the names and fees stored or sent anywhere?',
      a: 'No. The agreement is put together and its files are made in this tab, and nothing is kept in the page address or anywhere else, so the details are gone when you close the tab.',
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
