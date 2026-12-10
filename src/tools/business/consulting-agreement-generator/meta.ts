import { defineTool } from '@/lib/tool';

export default defineTool({
  slug: 'consulting-agreement-generator',
  category: 'business',
  title: 'Consulting Agreement Generator',
  description:
    'Fill in a consulting agreement with the consultant’s services, fee, expenses and notice period, then download it as Word, PDF or text.',
  intro:
    'Name the client and the consultant, describe the advice or project, and set the fee and when invoices fall due. The agreement calls the adviser the Consultant throughout, keeps them independent of the client’s business, and says who owns the reports and materials they produce.\n\nLeave any answer empty to get a blank line to complete by hand. Download a Word document to edit, a PDF to sign, or plain text. It is a general template in plain English, not legal advice.',
  keywords: [
    'consulting agreement',
    'consultant contract',
    'consultancy agreement',
    'consulting contract template',
    'advisor agreement',
    'professional services agreement',
    'retainer agreement',
    'docx',
  ],
  faq: [
    {
      q: 'How is this different from the contractor agreement?',
      a: 'Only in name. This page opens the same template with the adviser called the Consultant and the title set to Consulting Agreement. Switch the first control to use Contractor instead.',
    },
    {
      q: 'How do I write a retainer or a day rate?',
      a: 'Type it in the Fee box as you would say it, for example “USD 4,000 per month for up to 20 hours” or “EUR 900 per day”. The text completes the sentence that starts “The Client shall pay the Consultant”.',
    },
    {
      q: 'Does the consultant keep their own methods and templates?',
      a: 'Yes. Under either ownership choice the consultant keeps the tools, methods and know-how they brought to the work, and the client gets the right to use whatever of them ends up in the deliverables.',
    },
  ],
  produces: {
    kinds: [
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/pdf',
      'text/plain',
    ],
  },
  preset: { of: 'business/contractor-agreement-generator', values: { role: 'consultant' } },
});
