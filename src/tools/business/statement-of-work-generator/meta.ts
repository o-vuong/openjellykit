import { defineTool } from '@/lib/tool';

export default defineTool({
  slug: 'statement-of-work-generator',
  category: 'business',
  title: 'Statement of Work (SOW) Generator',
  description:
    'Write a statement of work with scope, deliverables, milestones, fees and acceptance terms, then download it as Word, PDF or text.',
  intro:
    'List what will be done, what will be handed over and when, one line each. Set a fixed price or a time-and-materials rate, how long the client has to review each deliverable, and anything that is out of scope or assumed. The document updates as you type.\n\nA statement of work usually sits under a master services or contractor agreement that carries the legal terms. If you have none, choose “Stands alone” and short general terms and a governing law are added. Download a Word document to edit, a PDF to sign, or plain text.',
  keywords: [
    'sow template',
    'statement of work template',
    'scope of work',
    'project scope document',
    'work order',
    'deliverables and milestones',
    'project agreement',
    'sow generator',
    'docx',
  ],
  related: [
    'business/contractor-agreement-generator',
    'business/consulting-agreement-generator',
    'business/quote-generator',
    'business/gantt-chart-maker',
    'business/invoice-generator',
  ],
  howItWorks: [
    'Each line you type in Scope, Deliverables and Milestones becomes a lettered item. An empty list becomes three blank lines to complete by hand.',
    'Out of scope and Assumptions appear only when they have at least one line, and the clauses are renumbered so there are no gaps.',
    'Under a master agreement, the first clause says the agreement’s terms apply and prevail. Standing alone, the document adds confidentiality, ownership, termination and governing law in one general clause.',
    'The Word and PDF files are built in this tab. The PDF uses the standard Times font, which covers Western European letters only; for other scripts, use the Word download.',
  ],
  faq: [
    {
      q: 'What is the difference between a statement of work and a contract?',
      a: 'A contract sets the legal relationship: liability, confidentiality, ownership, how it ends. A statement of work describes one project under it: what is done, by when, for how much. Many clients sign one master agreement and then a new statement of work for each project.',
    },
    {
      q: 'Why list what is out of scope?',
      a: 'Most disputes over project work are about whether something was included. Naming the nearby things that are not included, and saying they need a written change, settles the question before it is asked.',
    },
    {
      q: 'What happens if the client never responds to a deliverable?',
      a: 'The acceptance clause treats a deliverable as accepted when the review period passes without a written objection, or when the client starts using it. You choose the length of the review period.',
    },
    {
      q: 'Is anything I type stored or sent anywhere?',
      a: 'No. The document and its files are made in this tab, and nothing is kept in the page address or anywhere else, so the details are gone when you close the tab.',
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
