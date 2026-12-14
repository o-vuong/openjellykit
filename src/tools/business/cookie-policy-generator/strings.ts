import { defineStrings } from '@/lib/strings';

export const s = defineStrings('business/cookie-policy-generator', {
  // Controls
  orgName: 'Business or site name',
  website: 'Website',
  contactEmail: 'Contact email',
  effectiveDate: 'Effective date',
  effectiveDateHelp: 'Leave empty to use today’s date.',
  sampleOrg: 'Harbourline Studio',
  sampleWebsite: 'harbourline.example',
  sampleEmail: 'privacy@harbourline.example',
  preferences: 'Preference cookies',
  preferencesHelp: 'Remember choices such as language, region or dark mode.',
  analytics: 'Analytics cookies',
  analyticsHelp: 'Count visits and show which pages are used.',
  advertising: 'Advertising cookies',
  advertisingHelp: 'Show and measure ads, often across other sites.',
  social: 'Social media and embedded content',
  socialHelp: 'Share buttons, embedded video or maps that set their own cookies.',
  consent: 'How visitors choose',
  consentBanner: 'A cookie banner with choices',
  consentSettings: 'A cookie settings page',
  consentNone: 'Browser settings only',
  consentHelp: 'How someone accepts or refuses cookies that are not essential.',
  similar: 'Mention local storage and pixels',
  similarHelp: 'Say that similar technologies are covered by the same policy.',
  cookieList: 'Cookies you set',
  cookieListPlaceholder:
    'session_id: keeps you signed in, expires when you close the browser\n_ga: Google Analytics, counts visits, 2 years',
  cookieListHelp: 'Optional. One per line: name, what it does, how long it lasts.',
  privacyUrl: 'Privacy policy address',
  privacyUrlPlaceholder: 'harbourline.example/privacy',
  disclaimer:
    'This is a general template, not legal advice. Check which cookies your site really sets before you publish it: a policy that lists the wrong ones is worse than none. Rules on consent differ between countries.',
  needName: 'Enter your business or site name to fill in the policy.',
  needConsent:
    'In the EU, the UK and some other places, cookies that are not essential generally need the visitor’s consent before they are set. Browser settings alone usually do not count as consent there.',

  // The document
  docTitle: 'Cookie Policy',
  yourBusiness: 'our business',
  siteFallback: 'our website',
  hIntro: 'About this policy',
  intro: (org: string, site: string) =>
    `This policy explains how ${org} uses cookies on ${site}, and the choices you have.`,
  hWhat: 'What cookies are',
  what: 'A cookie is a small text file that a website asks your browser to store on your device. The site can read it again on later visits, which is how it remembers that you are signed in or what is in your basket. Cookies set by the site you are visiting are first-party cookies; cookies set by another company through that site are third-party cookies. Some last only until you close the browser, and others stay for a set time.',
  whatSimilar:
    'Other technologies do a similar job, such as local storage in your browser and tiny images or scripts known as pixels or tags. When this policy says cookies, it means these too.',
  hUse: 'The cookies we use',
  useLead: 'We use the following kinds of cookies:',
  kindEssential:
    'Essential cookies. These make the site work: keeping you signed in, remembering your basket, protecting forms against abuse and recording your cookie choices. The site cannot run properly without them, so they are always on.',
  kindPreferences:
    'Preference cookies. These remember choices you make, such as language, region or display settings, so that you do not have to make them again.',
  kindAnalytics:
    'Analytics cookies. These help us understand how the site is used: how many people visit, which pages they read and where problems occur. We use the results to improve the site.',
  kindAdvertising:
    'Advertising cookies. These are set by us or by our advertising partners to show advertisements, limit how often you see them and measure how they perform. They may be used to build a picture of your interests across different websites.',
  kindSocial:
    'Social media and embedded content cookies. Features provided by other companies, such as share buttons, video players and maps, may set their own cookies when you use them or when a page that contains them loads.',
  onlyEssential:
    'We use only essential cookies. These make the site work: keeping you signed in, protecting forms against abuse and remembering settings needed to show you the page. We do not use cookies for analytics or advertising.',
  hList: 'Individual cookies',
  listLead: 'These are the cookies the site sets:',
  hThird: 'Cookies set by other companies',
  third:
    'Some of the cookies described above are set by companies that provide services to us. They may also use what they collect for their own purposes, as described in their own privacy and cookie policies. We do not control those cookies.',
  hChoices: 'Your choices',
  choiceBanner:
    'When you first visit, a banner asks which kinds of cookies you accept. Cookies that are not essential are set only if you agree. You can change your mind at any time by opening the cookie settings again from the link on the site.',
  choiceSettings:
    'You can accept or refuse each kind of cookie that is not essential on the cookie settings page of the site, and change your choice there at any time.',
  choiceBrowser:
    'You can also block or delete cookies in your browser’s settings. If you block essential cookies, parts of the site may stop working. Deleting cookies also removes your saved preferences, so you may be asked about cookies again.',
  choiceBrowserOnly:
    'You can block or delete cookies in your browser’s settings, either for every site or for this one. If you block essential cookies, parts of the site may stop working.',
  hPrivacy: 'Personal data',
  privacyLink: (url: string) =>
    `Some cookies involve personal data. Our privacy policy, at ${url}, explains what we collect, why, and the rights you have.`,
  privacyPlain:
    'Some cookies involve personal data. Our privacy policy explains what we collect, why, and the rights you have.',
  hChanges: 'Changes to this policy',
  changes:
    'We update this policy when the cookies we use change. The date at the top shows when it was last revised.',
  hContact: 'Contact',
  contactEmailText: (org: string, email: string) =>
    `Questions about this policy can be sent to ${org} at ${email}.`,
  contactPlain: (org: string) =>
    `Questions about this policy can be sent to ${org} using the contact details on the site.`,
  // Demo answers: made-up examples, `|` between entries.
  demoCookies: (site: string) =>
    `session_id: keeps you signed in on ${site}, expires when you close the browser\ncart: remembers what is in your basket, 30 days\nconsent: remembers your cookie choices, 12 months\n_ga: Google Analytics, counts visits, 2 years`,
  demoPrivacyUrl: (site: string) => `${site}/privacy`,
});
