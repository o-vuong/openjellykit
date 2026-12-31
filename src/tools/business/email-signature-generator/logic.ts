import { code } from '@/lib/strings';
import { LAYOUT_SLOTS } from './layouts';
import type { Options } from './options';
import { s } from './strings';
import { arrange, type Contact, type Content, type Social } from './templates';
import { toHtml, type SigNode } from './tree';

/** The longest signature Gmail saves, counting its code (support.google.com/mail/answer/8395). */
export const GMAIL_LIMIT = 10_000;
/** The banner's width: it fits a phone and stays under what mail apps advise. */
const BANNER_WIDTH = 420;

const FONTS = {
  sans: code`Arial, Helvetica, sans-serif`,
  serif: code`Georgia, 'Times New Roman', serif`,
  verdana: code`Verdana, Geneva, sans-serif`,
  trebuchet: code`'Trebuchet MS', Tahoma, sans-serif`,
} as const;

export type Signature = {
  root: SigNode;
  /** The same details as plain text, for mail apps that send text only. */
  plain: string;
  warnings: string[];
  /** Things worth knowing that are not mistakes. */
  notes: string[];
  /** The photo address used, if any. */
  photo: string | null;
  /** Whether any hosted picture is used: the preview shows placeholders for them. */
  pictures: boolean;
};

/** A web address the person typed, as an http(s) URL, or null if it is not one. */
export function webUrl(value: string, requireHttps = false): string | null {
  const trimmed = value.trim();
  if (trimmed === '') return null;
  const withScheme = /^[a-z][a-z0-9+.-]*:/iu.test(trimmed) ? trimmed : code`https://${trimmed}`;
  let url: URL;
  try {
    url = new URL(withScheme);
  } catch {
    return null;
  }
  if (url.protocol !== 'https:' && (requireHttps || url.protocol !== 'http:')) return null;
  if (!url.hostname.includes('.') || /\s/u.test(trimmed)) return null;
  return url.href;
}

