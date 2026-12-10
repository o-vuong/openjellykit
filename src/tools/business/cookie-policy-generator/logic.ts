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

/** The cookie policy for a set of answers, and what to check before publishing it. */
export function buildPolicy(options: Options, today: Date): PolicyResult {
  const warnings: string[] = [];
  const name = options.orgName.trim();
  if (name === '') warnings.push(s.needName);
  const org = name || s.yourBusiness;
  const site = options.website.trim() || s.siteFallback;
  const email = options.contactEmail.trim();
  warnings.push(...emailWarnings(email));

  const optional: string[] = [];
  if (options.preferences) optional.push(s.kindPreferences);
  if (options.analytics) optional.push(s.kindAnalytics);
  if (options.advertising) optional.push(s.kindAdvertising);
  if (options.social) optional.push(s.kindSocial);
  const thirdParty = options.analytics || options.advertising || options.social;
  if (optional.length > 0 && options.consent === 'none') warnings.push(s.needConsent);

  const sections: PolicySection[] = [];
  const add = (heading: string, ...texts: string[]) =>
    sections.push({ heading, blocks: texts.map(p) });

  add(s.hIntro, s.intro(org, site));
  add(s.hWhat, ...(options.similar ? [s.what, s.whatSimilar] : [s.what]));
  sections.push({
    heading: s.hUse,
    blocks:
      optional.length > 0
        ? [p(s.useLead), bullets([s.kindEssential, ...optional])]
        : [p(s.onlyEssential)],
  });
  const cookies = listLines(options.cookieList);
  if (cookies.length > 0) {
    sections.push({ heading: s.hList, blocks: [p(s.listLead), bullets(cookies)] });
  }
  if (thirdParty) add(s.hThird, s.third);
  if (optional.length === 0 || options.consent === 'none') add(s.hChoices, s.choiceBrowserOnly);
  else {
    add(
      s.hChoices,
      options.consent === 'banner' ? s.choiceBanner : s.choiceSettings,
      s.choiceBrowser,
    );
  }
  const privacy = options.privacyUrl.trim();
  add(s.hPrivacy, privacy ? s.privacyLink(privacy) : s.privacyPlain);
  add(s.hChanges, s.changes);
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
