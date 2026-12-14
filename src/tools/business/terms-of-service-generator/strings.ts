import { defineStrings, plural } from '@/lib/strings';

const daysOf = (count: number) => plural(count, { one: `${count} day’s`, other: `${count} days’` });

export const s = defineStrings('business/terms-of-service-generator', {
  // Controls
  orgName: 'Business or site name',
  website: 'Website',
  contactEmail: 'Contact email',
  effectiveDate: 'Effective date',
  effectiveDateHelp: 'Leave empty to use today’s date.',
  sampleOrg: 'Harbourline Studio',
  sampleWebsite: 'harbourline.example',
  sampleEmail: 'hello@harbourline.example',
  kind: 'What you run',
  kindSite: 'A website with content',
  kindService: 'An app or online service',
  kindShop: 'An online shop',
  minAge: 'Minimum age to use it',
  years: 'years',
  accounts: 'People create accounts',
  userContent: 'People post or upload content',
  userContentHelp: 'Comments, reviews, files, profiles and the like.',
  paid: 'You take payments',
  subscriptions: 'Payments renew automatically',
  subscriptionsHelp: 'Only used when you take payments.',
  liabilityCap: 'Cap your liability',
  liabilityCapHelp: 'At what the person paid you in the last twelve months, or a small fixed sum.',
  governingLaw: 'Governing law',
  lawPlaceholder: 'the State of New York',
  lawHelp: 'The country, state or province whose law applies. Leave empty for a blank.',
  noticeDays: 'Notice before terms change',
  days: 'days',
  noticeHelp: '0 means changes apply when they are posted.',
  disclaimer:
    'This is a general template, not legal advice. Consumer protection rules differ between countries and can override terms like these, so have a lawyer check them before you publish.',
  needName: 'Enter your business or site name to fill in the terms.',

  // The document
  docTitle: 'Terms of Service',
  yourBusiness: 'our business',
  siteFallback: 'our website and services',
  blank: '____________________',
  hAgreement: 'Agreement to these terms',
  agreement: (org: string, site: string) =>
    `These terms are an agreement between you and ${org} (“we”, “us”). They apply whenever you use ${site} (the “Service”). By using the Service you agree to them. If you do not agree, do not use the Service.`,
  hEligibility: 'Who can use the Service',
  eligibility: (age: number) =>
    `You must be at least ${age} years old to use the Service. If you use it for a company or other organisation, you confirm that you are allowed to accept these terms for it.`,
  hAccounts: 'Your account',
  accountsText:
    'You need an account for some parts of the Service. Give accurate information, keep your password secret, and tell us promptly if you think someone else has used your account. You are responsible for what is done through your account until you tell us.',
  hUse: 'Acceptable use',
  useLead: 'When you use the Service, you agree not to:',
  useLaw: 'break the law or help anyone else to;',
  useHarm: 'harass, threaten or defraud anyone, or infringe their rights;',
  useSecurity:
    'try to gain access you have not been given, test our security without permission, or interfere with how the Service runs;',
  useMalware: 'upload viruses or other harmful code;',
  useScrape:
    'copy or collect content from the Service by automated means in a way that burdens it or that we have not allowed;',
  useResell: 'resell or provide the Service to others without our written permission.',
  hContent: 'Content you post',
  contentOwn:
    'You keep ownership of what you post or upload. You give us a worldwide, non-exclusive, royalty-free licence to host, store, copy and display it as far as needed to run and improve the Service. The licence ends when you delete the content, except for copies in routine backups and content others have already shared.',
  contentRules:
    'You confirm that you have the right to post it and that it does not break these terms or the law. We may remove content that does, and we are not obliged to monitor what people post.',
  hOurs: 'Our content and software',
  ours: (org: string) =>
    `The Service, including its text, design, logos and software, belongs to ${org} or its licensors and is protected by intellectual property law. We give you a personal, non-transferable permission to use the Service as these terms allow. Nothing else is licensed to you.`,
  hOrders: 'Orders and delivery',
  orders:
    'An order is an offer to buy. A contract is made when we confirm that the order is accepted. We describe products as accurately as we can, but colours and details may differ slightly from what your screen shows. Delivery times are estimates. Returns and refunds are covered by our refund policy and by your rights under consumer law.',
  hPayment: 'Prices and payment',
  payment:
    'Prices are shown before you pay and include or exclude taxes as stated at checkout. You agree to pay the price and any taxes shown, using a payment method you are entitled to use. Payments are handled by our payment providers; we do not store full card numbers.',
  renewal:
    'Subscriptions renew automatically at the end of each billing period, at the price then in force, until you cancel. You can cancel at any time in your account or by writing to us, and the cancellation takes effect at the end of the period you have paid for. We will tell you in advance if the price is going to change.',
  hLinks: 'Other websites and services',
  links:
    'The Service may link to, or work with, websites and services that we do not run. We are not responsible for them, and their own terms and privacy policies apply when you use them.',
  hAvailability: 'Changes and availability',
  availability:
    'We work to keep the Service running, but we do not promise that it will always be available or free of faults. We may change, suspend or stop any part of it. Where a change will materially reduce what you have paid for, we will tell you beforehand where we reasonably can.',
  hDisclaimer: 'No warranties',
  disclaimerText:
    'As far as the law allows, the Service is provided as it is and as available, without warranties of any kind, whether express or implied, including that it is fit for a particular purpose. Nothing in these terms takes away rights that the law gives you as a consumer and that cannot be excluded.',
  hLiability: 'Limit of liability',
  liabilityCapped:
    'As far as the law allows, we are not liable for loss of profit, loss of data or indirect or consequential loss arising from your use of the Service, and our total liability to you for any claim is limited to the greater of the amount you paid us in the twelve months before the claim arose and 100 US dollars. Nothing in these terms limits liability for death or personal injury caused by negligence, for fraud, or for anything else that the law does not allow to be limited.',
  liabilityOpen:
    'As far as the law allows, we are not liable for loss of profit, loss of data or indirect or consequential loss arising from your use of the Service. Nothing in these terms limits liability for death or personal injury caused by negligence, for fraud, or for anything else that the law does not allow to be limited.',
  hTermination: 'Ending your use',
  terminationAccounts:
    'You can stop using the Service and close your account at any time. We may suspend or close your account, or stop providing the Service to you, if you seriously or repeatedly break these terms, if the law requires it, or if we stop offering the Service. Where we reasonably can, we will tell you first and give you a chance to save your content.',
  terminationPlain:
    'You can stop using the Service at any time. We may stop providing it to you if you seriously or repeatedly break these terms, if the law requires it, or if we stop offering the Service.',
  hLaw: 'Governing law',
  law: (place: string) =>
    `These terms are governed by the laws of ${place}. If you are a consumer, you also keep the protection of the mandatory laws of the country where you live, and you may be able to bring a claim in its courts.`,
  hChanges: 'Changes to these terms',
  changesNotice: (count: number) =>
    `We may update these terms. For changes that matter, we will give at least ${daysOf(count)} notice on the Service or by email before they take effect. If you keep using the Service after that, you accept the new terms; if you do not agree, stop using it before they take effect.`,
  changesPosted:
    'We may update these terms. Changes take effect when the new terms are posted on the Service, and the date at the top shows when they were last changed. If you keep using the Service after that, you accept the new terms.',
  hContact: 'Contact',
  contactEmailText: (org: string, email: string) =>
    `Questions about these terms can be sent to ${org} at ${email}.`,
  contactPlain: (org: string) =>
    `Questions about these terms can be sent to ${org} using the contact details on the Service.`,
  // Demo answers: made-up examples, `|` between entries.
  demoLaws:
    'the State of New York|the State of California|the State of Texas|the State of Colorado',
});
