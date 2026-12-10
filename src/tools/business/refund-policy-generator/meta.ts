import { defineTool } from '@/lib/tool';

export default defineTool({
  slug: 'refund-policy-generator',
  category: 'business',
  title: 'Refund & Return Policy Generator',
  description:
    'Set your refund window, return conditions and who pays shipping, and get a clear refund policy as Markdown, text or an HTML page.',
  intro:
    'Say what you sell (physical goods, digital products, services or subscriptions), how many days customers have to ask for a refund, how refunds are paid and how long they take. For goods, add the condition items must be in, who pays return shipping, any restocking fee and whether you offer exchanges.\n\nThe policy covers what qualifies, how to ask, how the money comes back and what happens with faulty items, and it keeps the customer’s legal rights intact. Copy it as Markdown or plain text, or download an HTML page.',
  keywords: [
    'return policy generator',
    'refund policy template',
    'returns and refunds',
    'money back guarantee',
    'exchange policy',
    'ecommerce return policy',
    'shop policy',
    'no refund policy',
    'all sales final',
  ],
  related: [
    'business/terms-of-service-generator',
    'business/privacy-policy-generator',
    'business/cookie-policy-generator',
    'business/credit-note-generator',
    'business/receipt-generator',
  ],
  howItWorks: [
    'What you sell decides the wording: returns and shipping for goods, unused downloads for digital products, work already done for services, and cancelling renewals for subscriptions.',
    'A refund window of 0 days writes an “all sales final” policy that still honours refunds the law requires, and shows a warning about those rights.',
    'Return shipping, restocking fees and exchanges appear only for physical goods. Items you list as non-returnable become a bulleted list.',
    'The policy is written in this tab from your answers, with every value escaped in the HTML page.',
  ],
  faq: [
    {
      q: 'Am I required to offer refunds?',
      a: 'It depends on where you and your customers are. Many countries require a remedy when goods are faulty, and the EU and UK give consumers a period to cancel most online orders. Beyond what the law requires, how generous you are is your choice, and a clear policy is what customers look for before they buy.',
    },
    {
      q: 'Can I say that all sales are final?',
      a: 'You can refuse change-of-mind returns in many places, but you cannot remove rights the law gives, such as a refund for a faulty item. Set the refund window to 0 and the policy says sales are final except where the law says otherwise.',
    },
    {
      q: 'Should the customer or the business pay for return shipping?',
      a: 'Charging the customer is common for change-of-mind returns and is the default here. For faulty or wrong items the policy always has the business pay, which is also what consumer law usually requires.',
    },
    {
      q: 'Is anything I enter stored or sent anywhere?',
      a: 'No. The policy is written in this tab, and nothing is kept in the page address or anywhere else, so your answers are gone when you close the tab.',
    },
  ],
  produces: { kinds: ['text/markdown', 'text/plain', 'text/html'] },
});
