/**
 * Reads a signature someone already has, as HTML or plain text, and works out the answers to this
 * tool's form: the name, the contact details, the links, the image and the accent color. The
 * layout is not kept; the form rebuilds it.
 *
 * Parsing HTML with DOMParser is inert: nothing in the parsed document is fetched or run, and none
 * of its markup is reused. Only text and addresses are taken, and each goes through the same
 * checks as a typed answer.
 */
import { code } from '@/lib/strings';
import { initialsOf, isEmail, webUrl } from './logic';
import type { Options } from './options';
import { s } from './strings';

/** The longest paste that is read. A signature is a few kilobytes; Outlook's can reach 100. */
export const MAX_IMPORT = 300_000;

export type Imported = {
  /** Answers for the form. Every text answer is present, empty when nothing was found for it. */
  values: Partial<Options>;
  /** How many text answers were found. */
  found: number;
};

type Network = 'linkedin' | 'x' | 'github' | 'instagram' | 'facebook' | 'youtube';

const NETWORK_HOSTS: readonly (readonly [Network, RegExp])[] = [
  ['linkedin', /(^|\.)(linkedin\.com|lnkd\.in)$/u],
  ['x', /(^|\.)(x\.com|twitter\.com)$/u],
  ['github', /(^|\.)github\.com$/u],
  ['instagram', /(^|\.)instagram\.com$/u],
  ['facebook', /(^|\.)(facebook\.com|fb\.com|fb\.me)$/u],
  ['youtube', /(^|\.)(youtube\.com|youtu\.be)$/u],
];

const BLANK = {
  name: '',
  jobTitle: '',
  company: '',
  phone: '',
  mobile: '',
  email: '',
  website: '',
  address: '',
  photoUrl: '',
  logoUrl: '',
  signatureUrl: '',
  linkedin: '',
  x: '',
  github: '',
  instagram: '',
  facebook: '',
  youtube: '',
  disclaimer: '',
} satisfies Partial<Options>;

type TextKey = keyof typeof BLANK;

const SKIPPED = new Set(['script', 'style', 'head', 'title', 'noscript', 'template', 'svg']);
const BLOCKS = new Set([
  'address',
  'blockquote',
  'br',
  'div',
  'dd',
  'dt',
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  'hr',
  'li',
  'p',
  'pre',
  'table',
  'td',
  'th',
  'tr',
]);

const MOBILE_LABELS = ['m', 'mob', 'mobil', 'mobile', 'c', 'cell', 'cellphone', 'handy'];
const PHONE_LABELS = [
  't',
  'tel',
  'tél',
  'telephone',
  'telefon',
  'fon',
  'p',
  'ph',
  'phone',
  'o',
  'office',
  'd',
  'direct',
  'main',
  'work',
  'f',
  'fax',
];
const EMAIL_LABELS = ['e', 'email', 'mail'];
const WEB_LABELS = ['w', 'web', 'website', 'url', 'site'];

