import { defineTool } from '@/lib/tool';

export default defineTool({
  slug: 'lease-agreement-generator',
  category: 'business',
  title: 'Residential Lease Agreement Generator',
  description:
    'Fill in a residential lease with the property, term, rent, deposit, utilities and house rules, then download it as Word, PDF or text.',
  intro:
    'Name the landlord and every tenant, give the address of the property, and choose a fixed term or a month-to-month tenancy. Set the rent and the day it falls due, and add a late fee and a security deposit if you use them. Say who pays the utilities and what the rules are for pets and smoking.\n\nThe lease is written in plain English and defers to local tenancy law wherever that law is stricter. Empty answers become blanks to complete by hand. Download a Word document to edit, a PDF to sign, or plain text.',
  keywords: [
    'rental agreement template',
    'lease template',
    'tenancy agreement',
    'rental contract',
    'apartment lease',
    'house rental agreement',
    'month to month lease',
    'landlord tenant agreement',
    'docx',
  ],
  related: [
    'business/bill-of-sale-generator',
    'business/promissory-note-generator',
    'business/receipt-generator',
    'business/nda-generator',
  ],
  howItWorks: [
    'The lease is assembled from a fixed set of clauses: property, term, rent, late payment, deposit, utilities, use, repairs, alterations, pets, smoking, access, subletting, insurance, breach, governing law and general terms.',
    'Late payment and security deposit clauses appear only when you enter an amount, and the clauses are renumbered so there are no gaps.',
    'A fixed term names both dates and rolls into a monthly tenancy if the tenant stays on. Month to month names the notice either side must give.',
    'The Word and PDF files are built in this tab. The PDF uses the standard Times font, which covers Western European letters only; for other scripts, use the Word download.',
  ],
  faq: [
    {
      q: 'Is this lease valid where I live?',
      a: 'A signed lease is a contract almost everywhere, but residential tenancy law is local and often overrides what a lease says. Many places also require specific disclosures, forms or registration. Treat this as a starting draft and check the rules for the place where the property is.',
    },
    {
      q: 'How much can I charge as a security deposit or a late fee?',
      a: 'Many places cap both, and set rules for where a deposit is held and when it must be returned. The template says the deposit is held and returned as the law requires and limits the late fee to what the law allows, but you should enter amounts that are within your local limits.',
    },
    {
      q: 'Should I choose a fixed term or month to month?',
      a: 'A fixed term gives both sides certainty: the rent and the tenancy are set until the end date. Month to month is flexible, and either side can end it with notice, subject to local limits on when a landlord may do so.',
    },
    {
      q: 'Are the names and address stored or sent anywhere?',
      a: 'No. The lease and its files are made in this tab, and nothing is kept in the page address or anywhere else, so the details are gone when you close the tab.',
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
