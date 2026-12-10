import { defineTool } from '@/lib/tool';

export default defineTool({
  slug: 'bill-of-sale-generator',
  category: 'business',
  title: 'Bill of Sale Generator (Goods & Vehicles)',
  description:
    'Record a private sale of goods or a vehicle with the buyer, seller, price and condition, then download the bill of sale as Word, PDF or text.',
  intro:
    'Name the seller and the buyer, describe what is being sold, and enter the price and how it is paid. For a vehicle, add the year, make and model, the VIN or registration, and the odometer reading. Choose whether the sale is as is or comes with a warranty you write.\n\nThe bill of sale confirms that the seller owns the property, that it is free of loans and claims, and that ownership passes on payment. Download a Word document to edit, a PDF to sign, or plain text.',
  keywords: [
    'bill of sale template',
    'car bill of sale',
    'vehicle bill of sale',
    'proof of sale',
    'sales receipt for private sale',
    'as is bill of sale',
    'used car sale agreement',
    'sold as seen receipt',
    'docx',
  ],
  related: [
    'business/receipt-generator',
    'business/promissory-note-generator',
    'business/lease-agreement-generator',
    'business/invoice-generator',
  ],
  howItWorks: [
    'Each line of the description becomes a lettered item. For a vehicle, the description lists extras sold with it, such as a roof rack or spare wheels.',
    'A vehicle sale adds an odometer statement and a clause on handing over the keys, the title or registration document and the official transfer forms.',
    'As is means the buyer takes the property in its present condition. With a warranty, your wording completes the sentence “The Seller warrants that…”.',
    'The Word and PDF files are built in this tab. The PDF uses the standard Times font, which covers Western European letters only; for other scripts, use the Word download.',
  ],
  faq: [
    {
      q: 'Does a bill of sale transfer ownership of a car?',
      a: 'It is evidence of the sale, but most places also require the title or registration to be signed over and the change recorded with the vehicle authority. Some provide their own bill of sale form or require a notary. Use this alongside the official documents, not instead of them.',
    },
    {
      q: 'What does “sold as is” mean?',
      a: 'The buyer accepts the property in the condition it is in, and the seller makes no promise about how well it works. It does not excuse a seller who lies about the property or hides a known defect, and consumer law may limit it when the seller is a business.',
    },
    {
      q: 'Do both people need to sign?',
      a: 'The seller’s signature is the essential one, since the seller is the one transferring ownership. Having the buyer sign too confirms the price, the condition and the date, which protects both sides. Each should keep a copy.',
    },
    {
      q: 'Are the names and details stored or sent anywhere?',
      a: 'No. The bill of sale and its files are made in this tab, and nothing is kept in the page address or anywhere else, so the details are gone when you close the tab.',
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