/** Things that sit between two details on one line: "Title | Company", "T 1 • M 2". */
const SEPARATOR = /\s+[|•·‧∙]\s+|\s*[|•·]\s*(?=[A-Za-z]{1,9}[:.]?\s)/u;
/** Two labelled details with only a space between them: "P: 212 555 0111 M: 917 555 0122". */
const LABEL_BREAK = new RegExp(
  code`\\s+(?=(?:${[...PHONE_LABELS, ...MOBILE_LABELS].join('|')})\\s*[:.]{1,2}\\s*[+(\\d])|\\s+(?=(?:${[...EMAIL_LABELS, ...WEB_LABELS].join('|')})\\s*:\\s*\\S)`,
  'iu',
);
const LABEL = /^(\p{L}{1,9}(?:-\p{L}{1,6})?)\s*[:.]{0,2}\s+/u;
const PHONE = /^\+?[\d(][\d\s().\-/]{5,}\d(?:\s*(?:x|ext\.?)\s*\d{1,6})?$/iu;
const NOTE = /confidential|intended (?:solely |only )?for|privileged|disclaimer|recipient/iu;
const SERIF = /georgia|times|garamond|palatino|cambria|baskerville|(?<!sans-)\bserif\b/iu;
/** Lines a mail app or a signature builder adds, which are no part of the person's details. */
const FOOTER = /^(?:sent from my|get outlook for|unsubscribe\b|create your own|get your own)/iu;
const PRONOUNS =
  /^\(?(?:pronouns\s*:?\s*)?(?:she|he|they|ze|xe)\s*\/\s*\p{L}+(?:\s*\/\s*\p{L}+)?\)?$/iu;
const SIGN_OFF =
  /^(?:(?:best|kind|warm)(?:est)?\s+(?:regards|wishes)|regards|best|thanks|many thanks|thank you|thanks\s*(?:and|&)\s*regards|cheers|sincerely|yours\s+(?:sincerely|truly|faithfully)|mit freundlichen gr(?:ü|ue)(?:ß|ss)en|cordialement|saludos)\s*[,.!]?$/iu;
/** A tag as HTML writes one. `<jane@example.com>` and `<https://…>` in plain text are not tags. */
const TAG = /<(?:!--|!doctype\b|\/?[a-z][a-z0-9]*(?::[a-z0-9]+)?(?:\s[^<>]*)?\/?>)/iu;
const MAP_HOST = /(^|\.)(maps\.google\.[a-z.]+|goo\.gl|maps\.apple\.com)$/u;

/** One line of text, without the invisible characters and odd hyphens mail apps leave in. */
const clean = (text: string): string =>
  text
    .replace(/[​-‍⁠﻿­]/gu, '')
    .replace(/[‐-‒]/gu, '-')
    .replace(/\s+/gu, ' ')
    .trim();
const cut = (text: string, length: number): string => text.slice(0, length).trim();
const hasContent = (text: string): boolean => /[\p{L}\p{N}]/u.test(text);

/** A web address that fits, shortened to its page or its site, never cut mid-way. */
function fit(url: string, length: number): string {
  if (url.length <= length) return url;
  const parsed = new URL(url);
  const page = parsed.origin + parsed.pathname;
  return page.length <= length ? page : code`${parsed.origin}/`;
}

function parse(html: string): Document {
  if (typeof DOMParser === 'undefined') throw new Error('Reading a signature needs a DOM.');
  return new DOMParser().parseFromString(html, 'text/html');
}

/** Whether an element is a link to a social profile: its label is a badge or a network's name. */
function socialLink(element: Element): boolean {
  if (element.localName !== 'a') return false;
  const url = webUrl(element.getAttribute('href') ?? '');
  return url !== null && network(url) !== null;
}

/** The text of the document as the lines a reader would see, without its social links. */
function visibleLines(root: Element): string[] {
  const lines: string[] = [];
  let current = '';
  const flush = () => {
    const line = clean(current);
    if (line !== '') lines.push(line);
    current = '';
  };
  const walk = (node: Node) => {
    if (node.nodeType === 3) {
      current += node.nodeValue ?? '';
      return;
    }
    if (node.nodeType !== 1) return;
    const tag = (node as Element).localName;
    if (SKIPPED.has(tag) || socialLink(node as Element)) return;
    const block = BLOCKS.has(tag);
    if (block) flush();
    for (const child of Array.from(node.childNodes)) walk(child);
    if (block) flush();
  };
  walk(root);
  flush();
  return lines;
}

function hexColor(value: string): string | null {
  const text = value.trim().toLowerCase();
  const short = /^#([0-9a-f])([0-9a-f])([0-9a-f])$/u.exec(text);
  if (short) return code`#${short[1]}${short[1]}${short[2]}${short[2]}${short[3]}${short[3]}`;
  if (/^#[0-9a-f]{6}$/u.test(text)) return text;
  const rgb = /^rgba?\(\s*(\d{1,3})(?:\s*,\s*|\s+)(\d{1,3})(?:\s*,\s*|\s+)(\d{1,3})/u.exec(text);
  if (!rgb) return null;
  const parts = [rgb[1], rgb[2], rgb[3]].map((part) => Math.min(255, Number(part)));
  return code`#${parts.map((part) => part.toString(16).padStart(2, '0')).join('')}`;
}

/** Whether a color has a hue, as opposed to the blacks and greys text is set in. */
function hasHue(hex: string): boolean {
  const value = Number.parseInt(hex.slice(1), 16);
  const channels = [(value >> 16) & 255, (value >> 8) & 255, value & 255];
  return Math.max(...channels) - Math.min(...channels) >= 40;
}

/** The first color with a hue that the signature uses, and whether its type is a serif. */
function readStyle(root: Element): { accent: string | null; serif: boolean | null } {
  let accent: string | null = null;
  let serif: boolean | null = null;
  for (const element of [root, ...Array.from(root.querySelectorAll('*'))]) {
    const style = element.getAttribute('style') ?? '';
    const colors = [
      ...Array.from(
        style.matchAll(/(?:^|;)\s*(?:background-color|background|color)\s*:\s*([^;]+)/giu),
        (match) => match[1] ?? '',
      ),
      element.getAttribute('color') ?? '',
      element.getAttribute('bgcolor') ?? '',
    ];
    for (const color of colors) {
      const hex = hexColor(color);
      if (accent === null && hex && hasHue(hex)) accent = hex;
    }
    const family =
      /(?:^|;)\s*font-family\s*:\s*([^;]+)/iu.exec(style)?.[1] ?? element.getAttribute('face');
    if (serif === null && family) serif = SERIF.test(family);
  }
  return { accent, serif };
}

function network(href: string): Network | null {
  let host: string;
  try {
    host = new URL(href).hostname.toLowerCase();
  } catch {
    return null;
  }
  return NETWORK_HOSTS.find(([, pattern]) => pattern.test(host))?.[0] ?? null;
}

/** A length in pixels from an attribute or a style value, or null. */
function pixels(value: string | null | undefined): number | null {
  const match = /^(\d+(?:\.\d+)?)(?:\s*px)?$/iu.exec((value ?? '').trim());
  return match ? Number(match[1]) : null;
}

/** Where a link really goes, when a mail filter or a search page has wrapped it. */
function unwrapped(url: string): string | null {
  const parsed = new URL(url);
  const host = parsed.hostname.toLowerCase();
  const wrapper =
    host.endsWith('safelinks.protection.outlook.com') ||
    (/(^|\.)google\.[a-z.]+$/u.test(host) && parsed.pathname === '/url');
  if (!wrapper) return url;
  return webUrl(parsed.searchParams.get('url') ?? parsed.searchParams.get('q') ?? '');
}

function isMap(url: string): boolean {
  const parsed = new URL(url);
  const host = parsed.hostname.toLowerCase();
  return (
    MAP_HOST.test(host) ||
    (/(^|\.)(google\.[a-z.]+|bing\.com)$/u.test(host) && parsed.pathname.startsWith('/maps'))
  );
}

const styleValue = (style: string, property: string): string | undefined =>
  new RegExp(code`(?:^|;)\\s*${property}\\s*:\\s*([^;]+)`, 'iu').exec(style)?.[1];

/**
 * The form's answers for a pasted signature. Throws nothing for odd input: what cannot be
 * recognized is left out, and `found` says how much was.
 */
export function readSignature(input: string, parseHtml: (html: string) => Document = parse) {
  const values: Partial<Options> & Record<TextKey, string> = { ...BLANK };
  const source = input.slice(0, MAX_IMPORT);
  const set = (key: TextKey, value: string, length = 120) => {
    if (values[key] === '' && value.trim() !== '') values[key] = cut(value, length);
  };
  const linkTexts = new Set<string>();
  const dialled: string[] = [];
  let lines: string[];

  if (TAG.test(source)) {
    const root = parseHtml(source).body;
    lines = visibleLines(root);

    let wordy = false;
    // The site is the link that reads as an address; a linked logo or banner is the last resort.
    const sites: { url: string; rank: number }[] = [];
    for (const anchor of Array.from(root.querySelectorAll('a[href]'))) {
      const href = (anchor.getAttribute('href') ?? '').trim();
      const label = clean(anchor.textContent ?? '');
      if (/^mailto:/iu.test(href)) {
        let address = href.slice(7);
        try {
          address = decodeURIComponent(address);
        } catch {
          // Keep the address as written.
        }
        address = clean(address.split(/[?#]/u)[0] ?? '');
        if (isEmail(address)) set('email', address);
        continue;
      }
      if (/^tel:/iu.test(href)) {
        if (PHONE.test(label)) dialled.push(label);
        continue;
      }
      if (!/^https?:/iu.test(href)) continue;
      const direct = webUrl(href);
      const url = direct ? unwrapped(direct) : null;
      if (!url) continue;
      const site = network(url);
      if (site) {
        if (values[site] === '') {
          set(site, fit(url, 500), 500);
          if (label.length > 3) wordy = true;
        }
        if (label !== '') linkTexts.add(label.toLowerCase());
      } else if (!isMap(url)) {
        const named = label !== '' && !/\s/u.test(label) && webUrl(label) !== null;
        sites.push({ url, rank: named ? 0 : label !== '' ? 1 : 2 });
      }
    }
    const best = Math.min(...sites.map((site) => site.rank));
    set('website', fit(sites.find((site) => site.rank === best)?.url ?? '', 120));
    if (NETWORK_HOSTS.some(([key]) => values[key] !== '')) {
      values.socialStyle = wordy ? 'text' : 'badges';
    }

    for (const image of Array.from(root.querySelectorAll('img[src]'))) {
      const address = webUrl(image.getAttribute('src') ?? '', true);
      const style = image.getAttribute('style') ?? '';
      const width = pixels(image.getAttribute('width')) ?? pixels(styleValue(style, 'width'));
      const height = pixels(image.getAttribute('height')) ?? pixels(styleValue(style, 'height'));
      // Small pictures are the icons of contact rows and social links, a tracking pixel is
      // smaller still, and a wide strip is a banner.
      if (!address || address.length > 500) continue;
      // This tool's own signature image, known by its description.
      if (image.getAttribute('alt') === s.handwriting) {
        values.signatureUrl = address;
        if (width !== null)
          values.signatureWidth = Math.min(280, Math.max(80, Math.round(width / 4) * 4));
        continue;
      }
      if (Math.min(width ?? Infinity, height ?? Infinity) < 32) continue;
      if (width !== null && width > 320 && (height === null || width / height > 3)) continue;
      const link = image.closest('a[href]')?.getAttribute('href') ?? '';
      if (/^https?:/iu.test(link) && network(link)) continue;
      // A height left to the picture is how a logo is written: its shape is its own.
      if (/^auto$/iu.test((styleValue(style, 'height') ?? '').trim())) {
        if (values.logoUrl !== '') continue;
        values.logoUrl = address;
        if (width !== null)
          values.logoWidth = Math.min(240, Math.max(40, Math.round(width / 4) * 4));
        continue;
      }
      if (values.photoUrl !== '') continue;
      values.photoUrl = address;
      const side = width ?? height;
      if (side !== null) values.photoSize = Math.min(160, Math.max(40, Math.round(side / 4) * 4));
      const radius = styleValue(style, 'border-radius') ?? '';
      const round = radius.includes('%')
        ? Number.parseFloat(radius) >= 40
        : side !== null && (pixels(radius) ?? 0) >= side / 2 - 1;
      values.photoShape = round ? 'circle' : 'square';
      const cell = image.closest('td');
      values.layout =
        cell?.parentElement && cell.parentElement.querySelectorAll(':scope > td').length > 1
          ? 'side'
          : 'stacked';
    }

    const { accent, serif } = readStyle(root);
    if (accent) values.accent = accent;
    if (serif !== null) values.font = serif ? 'serif' : 'sans';
  } else {
    // Plain text writes addresses as "Name <name@example.com>" and "site<https://site>".
    lines = source
      .replace(/<(?:mailto:)?([^<>\s]+)>/giu, '\n$1\n')
      .split(/\r?\n/u)
      .map(clean)
      .filter((line) => line !== '');
  }

  const free: { text: string; line: number }[] = [];
  lines.forEach((line, index) => {
    if (line.length > 160 || NOTE.test(line)) {
      values.disclaimer = cut(values.disclaimer ? `${values.disclaimer} ${line}` : line, 600);
      return;
    }
    const parts = line
      .split(SEPARATOR)
      .flatMap((part) => part.split(LABEL_BREAK))
      .map(clean);
    for (const whole of parts) {
      if (!hasContent(whole) || linkTexts.has(whole.toLowerCase())) continue;
      if (FOOTER.test(whole) || PRONOUNS.test(whole)) continue;
      const labelled = LABEL.exec(whole);
      const label = (labelled?.[1] ?? '').toLowerCase().replace('-', '');
      const rest = labelled ? whole.slice(labelled[0].length).trim() : whole;

      const mail = /[^\s@<>"()]+@[^\s@<>"()]+\.[^\s@<>"()]+/u.exec(whole)?.[0] ?? '';
      if (mail !== '' && isEmail(mail) && (mail === whole || EMAIL_LABELS.includes(label))) {
        set('email', mail);
        continue;
      }
      const mobile = MOBILE_LABELS.includes(label);
      const number = PHONE.test(whole)
        ? whole
        : (mobile || PHONE_LABELS.includes(label)) && PHONE.test(rest)
          ? rest
          : '';
      if (number !== '') {
        if (mobile) set('mobile', number);
        else if (label === 'f' || label === 'fax') continue;
        else if (values.phone === '') set('phone', number);
        else set('mobile', number);
        continue;
      }
      const labelledLink =
        labelled !== null && (WEB_LABELS.includes(label) || network(webUrl(rest) ?? '') !== null);
      const address = labelledLink ? rest : whole;
      if (!/\s/u.test(address) && /^[^@]+\.[a-z]{2,}(?:[/?#].*)?$/iu.test(address)) {
        const url = webUrl(address);
        if (url) {
          const site = network(url);
          if (site) set(site, fit(url, 500), 500);
          else set('website', fit(url, 120));
          continue;
        }
      }
      // Numbers that are links to dial are picked up below; what is left of the line is not text.
      const undialled = dialled.reduce((text, dial) => text.split(dial).join(''), whole);
      if (!hasContent(undialled)) continue;
      const text = whole.replace(/^(?:a|addr|address)\s*[:.]\s*/iu, '');
      if (!free.some((entry) => entry.text === text)) free.push({ text, line: index });
    }
  });
  for (const dial of dialled) {
    if (dial === values.phone || dial === values.mobile) continue;
    if (values.phone === '') set('phone', dial);
    else set('mobile', dial);
  }

  // What is left reads top to bottom as a card does: name, role, company, then the address.
  while (free.length > 1 && SIGN_OFF.test(free[0]?.text ?? '')) free.shift();
  // Initials on a block of color, as this tool draws them, come before the name they stand for.
  const lead = free[0]?.text ?? '';
  if (/^\p{Lu}{1,2}$/u.test(lead) && initialsOf(free[1]?.text ?? '') === lead) free.shift();
  const isPlace = (text: string) =>
    /\d/u.test(text) && (text.includes(',') || /\b\d{4,}\b/u.test(text));
  set('name', free[0]?.text ?? '');
  let addressOpen = false;
  for (let index = 1; index < free.length; index += 1) {
    const entry = free[index];
    if (!entry) continue;
    const { text, line } = entry;
    const next = free[index + 1];
    const place = isPlace(text);
    const wasOpen = addressOpen;
    addressOpen = false;
    if (!place && values.jobTitle === '' && values.company === '') {
      // "Title, Company" is one line of two; "Title, Department" has the company on the next.
      const companyFollows = next !== undefined && next.line - line <= 1 && !isPlace(next.text);
      const split =
        /^(.{2,}?)\s+(?:at|@)\s+(.{2,})$/u.exec(text) ??
        (companyFollows ? null : /^(.{2,}?)(?:,\s+|\s+(?:-|–|—)\s+)(.{2,})$/u.exec(text));
      set('jobTitle', split?.[1] ?? text);
      set('company', split?.[2] ?? '');
    } else if (!place && values.company === '') {
      if (values.jobTitle !== '' && next?.line === line && !isPlace(next.text)) {
        // "Department | Company" under a title of its own.
        values.jobTitle = cut(`${values.jobTitle}, ${text}`, 120);
        set('company', next.text);
        index += 1;
      } else {
        set('company', text);
      }
    } else if (/\d/u.test(text) || (wasOpen && text.includes(','))) {
      values.address = cut(values.address ? `${values.address}, ${text}` : text, 200);
      addressOpen = true;
    }
  }

  const found = (Object.keys(BLANK) as TextKey[]).filter((key) => values[key] !== '').length;
  return { values, found } satisfies Imported;
}
