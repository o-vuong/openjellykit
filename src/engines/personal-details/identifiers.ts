/** Numbers and codes that stand for a person: those with a shape, and those with a label. */
import { mod97 } from '@/engines/check-digits';
import type { Kind, Match } from './kinds';

const ALNUM = /[A-Za-z0-9]/;
const free = (text: string, start: number, end: number) =>
  !ALNUM.test(text[start - 1] ?? '') && !ALNUM.test(text[end] ?? '');
const digitsIn = (value: string) => value.replace(/\D/g, '').length;

/* ---------------------------------------------------------------- shape */

const SSN =
  /(\d{3}|[xX*•#]{3})([- \u2010-\u2015])(?:\d{2}|[xX*•#]{2})\2\d{4}(?:-?[A-Z]\d?(?![A-Za-z0-9]))?/g;
const EIN = /\d{2}-\d{7}/g;
const MBI =
  /[1-9][AC-HJKMNP-RT-Y][0-9AC-HJKMNP-RT-Y]\d[- ]?[AC-HJKMNP-RT-Y][0-9AC-HJKMNP-RT-Y]\d[- ]?[AC-HJKMNP-RT-Y]{2}\d{2}/g;
const IBAN = /[A-Z]{2}\d{2}(?: ?[A-Z0-9]{4}){2,7}(?: ?[A-Z0-9]{1,3})?/g;
const DEA = /[A-Z][A-Z9]\d{7}/g;
const VIN = /[A-HJ-NPR-Z0-9]{17}/g;
const MAC = /[0-9A-Fa-f]{2}([:-])(?:[0-9A-Fa-f]{2}\1){4}[0-9A-Fa-f]{2}/g;
const UDI = /\(01\)\s?\d{14}(?:\s?\(\d{2,3}\)\s?[A-Za-z0-9-]{1,20}){0,5}/g;
const UUID = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi;
const HANDLE = /@[A-Za-z0-9_](?:[A-Za-z0-9_.]{0,28}[A-Za-z0-9_])/g;
const TOKENS =
  /(?:AKIA|ASIA)[A-Z0-9]{16}|gh[pousr]_[A-Za-z0-9]{36,255}|xox[abprs]-[A-Za-z0-9-]{10,200}|sk-[A-Za-z0-9_-]{20,200}|eyJ[A-Za-z0-9_-]{8,4000}\.[A-Za-z0-9_-]{8,8000}\.[A-Za-z0-9_-]{8,2000}/g;
const PRIVATE_KEY = /-----BEGIN [A-Z ]{0,30}PRIVATE KEY-----/g;
const SCHEME_URL = /(?:https?|ftps?|sftp):\/\/[^\s<>"'`]+|www\.[^\s<>"'`]+/gi;
const BARE_URL =
  /[A-Za-z0-9-]{1,63}(?:\.[A-Za-z0-9-]{1,63}){0,3}\.(?:com|org|net|edu|gov|mil|io|info|health|care|clinic|co|us|uk|ca|me|app|dev)(?![A-Za-z0-9-]|\.[A-Za-z0-9])(?:[/?#][^\s<>"'`]*)?/gi;
const PHOTO = /[\w()-]{1,100}\.(?:jpe?g|png|heic|heif|gif|bmp|tiff?|webp|dcm|dicom)(?![\w])/gi;
const LONG_NUMBER = /[A-Z]{0,4}-?\d{6,30}(?:-\d{1,12}){0,3}/g;

/** The ninth character of a VIN checks the rest (49 CFR part 565). */
export function vinValid(vin: string): boolean {
  if (!/\d/.test(vin) || !/[A-Z]/.test(vin)) return false;
  const letters = 'ABCDEFGH JKLMN P R STUVWXYZ';
  const values = '12345678 12345 7 9 23456789';
  const weights = [8, 7, 6, 5, 4, 3, 2, 10, 0, 9, 8, 7, 6, 5, 4, 3, 2];
  let sum = 0;
  for (let i = 0; i < 17; i++) {
    const ch = vin[i] ?? '';
    const value = /\d/.test(ch) ? Number(ch) : Number(values[letters.indexOf(ch)]);
    sum += value * (weights[i] ?? 0);
  }
  const check = sum % 11;
  return vin[8] === (check === 10 ? 'X' : String(check));
}

export function deaValid(value: string): boolean {
  const d = value.slice(2).split('').map(Number);
  const at = (i: number) => d[i] ?? 0;
  return (at(0) + at(2) + at(4) + 2 * (at(1) + at(3) + at(5))) % 10 === at(6);
}

function ibanValid(value: string): boolean {
  const compact = value.replace(/ /g, '');
  return (
    compact.length >= 15 &&
    compact.length <= 34 &&
    mod97(compact.slice(4) + compact.slice(0, 4)) === 1
  );
}

/** Every free-standing match of a pattern, tried again one character on when it is refused. */
function shaped(
  text: string,
  pattern: RegExp,
  kind: Kind,
  accept: (value: string, start: number) => boolean = () => true,
): Match[] {
  const found: Match[] = [];
  pattern.lastIndex = 0;
  for (let m = pattern.exec(text); m; m = pattern.exec(text)) {
    const end = m.index + m[0].length;
    if (free(text, m.index, end) && accept(m[0], m.index)) {
      found.push({ start: m.index, end, kind });
    } else pattern.lastIndex = m.index + 1;
  }
  return found;
}

export function findSsns(text: string): Match[] {
  const found = shaped(text, SSN, 'ssn', (value, start) => {
    const end = start + value.length;
    // Not the middle of a longer run of groups.
    // With spaces alone between them, more groups after make it some other number.
    const more = value[3] === ' ' ? /^[- ]?\d/ : /^-?\d/;
    return !/[-\d]/.test(text[start - 1] ?? '') && !more.test(text.slice(end, end + 2));
  });
  // The IRS gives out numbers that begin with 9 in the same shape.
  return found.map((m) => (text[m.start] === '9' ? { ...m, kind: 'taxId' } : m));
}

export function findUrls(text: string): Match[] {
  const found: Match[] = [];
  for (const m of text.matchAll(SCHEME_URL)) {
    if (ALNUM.test(text[m.index - 1] ?? '')) continue;
    let end = m.index + m[0].length;
    while (end > m.index && /[.,;:!?)\]}]/.test(text[end - 1] ?? '')) end--;
    found.push({ start: m.index, end, kind: 'url' });
  }
  // Every one of these holds a dot, so text without one is not looked at twice.
  if (!text.includes('.')) return found;
  for (const m of text.matchAll(BARE_URL)) {
    if (/[@.\w-]/.test(text[m.index - 1] ?? '')) continue;
    let end = m.index + m[0].length;
    while (/[.,;:!?)\]}]/.test(text[end - 1] ?? '')) end--;
    found.push({ start: m.index, end, kind: 'url' });
  }
  return found;
}