/** How a URL is shown: without its scheme, a leading www. or a lone trailing slash. */
export function displayUrl(href: string): string {
  return href
    .replace(/^https?:\/\//u, '')
    .replace(/^www\./u, '')
    .replace(/\/$/u, '');
}

export function isEmail(value: string): boolean {
  return /^[^\s@<>"?#]+@[^\s@<>"?#]+\.[^\s@<>"?#]+$/u.test(value.trim());
}

/** A tel: link for a phone number as written, keeping a leading + and the digits. */
export function telHref(phone: string): string | null {
  const digits = phone.replace(/[^\d+]/gu, '').replace(/(?!^)\+/gu, '');
  return /\d{3,}/u.test(digits) ? code`tel:${digits}` : null;
}

/** Black or white, whichever reads better on the color (WCAG relative luminance). */
export function textColorOn(hex: string): string {
  const match = /^#([0-9a-f]{6})$/iu.exec(hex);
  if (!match) return '#ffffff';
  const value = Number.parseInt(match[1] ?? '000000', 16);
  const channel = (shift: number) => {
    const c = ((value >> shift) & 255) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  const luminance = 0.2126 * channel(16) + 0.7152 * channel(8) + 0.0722 * channel(0);
  // Contrast against white versus against black.
  return 1.05 / (luminance + 0.05) >= (luminance + 0.05) / 0.05 ? '#ffffff' : '#000000';
}

function safeColor(hex: string): string {
  return /^#[0-9a-f]{6}$/iu.test(hex) ? hex.toLowerCase() : '#0b6e69';
}

type Network = 'linkedin' | 'x' | 'github' | 'instagram' | 'facebook' | 'youtube';

const NETWORKS: readonly { key: Network; label: () => string; badge: string }[] = [
  { key: 'linkedin', label: () => s.networkLinkedin, badge: code`in` },
  { key: 'x', label: () => s.networkX, badge: code`X` },
  { key: 'github', label: () => s.networkGithub, badge: code`GH` },
  { key: 'instagram', label: () => s.networkInstagram, badge: code`IG` },
  { key: 'facebook', label: () => s.networkFacebook, badge: code`f` },
  { key: 'youtube', label: () => s.networkYoutube, badge: code`YT` },
];

const HONORIFIC = /^(?:dr|mr|mrs|ms|mx|prof|rev|sir|dame)\.?$/iu;

/** The first letters of the first and last names: "Dr. Ana María Ruiz, PhD" gives "AR". */
export function initialsOf(name: string): string {
  const words = (name.split(',')[0] ?? '')
    .trim()
    .split(/\s+/u)
    .filter((word) => /^\p{L}/u.test(word) && !HONORIFIC.test(word));
  const first = words[0];
  const last = words.length > 1 ? words[words.length - 1] : undefined;
  return [first, last]
    .map((word) => /^\p{L}\p{M}*/u.exec(word ?? '')?.[0] ?? '')
    .join('')
    .toLocaleUpperCase();
}

/** A picture held in the page rather than hosted: its data: address and its own size. */
export type EmbeddedPicture = { src: string; width: number; height: number };

/** `file` is the picture of the person's handwriting, when they chose one; an address wins. */
export function buildSignature(options: Options, file: EmbeddedPicture | null = null): Signature {
  const warnings: string[] = [];
  const notes: string[] = [];
  const accent = safeColor(options.accent);
  const slot = LAYOUT_SLOTS[options.layout];

  const name = options.name.trim();
  const company = options.company.trim();
  if (name === '') warnings.push(s.emptyWarning);

  const contacts: Contact[] = [];
  const phone = options.phone.trim();
  if (phone)
    contacts.push({ letter: s.phoneLabel, word: s.phone, value: phone, href: telHref(phone) });
  const mobile = options.mobile.trim();
  if (mobile)
    contacts.push({ letter: s.mobileLabel, word: s.mobile, value: mobile, href: telHref(mobile) });
  const email = options.email.trim();
  if (email) {
    const valid = isEmail(email);
    if (!valid) warnings.push(s.badEmail(email));
    contacts.push({
      letter: s.emailLabel,
      word: s.email,
      value: email,
      href: valid ? code`mailto:${email}` : null,
    });
  }
  /** A web address, or null with a warning when what was typed is not one. */
  const address = (label: string, value: string): string | null => {
    if (value.trim() === '') return null;
    const href = webUrl(value);
    if (!href) warnings.push(s.badLink(label, value.trim()));
    return href;
  };
  const picture = (value: string): string | null => {
    if (value.trim() === '') return null;
    const src = webUrl(value, true);
    if (!src) warnings.push(s.badPhotoUrl(value.trim()));
    return src;
  };

  const website = address(s.website, options.website);
  if (website) {
    contacts.push({
      letter: s.websiteLabel,
      word: s.website,
      value: displayUrl(website),
      href: website,
    });
  }
  const socials: Social[] = [];
  for (const network of NETWORKS) {
    const href = address(network.label(), options[network.key]);
    if (href) socials.push({ label: network.label(), badge: network.badge, href });
  }

  const buttonText = options.buttonText.trim();
  const buttonHref = buttonText ? address(s.buttonUrl, options.buttonUrl) : null;
  const button = buttonHref ? { text: buttonText, href: buttonHref } : null;
  if (buttonText && options.buttonUrl.trim() === '') warnings.push(s.buttonNeedsUrl);

  const photo = picture(options.photoUrl);
  const logo = picture(options.logoUrl);
  const size = Math.round(Math.min(160, Math.max(40, options.photoSize)));
  const round = options.photoShape === 'circle';
  const photoNode: SigNode | null = photo
    ? {
        tag: 'img',
        picture: 'photo',
        attrs: { src: photo, alt: name || company, width: String(size), height: String(size) },
        style: {
          display: 'block',
          width: `${size}px`,
          height: `${size}px`,
          border: '0',
          'border-radius': round ? '50%' : '6px',
        },
      }
    : null;
  const logoWidth = Math.round(Math.min(240, Math.max(40, options.logoWidth)));
  const logoNode: SigNode | null = logo
    ? {
        tag: 'img',
        picture: 'logo',
        attrs: { src: logo, alt: company || name, width: String(logoWidth) },
        style: { display: 'block', width: `${logoWidth}px`, height: 'auto', border: '0' },
      }
    : null;

  // A picture goes to its own place in the template, or else to the free place of the other kind.
  let inPhoto = slot.photo ? photoNode : null;
  let inLogo = slot.photo || slot.logo ? logoNode : null;
  if (slot.photo && !slot.logo && !inPhoto) {
    inPhoto = logoNode;
    inLogo = null;
  }
  if (slot.logo && !slot.photo && !inLogo) inLogo = photoNode;
  if (photoNode && inPhoto !== photoNode && inLogo !== photoNode) notes.push(s.photoUnused);
  if (logoNode && inPhoto !== logoNode && inLogo !== logoNode) notes.push(s.logoUnused);

  const banner = picture(options.bannerUrl);
  const bannerLink = banner ? address(s.bannerLink, options.bannerLink) : null;
  const bannerImage: SigNode | null = banner
    ? {
        tag: 'img',
        picture: 'banner',
        attrs: { src: banner, alt: options.bannerAlt.trim(), width: String(BANNER_WIDTH) },
        style: {
          display: 'block',
          width: `${BANNER_WIDTH}px`,
          'max-width': '100%',
          height: 'auto',
          border: '0',
        },
      }
    : null;

  const hostedInk = picture(options.signatureUrl);
  const embedded = options.signatureUrl.trim() === '' ? file : null;
  const inkSrc = hostedInk ?? embedded?.src;
  const inkWidth = Math.round(Math.min(280, Math.max(80, options.signatureWidth)));
  // Classic Outlook sizes a picture from its attributes, so the height is given where it is known.
  const inkHeight = embedded
    ? String(Math.max(1, Math.round((inkWidth * embedded.height) / embedded.width)))
    : null;
  const handwriting: SigNode | null = inkSrc
    ? {
        tag: 'img',
        picture: 'signature',
        attrs: {
          src: inkSrc,
          alt: s.handwriting,
          width: String(inkWidth),
          ...(inkHeight ? { height: inkHeight } : {}),
        },
        style: {
          display: 'block',
          width: `${inkWidth}px`,
          height: inkHeight ? `${inkHeight}px` : 'auto',
          border: '0',
        },
      }
    : null;
  if (embedded) notes.push(s.handwritingEmbedded);

  const content: Content = {
    accent,
    onAccent: textColorOn(accent),
    font: FONTS[options.font],
    name,
    jobTitle: options.jobTitle.trim(),
    company,
    detail: options.detail.trim(),
    contacts,
    address: options.address.trim(),
    socials,
    socialStyle: options.socialStyle,
    button,
    note: options.disclaimer.trim() === '' ? [] : options.disclaimer.trim().split(/\r\n|\r|\n/u),
    photo: inPhoto,
    logo: inLogo,
    initials: options.monogram ? initialsOf(name || company) : '',
    pictureSize: size,
    round,
    handwriting,
    banner:
      bannerImage && bannerLink
        ? { tag: 'a', attrs: { href: bannerLink }, children: [bannerImage] }
        : bannerImage,
  };

  const root = arrange(options.layout, content);
  const length = toHtml(root).length;
  if (length > GMAIL_LIMIT) {
    const withoutPicture = length - (embedded?.src.length ?? 0);
    warnings.push(
      embedded && withoutPicture <= GMAIL_LIMIT
        ? s.handwritingTooLong(length, GMAIL_LIMIT)
        : s.tooLong(length, GMAIL_LIMIT),
    );
  }
  return {
    root,
    plain: plainText(content),
    warnings,
    notes,
    photo,
    pictures: Boolean(inPhoto || inLogo || banner || hostedInk),
  };
}

/** The details one to a line, in the order the templates show them. */
function plainText(content: Content): string {
  const blocks = [
    [
      content.name,
      [content.jobTitle, content.company].filter(Boolean).join(' | '),
      content.detail,
      ...content.contacts.map((contact) => code`${contact.letter} ${contact.value}`),
      content.address,
    ],
    content.socials.map((social) => code`${social.label}: ${social.href}`),
    content.button ? [code`${content.button.text}: ${content.button.href}`] : [],
    content.note.map((line) => line.trimEnd()),
  ];
  return blocks
    .map((block, index) => (index < 3 ? block.filter(Boolean) : block).join('\n'))
    .filter(Boolean)
    .join('\n\n');
}
