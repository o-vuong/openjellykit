import { defineTool } from '@/lib/tool';

export default defineTool({
  slug: 'contract-amendment-generator',
  category: 'business',
  title: 'Contract Amendment Generator',
  description:
    'Change a signed contract properly: list the changes, keep everything else in force, and download the amendment as Word, PDF or text.',
  intro:
    'Name the parties and the agreement you are changing, give its date, and write each change on its own line: a clause replaced, a date moved, a clause added or deleted. The amendment says when the changes take effect, that the rest of the agreement stays as it was, and that the amendment wins where the two conflict.\n\nBoth parties sign it, and it is then read together with the original. Download a Word document to edit, a PDF to sign, or plain text.',
  keywords: [
    'contract addendum',
    'amendment to contract template',
    'agreement amendment',
    'addendum template',
    'contract modification',
    'contract change',
    'contract extension',
    'variation agreement',
    'docx',
  ],
  related: [
    'business/nda-generator',
    'business/contractor-agreement-generator',
    'business/statement-of-work-generator',
    'business/employment-agreement-generator',
    'business/lease-agreement-generator',
  ],
  howItWorks: [
    'Each line you type becomes a lettered change under the Amendments clause. An empty list becomes three blank lines to complete by hand.',
    'Words defined in the original keep their meaning, everything not changed stays in force, and the amendment prevails over the original for the matters it covers.',
    'The amendment follows the original’s governing law and way of resolving disputes, so it does not ask for them again.',
    'The Word and PDF files are built in this tab. The PDF uses the standard Times font, which covers Western European letters only; for other scripts, use the Word download.',
  ],
  faq: [
    {
      q: 'What is the difference between an amendment and an addendum?',
      a: 'In everyday use the words overlap. Strictly, an amendment changes terms that are already in the contract, and an addendum adds something new to it. This template handles both: write each change or addition on its own line.',
    },
    {
      q: 'How should I word a change?',
      a: 'Name the clause and quote the new text exactly, for example: Clause 3 (Fees) is replaced with: “The Client shall pay USD 95 per hour.” For a deletion write “Clause 9 is deleted.” Avoid describing the change loosely, because the quoted words are what will bind you.',
    },
    {
      q: 'Does everyone who signed the original need to sign the amendment?',
      a: 'Usually yes. Most contracts say they can be changed only in writing signed by all parties, so check the clause in yours on amendments or variation and follow whatever it requires.',
    },
    {
      q: 'Is anything I type stored or sent anywhere?',
      a: 'No. The amendment and its files are made in this tab, and nothing is kept in the page address or anywhere else, so the details are gone when you close the tab.',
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
