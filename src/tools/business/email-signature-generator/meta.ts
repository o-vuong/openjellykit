import { defineTool } from '@/lib/tool';

export default defineTool({
  slug: 'email-signature-generator',
  category: 'business',
  title: 'Email Signature Generator',
  description:
    'Choose from 11 email signature templates, add your details, logo, links and handwritten signature, then copy it into Gmail, Outlook or Apple Mail.',
  intro:
    'Pick a template, fill in your details and watch the signature take shape. The templates cover the common arrangements: a photo beside a divider, two columns, a logo on the right, a color header, a centered card, a single column and plain text. Each can carry a button, a banner and a closing note, and changing template keeps what you typed.\n\nPress Copy signature and paste it into your mail app’s signature settings, or take the HTML code for a client that asks for it. Photos, logos and banners are linked from the public https address where you host them. An image of your handwritten signature can also be added from your device; it is read in this page and nothing is uploaded.',
  keywords: [
    'html signature',
    'gmail signature',
    'outlook signature',
    'apple mail signature',
    'signature template',
    'signature with logo',
    'handwritten email signature',
    'signature image',
    'signature with photo',
    'corporate signature',
    'edit html signature',
    'professional signature',
    'email footer',
    'contact card',
  ],
  related: [
    'business/business-card-maker',
    'business/vcard-qr-code',
    'social/qr-code-generator',
    'image/signature-generator',
    'image/signature-extractor',
    'business/invoice-generator',
  ],
  howItWorks: [
    'Your details become tables with inline styles and web-safe fonts. Spacing sits in table cells and buttons are colored cells, because classic Outlook ignores padding on links and text.',
    'Phone numbers become tel: links and the email address a mailto: link. Website and profile addresses must be web addresses; anything else, such as a script link, is left out with a warning.',
    'Everything you type is escaped, so a name with < or & in it shows as written and cannot turn into code.',
    'If you already have a signature, paste its HTML or plain text and the form is filled in from it: name, role, phone numbers, email, website, social profiles, image address, accent color and font. Only text and addresses are read; none of the pasted code is run, loaded or reused.',
    'An image of your signature is made smaller, the paper around the ink is cleared by comparing each point with its surroundings, and the ink is saved in one color as a PNG of a few kilobytes that sits above your name.',
    'Copy signature puts formatted HTML and a plain-text version on the clipboard together, so the mail app pastes whichever it understands.',
  ],
  faq: [
    {
      q: 'Which template should I choose?',
      a: 'If clients know you by face, use one with a photo, such as Photo and divider. For a company identity, use Corporate or Photo and logo. Single column suits narrow phone screens. Text only has no images to block, which suits internal mail and strict mail systems.',
    },
    {
      q: 'Can I edit a signature I already have?',
      a: 'Yes. Open “Already have a signature?”, paste its HTML code or its text, and press Fill in the form. The details are read into the controls and the signature is rebuilt in this tool’s layout, so the original design is not kept. Check each field afterwards, since a line the reader cannot place goes into the address.',
    },
    {
      q: 'Can I add images from my device?',
      a: 'Only your handwritten signature. It goes inside the copied signature, which Gmail on the web does not show; there, press Save image and insert the file with Gmail’s own image button. Photos, logos and banners need a public https address. They show as grey boxes here because this page loads nothing from other sites. Use images about twice the size you set.',
    },
    {
      q: 'How do I add it to Gmail or Outlook?',
      a: 'Press Copy signature, open the signature settings in Gmail, Outlook or Apple Mail, click into the signature box and paste. If your mail app only accepts code, copy the HTML instead.',
    },
    {
      q: 'Will it look the same in every mail app?',
      a: 'The arrangement holds, but details differ. Classic Outlook for Windows draws square corners on photos, badges and buttons. Dark mode may change the colors, and some apps block images until the reader allows them. Send yourself a test message first.',
    },
    {
      q: 'Is anything I type stored or sent?',
      a: 'No. The signature is built in this page and nothing is saved, not even in the address bar, so a reload starts again from the example.',
    },
  ],
  produces: { kinds: ['text/html', 'text/plain'] },
});
