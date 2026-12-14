import { defineStrings, plural } from '@/lib/strings';

const days = (count: number) => plural(count, { one: `${count} day`, other: `${count} days` });

export const s = defineStrings('business/refund-policy-generator', {
  // Controls
  orgName: 'Business or site name',
  website: 'Website',
  contactEmail: 'Contact email',
  effectiveDate: 'Effective date',
  effectiveDateHelp: 'Leave empty to use today’s date.',
  sampleOrg: 'Harbourline Studio',
  sampleWebsite: 'harbourline.example',
  sampleEmail: 'support@harbourline.example',
  sells: 'You sell',
  sellsGoods: 'Physical goods',
  sellsDigital: 'Digital products',
  sellsServices: 'Services',
  sellsSubscriptions: 'Subscriptions',
  returnDays: 'Refund window',
  days: 'days',
  returnDaysHelp: 'Days after delivery or purchase. 0 means all sales are final.',
  condition: 'Returned goods must be',
  conditionUnused: 'Unused, in original packaging',
  conditionAny: 'In any condition',
  goodsOnly: 'Only used for physical goods.',
  refundTo: 'Refunds are paid',
  refundOriginal: 'To the original payment method',
  refundCredit: 'As store credit',
  refundEither: 'Either, as the customer chooses',
  processingDays: 'Refunds are processed within',
  returnShipping: 'Return shipping is paid by',
  shippingCustomer: 'The customer',
  shippingBusiness: 'The business',
  restocking: 'Restocking fee',
  percent: '%',
  exchanges: 'Offer exchanges',
  nonReturnable: 'Items that cannot be returned',
  nonReturnablePlaceholder:
    'Gift cards\nPersonalised or made-to-order items\nSale items marked final',
  nonReturnableHelp: 'Optional. One per line.',
  disclaimer:
    'This is a general template, not legal advice. Many countries give consumers return and refund rights that a policy cannot reduce, such as cooling-off periods for online orders and remedies for faulty goods. Check the rules where you sell before you publish it.',
  needName: 'Enter your business or site name to fill in the policy.',
  finalSalesWarning:
    'An “all sales final” policy does not remove refund rights that the law gives your customers, for example for faulty goods or online orders in the EU and UK.',

  // The document
  docTitle: 'Refund Policy',
  yourBusiness: 'our business',
  siteFallback: 'our website',
  hOverview: 'Overview',
  overview: (org: string, site: string) =>
    `This policy explains when ${org} gives refunds for purchases made on ${site}, and how to ask for one.`,
  windowGoods: (count: number) =>
    `You may return an item within ${days(count)} of the day you received it.`,
  windowDigital: (count: number) =>
    `You may ask for a refund of a digital product within ${days(count)} of buying it.`,
  windowServices: (count: number) =>
    `You may cancel a service and ask for a refund within ${days(count)} of ordering it.`,
  windowSubscriptions: (count: number) =>
    `You may ask for a full refund of a subscription payment within ${days(count)} of the day it was charged.`,
  finalSales:
    'All sales are final. We do not give refunds or accept returns, except where an item is faulty or not as described, or where the law gives you a right to one.',
  hEligibility: 'What qualifies',
  eligibleUnused:
    'To qualify, the item must be unused, in the condition in which you received it and in its original packaging, and you must have the receipt or other proof of purchase.',
  eligibleAny:
    'We accept returns in any condition within the refund window. You must have the receipt or other proof of purchase.',
  eligibleDigital:
    'Because a digital product cannot be handed back, we give refunds where the product has not been downloaded or used, or where it does not work as described and we cannot fix it.',
  eligibleServices:
    'If the service has already started when you cancel, we refund the price less a fair amount for the work already done. Once a service has been fully performed it cannot be refunded, unless it was not carried out with reasonable care.',
  eligibleSubscriptions:
    'You can cancel a subscription at any time. Cancelling stops future payments and takes effect at the end of the period you have paid for. Outside the refund window we do not refund the current period.',
  hNonReturnable: 'Items that cannot be returned',
  nonReturnableLead: 'We cannot accept returns of:',
  hHow: 'How to ask for a refund',
  howEmail: (email: string) =>
    `Write to us at ${email} with your order number and the reason. We will reply with what to do next.`,
  howPlain:
    'Contact us using the details on our website with your order number and the reason. We will reply with what to do next.',
  howGoods:
    'Please do not send an item back before we have confirmed the return and told you where to send it.',
  hRefunds: 'Refunds',
  refundGoods: (count: number) =>
    `When we receive and inspect the returned item, we will tell you whether the refund is approved. Approved refunds are processed within ${days(count)}.`,
  refundOther: (count: number) =>
    `We will tell you whether the refund is approved. Approved refunds are processed within ${days(count)}.`,
  refundOriginalText:
    'Refunds are paid to the payment method you used. Your bank or card issuer may take additional time to show the money in your account.',
  refundCreditText:
    'Refunds are given as store credit that you can spend with us. Where the law entitles you to your money back, we will refund the payment method you used instead.',
  refundEitherText:
    'You may choose a refund to the payment method you used or store credit. Your bank or card issuer may take additional time to show a refund in your account.',
  restockingText: (percent: number) =>
    `A restocking fee of ${percent}% of the item’s price is deducted from refunds for returned items that are not faulty.`,
  hShipping: 'Return shipping',
  shippingCustomerText:
    'You pay the cost of sending an item back, and the original delivery charge is not refunded, unless the item is faulty or we sent the wrong one. We recommend a tracked service, because we cannot refund items that do not reach us.',
  shippingBusinessText:
    'We pay the cost of sending an item back. We will give you a prepaid label or tell you how to claim the postage.',
  hExchanges: 'Exchanges',
  exchangesText:
    'If you would like a different size, colour or item instead of a refund, tell us when you contact us. We will send the replacement once the original is on its way back, subject to stock.',
  hFaulty: 'Faulty, damaged or wrong items',
  faultyGoods:
    'If an item arrives damaged or faulty, or is not what you ordered, tell us as soon as you can and send a photograph if possible. We will repair or replace it or refund you in full, including delivery costs, and you will not pay for return shipping.',
  faultyOther:
    'If what you bought does not work or is not as described, tell us as soon as you can. We will put it right or refund you.',
  hRights: 'Your legal rights',
  rights:
    'This policy is in addition to your rights under the law. Depending on where you live, you may have a right to cancel an online order within a set period, or to a repair, replacement or refund when something is faulty. Nothing in this policy reduces those rights.',
  hContact: 'Contact',
  contactEmailText: (org: string, email: string) =>
    `Questions about this policy can be sent to ${org} at ${email}.`,
  contactPlain: (org: string) =>
    `Questions about this policy can be sent to ${org} using the contact details on our website.`,
  // Demo answers: made-up examples, `|` between entries.
  demoNonReturnable:
    'Gift cards\nPersonalized or made-to-order items\nSale items marked final|Opened software and downloads\nGift cards|Perishable goods\nIntimate apparel\nGift cards',
});
