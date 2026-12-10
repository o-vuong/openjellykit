import {
  bullets,
  effectiveLine,
  emailWarnings,
  isEmail,
  paragraph as p,
  type PolicyResult,
  type PolicySection,
} from '@/engines/policy-document';
import type { Options } from './options';
import { s } from './strings';

/** The terms for a set of answers, and what to check before publishing them. */
export function buildPolicy(options: Options, today: Date): PolicyResult {
  const warnings: string[] = [];
  const name = options.orgName.trim();
  if (name === '') warnings.push(s.needName);
  const org = name || s.yourBusiness;
  const site = options.website.trim() || s.siteFallback;
  const email = options.contactEmail.trim();
  warnings.push(...emailWarnings(email));
  const shop = options.kind === 'shop';
  const paid = options.paid || shop;
  const sections: PolicySection[] = [];
  const add = (heading: string, ...texts: string[]) =>
    sections.push({ heading, blocks: texts.map(p) });

  add(s.hAgreement, s.agreement(org, site));
  add(s.hEligibility, s.eligibility(Math.round(options.minAge)));
  if (options.accounts) add(s.hAccounts, s.accountsText);
  sections.push({
    heading: s.hUse,
    blocks: [
      p(s.useLead),
      bullets([s.useLaw, s.useHarm, s.useSecurity, s.useMalware, s.useScrape, s.useResell]),
    ],
  });
  if (options.userContent) add(s.hContent, s.contentOwn, s.contentRules);
  add(s.hOurs, s.ours(org));
  if (shop) add(s.hOrders, s.orders);
  if (paid) add(s.hPayment, ...(options.subscriptions ? [s.payment, s.renewal] : [s.payment]));
  add(s.hLinks, s.links);
  add(s.hAvailability, s.availability);
  add(s.hDisclaimer, s.disclaimerText);
  add(s.hLiability, options.liabilityCap ? s.liabilityCapped : s.liabilityOpen);
  add(s.hTermination, options.accounts ? s.terminationAccounts : s.terminationPlain);
  add(s.hLaw, s.law(options.governingLaw.trim() || s.blank));
  const notice = Math.round(options.noticeDays);
  add(s.hChanges, notice > 0 ? s.changesNotice(notice) : s.changesPosted);
  add(s.hContact, isEmail(email) ? s.contactEmailText(org, email) : s.contactPlain(org));

  return {
    policy: {
      title: s.docTitle,
      effective: effectiveLine(options.effectiveDate, today),
      sections,
    },
    warnings,
  };
}
