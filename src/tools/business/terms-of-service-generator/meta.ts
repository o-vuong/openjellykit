import { defineTool } from '@/lib/tool';

export default defineTool({
  slug: 'terms-of-service-generator',
  category: 'business',
  title: 'Terms of Service Generator',
  description:
    'Answer a few questions about your website, app or shop and get terms of service in plain English as Markdown, text or an HTML page.',
  intro:
    'Enter your business name and website, say whether people create accounts, post content or pay you, and choose the governing law. The terms are written section by section as you answer: acceptable use, your content and theirs, payments and renewals, liability, ending an account and how the terms change.\n\nCopy the result as Markdown or plain text, or download a clean HTML page to put on your site. It is a starting template, not legal advice.',
  keywords: [
    'terms and conditions generator',
    'terms of use',
    'website terms template',
    'tos generator',
    'terms and conditions template',
    'user agreement',
    'saas terms',
    'online shop terms',
  ],
  related: [
    'business/privacy-policy-generator',
    'business/cookie-policy-generator',
    'business/refund-policy-generator',
    'business/nda-generator',
  ],
  howItWorks: [
    'Each answer switches sections on or off. Accounts, posted content, orders and payments each add their own section; the rest appear on every set of terms.',
    'An online shop always gets the payment section, and the renewal paragraph appears only when payments are on and set to renew.',
    'The terms keep the consumer rights that the law does not allow a business to remove, and say so in the warranty, liability and governing law sections.',
    'Markdown, plain text and the HTML page are written in this tab from the same sections, with every value you typed escaped.',
  ],
  faq: [
    {
      q: 'Do I need terms of service?',
      a: 'No law requires most sites to have them, but they are how you set the rules: what people may do, what you promise and do not promise, and what happens when someone breaks the rules. Shops and paid services usually have information duties that terms help to meet.',
    },
    {
      q: 'Are these terms enforceable?',
      a: 'Terms bind people who have clearly agreed to them, for example by ticking a box at sign-up. Courts are more reluctant to enforce terms that are only linked in a footer, and consumer law can strike out clauses it considers unfair. Have a lawyer review them for your market.',
    },
    {
      q: 'What is the difference between terms of service and a privacy policy?',
      a: 'Terms of service are the rules for using what you offer. A privacy policy explains what personal data you collect and what you do with it. Most sites need both, and the privacy policy is the one the law most often requires.',
    },
    {
      q: 'Is anything I enter stored or sent anywhere?',
      a: 'No. The terms are written in this tab, and nothing is kept in the page address or anywhere else, so your answers are gone when you close the tab.',
    },
  ],
  produces: { kinds: ['text/markdown', 'text/plain', 'text/html'] },
});
