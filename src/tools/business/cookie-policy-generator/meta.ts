import { defineTool } from '@/lib/tool';

export default defineTool({
  slug: 'cookie-policy-generator',
  category: 'business',
  title: 'Cookie Policy Generator',
  description:
    'Tick the kinds of cookies your website sets and get a plain-English cookie policy as Markdown, text or an HTML page ready to publish.',
  intro:
    'Enter your site’s name, tick the kinds of cookies it uses (preferences, analytics, advertising, social media embeds) and say how visitors choose: a banner, a settings page, or only their browser. You can also list individual cookies, one per line, with what each does and how long it lasts.\n\nThe policy explains what cookies are, which kinds you use and why, who else sets them, and how to refuse them. Copy it as Markdown or plain text, or download an HTML page.',
  keywords: [
    'cookie notice',
    'cookie policy template',
    'cookie statement',
    'gdpr cookie policy',
    'eprivacy',
    'cookie banner text',
    'cookie declaration',
    'website cookies',
  ],
  related: [
    'business/privacy-policy-generator',
    'business/terms-of-service-generator',
    'business/refund-policy-generator',
    'business/nda-generator',
  ],
  howItWorks: [
    'Essential cookies are always described. Each kind you tick adds a paragraph, and a site with nothing ticked gets a short statement that it uses essential cookies only.',
    'Analytics, advertising and social media cookies add a section on cookies set by other companies.',
    'The choices section matches your answer: a banner, a settings page, or browser settings. If optional cookies rely on browser settings alone, a warning explains why that may not be enough.',
    'Lines in the cookie list become a bulleted list. The policy is written in this tab with every value escaped.',
  ],
  faq: [
    {
      q: 'Do I need a cookie policy?',
      a: 'If your site sets cookies beyond those strictly needed to make it work and has visitors from the EU or the UK, the rules there expect you to tell visitors what the cookies do and to ask for consent. Many other places have similar notice rules. A policy is the usual way to give that information.',
    },
    {
      q: 'How do I find out which cookies my site sets?',
      a: 'Open the site in a private window, open the browser’s developer tools, and look under Application or Storage, then Cookies. Click through the main pages and accept the banner to see everything. Analytics, ad and embed scripts usually add their own.',
    },
    {
      q: 'Is a cookie policy the same as a cookie banner?',
      a: 'No. The banner asks for a choice before optional cookies are set. The policy is the page the banner links to, which explains the cookies in full. This tool writes the policy; the banner is part of your site.',
    },
    {
      q: 'Is anything I enter stored or sent anywhere?',
      a: 'No. The policy is written in this tab, and nothing is kept in the page address or anywhere else.',
    },
  ],
  produces: { kinds: ['text/markdown', 'text/plain', 'text/html'] },
});
