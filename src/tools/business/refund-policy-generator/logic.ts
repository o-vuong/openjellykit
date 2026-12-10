import {
  bullets,
  effectiveLine,
  emailWarnings,
  isEmail,
  listLines,
  paragraph as p,
  type PolicyResult,
  type PolicySection,
} from '@/engines/policy-document';
import type { Options } from './options';
import { s } from './strings';

/** The refund policy for a set of answers, and what to check before publishing it. */
export function buildPolicy(options: Options, today: Date): PolicyResult {
  const warnings: string[] = [];
  const name = options.orgName.trim();
  if (name === '') warnings.push(s.needName);
  const org = name || s.yourBusiness;
  const site = options.website.trim() || s.siteFallback;
  const email = options.contactEmail.trim();
  warnings.push(...emailWarnings(email));
  const hasEmail = isEmail(email);
  const goods = options.sells === 'goods';
  const window = Math.round(options.returnDays);
  const refunds = window > 0;
  if (!refunds) warnings.push(s.finalSalesWarning);
  const processing = Math.round(options.processingDays);
  const restocking = Math.round(options.restockingPercent);

  const sections: PolicySection[] = [];
  const add = (heading: string, ...texts: string[]) =>
    sections.push({ heading, blocks: texts.map(p) });

  const windowText = {
    goods: s.windowGoods,
    digital: s.windowDigital,
    services: s.windowServices,
    subscriptions: s.windowSubscriptions,
  }[options.sells];
  add(s.hOverview, s.overview(org, site), refunds ? windowText(window) : s.finalSales);

  if (refunds) {
    add(
      s.hEligibility,
      {
        goods: options.condition === 'unused' ? s.eligibleUnused : s.eligibleAny,
        digital: s.eligibleDigital,
        services: s.eligibleServices,
        subscriptions: s.eligibleSubscriptions,
      }[options.sells],
    );
    const excluded = listLines(options.nonReturnable);
    if (excluded.length > 0) {
      sections.push({
        heading: s.hNonReturnable,
        blocks: [p(s.nonReturnableLead), bullets(excluded)],
      });
    }
  }

  const how = hasEmail ? s.howEmail(email) : s.howPlain;
  add(s.hHow, ...(goods ? [how, s.howGoods] : [how]));

  const refundTo = {
    original: s.refundOriginalText,
    credit: s.refundCreditText,
    either: s.refundEitherText,
  }[options.refundTo];
  add(
    s.hRefunds,
    goods ? s.refundGoods(processing) : s.refundOther(processing),
    refundTo,
    ...(goods && refunds && restocking > 0 ? [s.restockingText(restocking)] : []),
  );

  if (goods) {
    add(
      s.hShipping,
      options.returnShipping === 'customer' ? s.shippingCustomerText : s.shippingBusinessText,
    );
    if (refunds && options.exchanges) add(s.hExchanges, s.exchangesText);
  }
  add(s.hFaulty, goods ? s.faultyGoods : s.faultyOther);
  add(s.hRights, s.rights);
  add(s.hContact, hasEmail ? s.contactEmailText(org, email) : s.contactPlain(org));

  return {
    policy: {
      title: s.docTitle,
      effective: effectiveLine(options.effectiveDate, today),
      sections,
    },
    warnings,
  };
}
