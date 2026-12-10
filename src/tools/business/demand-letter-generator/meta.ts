import { defineTool } from '@/lib/tool';

export default defineTool({
  slug: 'demand-letter-generator',
  category: 'business',
  title: 'Demand Letter for Payment Generator',
  description:
    'Write a firm, factual demand letter for an unpaid invoice or debt with the amount, deadline and next step, as Word, PDF or text.',
  intro:
    'Say who owes you, how much, and what it is for. Add when it was due, the reminders you have already sent, how many days they have to pay and how to pay you. Then choose what you will do if the deadline passes: start a court claim, pass the debt to a collection agency, or take legal advice.\n\nThe letter states the facts without threats or insults, which is what makes it useful later if the matter reaches a court. Download a Word document to edit, a PDF to send, or plain text for an email.',
  keywords: [
    'payment demand letter',
    'final notice letter',
    'overdue invoice letter',
    'letter before action',
    'debt collection letter template',
    'unpaid invoice letter',
    'late payment letter',
    'small claims demand letter',
    'docx',
  ],
  related: [
    'business/invoice-generator',
    'business/promissory-note-generator',
    'business/credit-note-generator',
    'business/simple-interest-calculator',
    'business/contractor-agreement-generator',
  ],
  howItWorks: [
    'The letter is laid out as a business letter: your details and the date, their name and address, a heading, then the debt, the demand and the consequence.',
    'Earlier reminders and payment details are each listed line by line. With no payment details, the letter asks them to contact you.',
    'The interest paragraph claims only what your agreement or the law allows, and appears only when you switch it on.',
    'The Word and PDF files are built in this tab. The PDF uses the standard Times font, which covers Western European letters only; for other scripts, use the Word download.',
  ],
  faq: [
    {
      q: 'Do I need to send a demand letter before going to court?',
      a: 'Often, yes. Many courts expect you to have asked for payment in writing and given a reasonable time to respond, and some have a set procedure to follow first. Even where it is not required, the letter shows the court that you tried to settle the matter.',
    },
    {
      q: 'How long should I give them to pay?',
      a: 'Long enough to be reasonable for the amount and for any court procedure that applies, which sometimes sets its own minimum. Pick a period you will actually act on, because a deadline that passes with no follow-up weakens the next letter.',
    },
    {
      q: 'How should I send it?',
      a: 'Use a method that proves delivery: recorded or certified post, or email with a read receipt, or both. Keep a copy of the letter and the proof, along with the invoice and earlier reminders.',
    },
    {
      q: 'Are the names and amounts stored or sent anywhere?',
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
