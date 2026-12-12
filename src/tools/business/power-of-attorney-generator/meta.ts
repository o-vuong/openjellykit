import { defineTool } from '@/lib/tool';

export default defineTool({
  slug: 'power-of-attorney-generator',
  category: 'business',
  title: 'Power of Attorney Generator (Durable, General & Limited)',
  description:
    'Write a US power of attorney for money and property with your state’s signing rules, witnesses and notary block, then download it as Word, PDF or text.',
  intro:
    'Name yourself as the principal, the agent who will act for you, and a successor in case the agent cannot. Choose a general power that covers the subjects you switch on, or a limited one for a single task with an end date. Decide whether it stays in force if you become incapacitated, whether it starts now or only on incapacity, and whether the agent may make gifts, change beneficiaries or be paid.\n\nPick your state and the document follows its rules: the witness lines it requires, the notary certificate, and for Pennsylvania, New York, California and Michigan the notice and agent acknowledgment that their statutes prescribe. Cautions beside the preview name what the template cannot do for your state. Download a Word document to edit, a PDF to sign, or plain text. It is a template, not legal advice.',
  keywords: [
    'power of attorney form',
    'durable power of attorney',
    'general power of attorney',
    'financial power of attorney',
    'poa template',
    'springing power of attorney',
    'attorney-in-fact',
    'power of attorney by state',
    'docx',
  ],
  related: [
    'business/healthcare-power-of-attorney-generator',
    'business/limited-power-of-attorney-generator',
    'business/bill-of-sale-generator',
    'business/promissory-note-generator',
  ],
  howItWorks: [
    'A general power lists each subject the agent may handle, from real estate and banking to taxes and digital assets. Switch off “all subjects” to choose them one by one.',
    'Gifts, beneficiary changes, trust changes and delegation are granted only if you switch them on. Each appears with a line for your initials, because the law requires those powers to be given expressly.',
    'Choosing a state sets the witness lines to at least what that state requires and shows who may not witness. Florida gives no effect to a power that waits for incapacity, so there the document takes effect on signing.',
    'Statutory wording for Pennsylvania, New York, California and Michigan is printed word for word from the statute. Other state rules appear as cautions with their citations.',
    'The Word and PDF files are built in this tab. The PDF uses the standard Times font, which covers Western European letters only; for other scripts, use the Word download.',
  ],
  faq: [
    {
      q: 'What makes a power of attorney durable?',
      a: 'A durable power of attorney stays in force if you later become unable to manage your affairs, which is when most people need it. The document says so in the words state statutes look for. Switch durability off only for a short task you want to end if you lose capacity.',
    },
    {
      q: 'Does it need a notary and witnesses?',
      a: 'It depends on the state. Texas and North Carolina require a notary, Florida and Pennsylvania require a notary and two witnesses, and California accepts either. Banks and land records expect a notary everywhere, so the template adds a notary certificate and two witness lines unless you remove them.',
    },
    {
      q: 'Will a bank or title company accept it?',
      a: 'Often, but they decide. Some states make them accept a notarized power of attorney or explain a refusal, and many still ask the agent for a sworn certification. Show it to the bank or title company before you sign. Social Security, the VA and the IRS use their own appointments and forms.',
    },
    {
      q: 'Can the agent make medical decisions?',
      a: 'No. This document covers money and property only and says so. Use the health care power of attorney generator for medical decisions; New York and several other states require that to be a separate document.',
    },
    {
      q: 'Are the names and details stored or sent anywhere?',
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