/* ---------------------------------------------------------------- label */

type Rule = {
  kind: Kind;
  /** Words that name the number by themselves: "MRN 48213". */
  bare?: string;
  /** Words that only do so with "number", "ID", "#" or a colon: "account 2024" is not one. */
  named?: string;
  /** Fewest digits the value holds. Default 3. */
  digits?: number;
  /** The value is any run without spaces. Needs a colon, an equals sign or "is". */
  free?: boolean;
};

const RULES: readonly Rule[] = [
  {
    kind: 'ssn',
    bare: 'ssn|ss ?#|social security(?: number| no\\.?| #)?|soc\\.? sec\\.?(?: no\\.?| #)?',
  },
  {
    kind: 'taxId',
    bare: 'f?ein|itin|tax ?id(?:entification)?|taxpayer id(?:entification)?',
    named: 'tin|vat|tax',
  },
  {
    kind: 'record',
    bare: 'mrn|m\\.r\\.n\\.|med(?:ical)? rec(?:ord)?s?|patient id|pt id|accession|csn|nhs',
    named:
      'medical|record|chart|patient|pt|hospital|encounter|visit|admission|specimen|unit|ehr|emr|prescription|rx|lab|account ?/ ?mrn',
  },
  {
    kind: 'plan',
    bare: 'mbi|hicn|medicare|medicaid|medi-cal|member id|subscriber id|beneficiary id|policy number|group number',
    named:
      'member(?:ship)?|subscriber|beneficiary|insured|policy(?:holder)?|group|grp|health plan|plan|insurance|payer|claim|coverage|rx ?bin|bin|pcn|rx ?grp',
  },
  {
    kind: 'account',
    bare: 'acct|iban|routing number|bank account|account number|sort code',
    named:
      'account|a/c|routing|aba|swift|bic|invoice|loan|customer|client|billing|transaction|checking|savings|guarantor',
  },
  {
    kind: 'license',
    bare: "npi|dea|passport|driver'?s? licen[sc]e",
    named: 'licen[sc]e|lic|dl|certificate|cert|permit|registration|credential|state|visa|alien',
  },
  {
    kind: 'vehicle',
    bare: 'vin|licen[sc]e plate|number plate|plate number',
    named: 'plate|vehicle|tag',
    digits: 2,
  },
  {
    kind: 'device',
    bare: 's/n|serial number|serial no\\.?|imei|imsi|iccid|udi|meid|device id',
    named: 'serial|sn|device|model|lot|implant|pacemaker|pump|lead|asset|mac(?: address)?',
  },
  {
    kind: 'biometric',
    named:
      'fingerprint|retinal?|iris|voice ?print|face ?(?:print|id)|palm ?print|biometric|dna|genetic|genome',
    digits: 1,
  },
  {
    kind: 'otherId',
    bare: 'employee id|student id|badge number|case number|aadhaar|nino|national insurance number',
    named:
      'case|file|reference|ref|confirmation|ticket|booking|badge|employee|student|staff|participant|subject|study|trial|enrol?lment|inmate|docket|barcode|sample|tracking|order|sin|id|identifier|identification|unique',
  },
  {
    kind: 'username',
    free: true,
    named:
      'user ?name|user ?id|user|login|screen ?name|handle|skype|instagram|twitter|facebook|snapchat|telegram|whatsapp',
  },
  {
    kind: 'secret',
    free: true,
    named:
      'password|passwd|pwd|passcode|passphrase|pin|api[ _-]?key|secret|access[ _-]?(?:key|token)|auth[ _-]?token|bearer|security (?:code|answer)|cvv2?|cvc',
  },
];

