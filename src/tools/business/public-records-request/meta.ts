import { defineTool } from '@/lib/tool';

export default defineTool({
  slug: 'public-records-request',
  category: 'business',
  title: 'Public Records Request Letter Generator',
  description:
    'Write a freedom of information or public records request that names the records, format and fee limit, then download it as Word, PDF or text.',
  intro:
    'Name the agency and the law you are relying on, then list the records you want, one kind per line, and the period they cover. Choose electronic copies, paper copies or an inspection in person, set a limit on fees, and ask for a fee waiver if the request is in the public interest.\n\nThe letter asks the agency to release whatever it can, to name the legal ground for anything it withholds, and to tell you how to appeal. Download a Word document to edit, a PDF to send, or plain text to paste into an email or a request portal.',
  keywords: [
    'foia request template',
    'freedom of information request',
    'public records act request',
    'open records request',
    'foi request letter',
    'government records request',
    'sunshine law request',
    'records request letter',
    'docx',
  ],
  related: [
    'business/demand-letter-generator',
    'business/nda-generator',
    'business/privacy-policy-generator',
    'pdf/redact-pdf',
  ],
  howItWorks: [
    'The letter is laid out as a business letter: your details and the date, the agency and its records officer, a heading, then the request.',
    'You type the name of the records law that covers the agency. The template does not pick one for you, because the right law depends on the country, the state and the kind of agency.',
    'Each line of the records box becomes one line of the request. An empty box leaves three blank lines to complete by hand.',
    'The fee paragraph sets your limit or asks for an estimate, and the waiver paragraph appears only when you switch it on.',
  ],
  faq: [
    {
      q: 'Which law should I name?',
      a: 'The one that covers the agency. National agencies usually fall under a national freedom of information law, and state, provincial and local agencies under their own public records or open records law. The agency’s website normally names the law and says where to send requests.',
    },
    {
      q: 'How do I describe the records?',
      a: 'Ask for documents, not answers: “all contracts between the department and Acme Towing from 2025 to 2026” works better than “why was Acme hired?”. Give names, dates, subjects and record types. A narrow, clear request is answered faster and is harder to refuse as too broad.',
    },
    {
      q: 'Do I have to say why I want the records?',
      a: 'In most places, no: the right belongs to anyone and a reason is not required. A reason helps only when you ask for a fee waiver or faster handling, which usually depend on a public interest purpose.',
    },
    {
      q: 'Is my request stored or sent anywhere?',
      a: 'No. The letter and its files are made in this tab, and nothing is kept in the page address or anywhere else. Nothing is sent to the agency either: you send the letter yourself.',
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
