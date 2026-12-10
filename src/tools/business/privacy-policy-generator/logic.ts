import {
  bullets as list,
  formatDate,
  isEmail,
  listLines,
  paragraph as p,
  type PolicyBlock,
  type PolicyResult,
  type PolicySection,
} from '@/engines/policy-document';
import type { Options } from './options';
import { s } from './strings';

export {
  escapeMarkdown,
  formatDate,
  isEmail,
  toHtmlDocument,
  toMarkdown,
  toPlainText,
  type Policy,
  type PolicyBlock,
  type PolicyResult,
  type PolicySection,
} from '@/engines/policy-document';

/** Lines of the named-providers box, trimmed, blank ones dropped, at most 50. */
export const providerLines = (text: string): string[] => listLines(text);

export function buildPolicy(options: Options, today: Date): PolicyResult {
  const warnings: string[] = [];
  const name = options.orgName.trim();
  if (name === '') warnings.push(s.needName);
  const org = name || s.yourBusiness;
  const site = options.website.trim() || s.siteFallback;
  const email = options.contactEmail.trim();
  if (email !== '' && !isEmail(email)) warnings.push(s.badEmail(email));
  const address = options.address.trim();
  const gdpr = options.law === 'gdpr' || options.law === 'both';
  const ccpa = options.law === 'ccpa' || options.law === 'both';
  const sections: PolicySection[] = [];

  const intro = [p(s.intro(org, site))];
  if (gdpr) intro.push(p(s.introController(org)));
  sections.push({ heading: s.hIntro, blocks: intro });

  const collected: string[] = [];
  if (options.collectContact) collected.push(s.itemContact);
  if (options.collectAccount) collected.push(s.itemAccount);
  if (options.collectPayment) collected.push(s.itemPayment);
  if (options.collectUsage) collected.push(s.itemUsage);
  if (options.collectLocation) collected.push(s.itemLocation);
  if (options.collectMarketing) collected.push(s.itemMarketing);
  sections.push({
    heading: s.hCollect,
    blocks: collected.length > 0 ? [p(s.collectLead), list(collected)] : [p(s.collectNone)],
  });

  const uses = [s.useProvide];
  if (options.collectContact) uses.push(s.useRespond);
  if (options.collectAccount) uses.push(s.useAccount);
  if (options.collectPayment) uses.push(s.usePayment);
  if (options.collectUsage) uses.push(s.useImprove);
  if (options.collectLocation) uses.push(s.useLocation);
  if (options.collectMarketing) uses.push(s.useMarketing);
  uses.push(s.useLegal);
  sections.push({ heading: s.hUse, blocks: [p(s.useLead), list(uses)] });

  if (gdpr) {
    const bases = [s.baseContract, s.baseLegitimate];
    const needsConsent =
      options.collectMarketing ||
      options.collectLocation ||
      options.cookies === 'analytics' ||
      options.cookies === 'advertising';
    if (needsConsent) bases.push(s.baseConsent);
    bases.push(s.baseLegal);
    sections.push({ heading: s.hBases, blocks: [p(s.basesLead), list(bases)] });
  }

  const cookieBlocks: PolicyBlock[] = [];
  switch (options.cookies) {
    case 'none':
      cookieBlocks.push(p(s.cookiesNoneText));
      break;
    case 'essential':
      cookieBlocks.push(p(s.cookiesEssentialText));
      break;
    case 'analytics':
      cookieBlocks.push(p(s.cookiesAnalyticsText), p(s.cookiesConsent), p(s.cookiesBrowser));
      break;
    case 'advertising':
      cookieBlocks.push(p(s.cookiesAdvertisingText), p(s.cookiesConsent), p(s.cookiesBrowser));
      break;
  }
  sections.push({ heading: s.hCookies, blocks: cookieBlocks });

  const kinds: string[] = [];
  if (options.processorHosting) kinds.push(s.procHosting);
  if (options.processorAnalytics) kinds.push(s.procAnalytics);
  if (options.processorPayments) kinds.push(s.procPayments);
  if (options.processorEmail) kinds.push(s.procEmail);
  const named = providerLines(options.namedProcessors);
  const processorBlocks: PolicyBlock[] = [];
  if (kinds.length > 0 || named.length > 0) {
    processorBlocks.push(p(s.processorsLead));
    if (kinds.length > 0) processorBlocks.push(list(kinds));
    if (named.length > 0) processorBlocks.push(p(s.processorsNamed), list(named));
  } else {
    processorBlocks.push(p(s.processorsNone));
  }
  sections.push({ heading: s.hProcessors, blocks: processorBlocks });

  sections.push({
    heading: s.hSharing,
    blocks: [p(options.sellsData ? s.sharingSell : s.sharingNoSell), p(s.sharingLegal)],
  });

  if (options.internationalTransfers)
    sections.push({ heading: s.hTransfers, blocks: [p(s.transfers)] });

  const months = Math.round(options.retentionMonths);
  sections.push({
    heading: s.hRetention,
    blocks: [p(months > 0 ? s.retentionFixed(months) : s.retentionNeeded)],
  });

  const rights: PolicyBlock[] = [p(s.rightsGeneral)];
  if (gdpr) rights.push(p(s.rightsGdpr));
  if (ccpa) rights.push(p(s.rightsCcpa));
  rights.push(p(email && isEmail(email) ? s.rightsHow(email) : s.rightsHowNoEmail));
  sections.push({ heading: s.hRights, blocks: rights });

  sections.push({ heading: s.hChildren, blocks: [p(s.children(Math.round(options.childrenAge)))] });
  sections.push({ heading: s.hSecurity, blocks: [p(s.security)] });
  sections.push({ heading: s.hChanges, blocks: [p(s.changes)] });

  const contact: string[] = [];
  if (email) contact.push(s.contactEmailLine(email));
  if (address) contact.push(s.contactAddressLine(address));
  if (options.website.trim()) contact.push(s.contactWebsiteLine(options.website.trim()));
  sections.push({
    heading: s.hContact,
    blocks: contact.length > 0 ? [p(s.contactLead(org)), list(contact)] : [p(s.contactLead(org))],
  });

  const date = options.effectiveDate.trim() || formatDate(today);
  return { policy: { title: s.docTitle, effective: s.effective(date), sections }, warnings };
}