const QUALIFIER =
  '(?:number|num|no|nr|nbr|ids?|identifier|code|template|hash|scan)(?![A-Za-z])\\.?';
const JOIN = '(?:\\s{0,12}(?:is|was)\\s{1,3}|\\s{0,12}[:=#-]{0,2}\\s{0,12}#?)';
const LAST_FOUR = '(?:\\s?\\(?(?:last|ending)(?: in)?(?: (?:four|4))?(?: digits)?\\)?)?';
const VALUE = /[A-Za-z0-9*•#][\w*•/.-]{1,39}/y;
const FREE_VALUE = /[^\s,;"'<>]{2,200}/y;
/** The rest of a number written in groups: "1EG4 TE5 MK73". */
const GROUP = / (?=[A-Z0-9-]{0,5}\d)[A-Z0-9-]{2,6}(?![\w])/y;

function labelled(rule: Rule): RegExp {
  const parts: string[] = [];
  if (rule.bare) {
    parts.push(`(?:${rule.bare})(?:\\s?${QUALIFIER}|\\s?#)?${LAST_FOUR}${JOIN}`);
  }
  if (rule.named && rule.free) {
    parts.push(`(?:${rule.named})(?:\\s{0,3}[:=]\\s{0,3}|\\s(?:is|was)[: ]\\s{0,3})`);
  } else if (rule.named) {
    parts.push(`(?:${rule.named})(?:\\s?${QUALIFIER}${JOIN}|(?:\\s?[#:=]){1,3}\\s{0,12})`);
  }
  return new RegExp(`(?:${parts.join('|')})`, 'gi');
}

const LABELLED = RULES.map((rule) => ({ rule, pattern: labelled(rule) }));

export function findLabelled(text: string, kinds: ReadonlySet<Kind>): Match[] {
  const found: Match[] = [];
  for (const { rule, pattern } of LABELLED) {
    if (!kinds.has(rule.kind)) continue;
    for (const m of text.matchAll(pattern)) {
      const before = text[m.index - 1] ?? '';
      if (ALNUM.test(before) || before === '/') continue;
      const start = m.index + m[0].length;
      const value = rule.free ? FREE_VALUE : VALUE;
      value.lastIndex = start;
      const hit = value.exec(text);
      if (!hit) continue;
      let end = start + hit[0].length;
      if (!rule.free) {
        // "MRN48213": the label may touch its number, but "canceled" is not "can" + "celed".
        if (/[A-Za-z]$/.test(m[0]) && !/^[\d#*•]/.test(hit[0])) continue;
        // Short first groups go on; a long number is whole already.
        for (let groups = 0; groups < 4 && hit[0].length <= 5; groups++) {
          GROUP.lastIndex = end;
          const more = GROUP.exec(text);
          if (!more) break;
          end += more[0].length;
        }
      }
      while (end > start && /[./-]/.test(text[end - 1] ?? '')) end--;
      if (!rule.free && digitsIn(text.slice(start, end)) < (rule.digits ?? 3)) continue;
      found.push({ start, end, kind: rule.kind });
    }
  }
  return found;
}

/** "the card ending 4242": the last four digits are part of the number, and count as it. */
const CARD_END =
  /\b(?:card|visa|mastercard|amex|american express|discover|debit|credit)\b[^.\n]{0,20}?\bending(?:\s(?:in|with))?:?\s{1,3}(\d{4})(?!\d)/gi;

function findCardEnds(text: string): Match[] {
  return [...text.matchAll(CARD_END)].map((m) => {
    const end = m.index + m[0].length;
    return { start: end - 4, end, kind: 'card' };
  });
}

function findPrivateKeys(text: string): Match[] {
  const found: Match[] = [];
  let from = 0;
  for (const m of text.matchAll(PRIVATE_KEY)) {
    if (m.index < from) continue;
    const close = text.indexOf('-----END', m.index);
    const after = close < 0 ? -1 : text.indexOf('-----', close + 8);
    const end = after < 0 ? text.length : after + 5;
    found.push({ start: m.index, end, kind: 'secret' });
    from = end;
  }
  return found;
}

/** Everything in this file, for the kinds asked for. */
export function findIdentifiers(text: string, kinds: ReadonlySet<Kind>): Match[] {
  const want = (kind: Kind, find: () => Match[]) => (kinds.has(kind) ? find() : []);
  return [
    ...(kinds.has('ssn') || kinds.has('taxId')
      ? findSsns(text).filter((m) => kinds.has(m.kind))
      : []),
    ...want('taxId', () => shaped(text, EIN, 'taxId', (_v, at) => text[at - 1] !== '-')),
    ...want('plan', () => shaped(text, MBI, 'plan')),
    ...want('account', () => shaped(text, IBAN, 'account', ibanValid)),
    ...want('license', () => shaped(text, DEA, 'license', deaValid)),
    ...want('vehicle', () => shaped(text, VIN, 'vehicle', vinValid)),
    ...want('device', () => [...shaped(text, MAC, 'device'), ...shaped(text, UDI, 'device')]),
    ...want('card', () => findCardEnds(text)),
    ...want('url', () => findUrls(text)),
    ...want('username', () =>
      shaped(text, HANDLE, 'username', (_value, at) => !/[@.\w]/.test(text[at - 1] ?? '')),
    ),
    ...want('secret', () => [...shaped(text, TOKENS, 'secret'), ...findPrivateKeys(text)]),
    ...want('photo', () => shaped(text, PHOTO, 'photo')),
    ...findLabelled(text, kinds),
  ];
}

/**
 * Long numbers and codes that nothing names. Safe Harbor's last category is any unique number, so
 * in health text whatever is still there after the rest was looked for goes as well.
 */
export function findUnnamed(text: string): Match[] {
  return [
    ...shaped(text, UUID, 'otherId'),
    ...shaped(text, LONG_NUMBER, 'otherId', (_value, at) => !/[.,]/.test(text[at - 1] ?? '')),
  ];
}
