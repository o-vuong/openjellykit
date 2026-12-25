/**
 * People's names. Nothing in a name's letters says that it is one, so three things are looked at:
 * what stands before it ("Patient:", "Dr.", "Dear"), whether it is on a list of common names, and
 * whether the same word was already found to be a name elsewhere in the text.
 */
import { code } from '@/lib/strings';
import type { Match } from './kinds';
import {
  EPONYM_NEXT,
  GIVEN,
  GIVEN_OR_WORD,
  NOT_NAMES,
  SURNAME_OR_WORD,
  SURNAMES,
  US_STATES,
} from './words';

const LETTERS = "[\\p{L}\\p{M}'’-]";
const PARTICLE =
  '(?:de la|de los|de|del|della|di|da|dos|das|la|le|van der|van den|van|von|der|bin|ibn|al|el|ter|ten|st\\.?)';
const CAP = `\\p{Lu}${LETTERS}{1,40}`;
/** One to four parts: words with a capital, initials, and particles between them. */
const PERSON = `(?:\\p{Lu}\\.[ ]?){0,3}${CAP}(?:,?[ ](?:${PARTICLE}[ ])?(?:${CAP}|\\p{Lu}\\b\\.?)){0,3}`;

const TITLES = code`(?:Mr|Mrs|Ms|Miss|Mx|Dr|Prof|Professor|Doctor|Rev|Reverend|Fr|Rabbi|Imam|Sr|Sra|Srta|Señor|Señora|Hon|Judge|Officer|Capt|Captain|Sgt|Lt|MR|MRS|MS|DR)`;
const TITLED = new RegExp(`\\b${TITLES}\\b\\.?[ ]{1,2}((?:${PARTICLE}[ ])?${PERSON})`, 'gu');

const RELATIVES =
  'spouse|husband|wife|widow|widower|partner|fianc[eé]e?|mother|father|mom|mum|dad|parents?|son|daughter|brother|sister|sibling|aunt|uncle|cousin|niece|nephew|grand(?:mother|father|son|daughter)|step(?:mother|father|son|daughter)|roommate|neighbou?r|friend|caregiver|guardian|next of kin|nok|emergency contact';
const ROLES =
  "patient(?:'s)?(?: name)?|pt\\.?(?: name)?|attending(?: physician)?|physician|surgeon|therapist|pcp|primary care (?:physician|provider)|referring (?:physician|provider)|referred by|signed by|electronically signed by|dictated by|reviewed by|transcribed by|prepared by|witnessed by|aka|alias|maiden name|formerly";
/** Words that open headings as often as they name someone: these need a colon or a comma. */
const FIELDS =
  'client|member|insured|subscriber|guarantor|policyholder|provider|counsel(?:l)?or|signed|author|witness|employer|contact(?: person)?|account holder|cardholder|beneficiary|applicant|respondent|plaintiff|defendant|attn|attention';
const LABELLED = new RegExp(
  `(?:(?:${RELATIVES}|${ROLES})(?:[ ](?:is|was|named|called|name))?[ \\t]{0,8}[:,(]?|(?:${FIELDS})(?:[ ]name)?[ \\t]{0,8}[:,(])[ \\t]{0,8}(${PERSON})`,
  'giu',
);
const GREETING = new RegExp(
  `\\b(?:Dear|Hi|Hello|Hey|Good (?:morning|afternoon|evening)),?[ ](${PERSON})`,
  'gu',
);
const SIGN_OFF = new RegExp(
  `\\b(?:Thanks|Thank you|Many thanks|Regards|Best|Best regards|Kind regards|Warm regards|Best wishes|Sincerely|Yours truly|Cheers|Respectfully),?[ ]{0,3}\\r?\\n\\s{0,8}(${PERSON})`,
  'gu',
);
const HEADER = new RegExp(
  `(?:^|\\n)[>\\s]{0,6}(?:From|To|Cc|Bcc|Sender|Recipient):[ \\t]{0,8}"?(${PERSON})`,
  'gu',
);
const CREDENTIAL = new RegExp(
  `(${CAP}(?:[ ]\\p{Lu}\\.?)?[ ]${CAP}(?:-${CAP})?),?[ ](?:MD|M\\.D\\.|DO|D\\.O\\.|RN|R\\.N\\.|LVN|LPN|NP|FNP|PA-C|PhD|Ph\\.D\\.|PsyD|DDS|DMD|DPM|PharmD|LCSW|LMFT|LPC|MSW|DPT|OTR|CRNA|Esq|JD)(?![\\p{L}])`,
  'gu',
);
/** After "name:" anything goes, capitals or not. */
const NAME_FIELD = new RegExp(
  `\\bname(?:\\s?\\([^)\\n]{1,30}\\))?[ \\t]{0,8}[:=][ \\t]{0,8}(${LETTERS}{1,40}\\.?(?:,?[ ]${LETTERS}{1,40}\\.?){0,3})`,
  'giu',
);
const NOT_A_PERSON =
  /\b(?:file|product|company|brand|drug|medication|generic|test|user|host|domain|project|facility|plan|server|class|table|column|event|device|model|study|program|department|clinic|hospital|business|organi[sz]ation|trade|site|package|function|variable|field|street|city)[ '’s]*$/i;
const INITIALS = /\binitials[ \t]{0,5}[:=]?[ \t]{0,5}((?:[A-Z]\.? ?){2,4})(?![A-Za-z])/g;

const WORD = new RegExp(`[\\p{L}\\p{M}]${LETTERS}{1,40}`, 'gu');
const BEFORE_CAP = new RegExp(`(${CAP}),[ ]$`, 'u');

/** Without accents, so "María" is found on a list that says "maria". */
const plain = (word: string) =>
  word
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/['’]s$/i, '')
    .replace(/^['’-]+|['’-]+$/g, '')
    .toLowerCase();
const bare = (word: string) => plain(word).replace(/['’]/g, '');
const given = (key: string) =>
  GIVEN.has(key) || (key.includes('-') && key.split('-').every((part) => GIVEN.has(part)));
const known = (word: string) => NOT_NAMES.has(plain(word));

const STATE_WORDS = new Set(
  Object.values(US_STATES).flatMap((name) => name.toLowerCase().split(' ')),
);
/** Words that would hide half the text if every one of them were taken for the person named so. */
const TOO_COMMON = new Set([
  'will',
  'may',
  'an',
  'so',
  'do',
  'in',
  'no',
  'the',
  'he',
  'she',
  'can',
  'see',
  'long',
  'day',
]);

type Span = { start: number; end: number };

export function findNames(text: string): Match[] {
  const spans: Span[] = [];
  const parts = new Set<string>();

  const learn = (value: string) => {
    for (const word of value.split(/[\s,]+/)) {
      const key = plain(word.replace(/\.$/, ''));
      if (key.length < 2 || known(key) || TOO_COMMON.has(key)) continue;
      if (/^\p{Ll}/u.test(word) && !GIVEN.has(key) && !SURNAMES.has(key) && key.length < 4)
        continue;
      parts.add(key);
    }
  };

  /** Keeps the leading words that can belong to a name; the first that cannot ends it. */
  const take = (start: number, raw: string, needed = 1): boolean => {
    let end = start;
    let words = 0;
    for (const m of raw.matchAll(/[^\s,]+/g)) {
      if (known(m[0].replace(/\.$/, '')) && m[0].replace(/\W/g, '').length > 1) break;
      end = start + m.index + m[0].length;
      words++;
    }
    while (/[.,'’-]/.test(text[end - 1] ?? '') && !/\b\p{Lu}\.$/u.test(text.slice(start, end))) {
      end--;
    }
    if (words < needed || end - start < 2) return false;
    if (EPONYM_NEXT.test(text.slice(end, end + 24))) return false;
    spans.push({ start, end });
    learn(text.slice(start, end));
    return true;
  };

  for (const pattern of [TITLED, GREETING, SIGN_OFF, HEADER]) {
    for (const m of text.matchAll(pattern)) {
      const value = m[1] ?? '';
      take(m.index + m[0].length - value.length, value);
    }
  }
  for (const m of text.matchAll(LABELLED)) {
    if (/[\p{L}\p{N}]/u.test(text[m.index - 1] ?? '')) continue;
    const value = m[1] ?? '';
    // The label is matched in any case, so the name's capital is checked again here.
    if (!/^\p{Lu}/u.test(value)) continue;
    const label = m[0].slice(0, m[0].length - value.length);
    if (/[\p{L}.]$/u.test(label)) continue;
    // What follows the first small letter word is the sentence, not the name.
    const lower =
      /[ ](?!(?:de|del|della|di|da|dos|das|la|le|los|van|von|der|den|bin|ibn|al|el|ter|ten)[ ])\p{Ll}/u.exec(
        value,
      );
    take(m.index + label.length, lower ? value.slice(0, lower.index) : value);
  }
  for (const m of text.matchAll(CREDENTIAL)) take(m.index, m[1] ?? '', 2);
  for (const m of text.matchAll(NAME_FIELD)) {
    if (NOT_A_PERSON.test(text.slice(Math.max(0, m.index - 24), m.index))) continue;
    const value = m[1] ?? '';
    take(m.index + m[0].length - value.length, value);
  }
  for (const m of text.matchAll(INITIALS)) {
    const value = (m[1] ?? '').trimEnd();
    const start = m.index + m[0].length - (m[1] ?? '').length;
    spans.push({ start, end: start + value.length });
  }

  // Names from the lists. One look at each word, with the word before it kept to hand.
  type Word = Span & { key: string; cap: boolean };
  let previous: Word | null = null;
  let pending: Word | null = null;
  const single = (word: Word) => {
    if (EPONYM_NEXT.test(text.slice(word.end, word.end + 24))) return;
    spans.push({ start: word.start, end: word.end });
    parts.add(word.key);
  };
  /** A given name and the word after it, with at most an initial between them. */
  const pair = (first: Word, second: Word): boolean => {
    const gap = text.slice(first.end, second.start);
    if (!/^[ ](?:\p{Lu}\.?[ ]){0,2}$/u.test(gap)) return false;
    if (NOT_NAMES.has(second.key)) return false;
    const surname = SURNAMES.has(second.key) || SURNAME_OR_WORD.has(second.key);
    const isGiven = given(first.key);
    if (!first.cap || !second.cap) {
      return isGiven && SURNAMES.has(second.key) && !first.cap && !second.cap;
    }
    if (STATE_WORDS.has(second.key) && !surname) return false;
    return (
      isGiven ||
      GIVEN_OR_WORD.has(first.key) ||
      (surname &&
        SURNAMES.has(second.key) &&
        !NOT_NAMES.has(first.key) &&
        !STATE_WORDS.has(first.key))
    );
  };
  for (const m of text.matchAll(WORD)) {
    const start = m.index;
    const raw = m[0].replace(/['’]s$/i, '').replace(/['’-]+$/, '');
    const word: Word = {
      start,
      end: start + raw.length,
      key: bare(raw),
      cap: /^\p{Lu}/u.test(raw),
    };
    if (
      previous &&
      pair(previous, word) &&
      !EPONYM_NEXT.test(text.slice(word.end, word.end + 24))
    ) {
      spans.push({ start: previous.start, end: word.end });
      if (!TOO_COMMON.has(previous.key)) parts.add(previous.key);
      if (!TOO_COMMON.has(word.key)) parts.add(word.key);
      pending = null;
    } else {
      if (pending) single(pending);
      pending = null;
      if (word.cap && (given(word.key) || SURNAMES.has(word.key))) pending = word;
      // "Smith, John": the surname first, as forms and records write it.
      if (word.cap && (GIVEN.has(word.key) || GIVEN_OR_WORD.has(word.key))) {
        const before = BEFORE_CAP.exec(text.slice(Math.max(0, start - 44), start));
        const surname = bare(before?.[1] ?? '');
        if (
          before &&
          !NOT_NAMES.has(surname) &&
          !/[\p{L}]/u.test(text[start - before[0].length - 1] ?? '')
        ) {
          if (SURNAMES.has(surname) || SURNAME_OR_WORD.has(surname)) {
            spans.push({ start: start - before[0].length, end: word.end });
            parts.add(surname);
            pending = null;
          }
        }
      }
    }
    previous = word;
  }
  if (pending) single(pending);

  // The same names wherever else they stand.
  if (parts.size > 0) {
    for (const m of text.matchAll(WORD)) {
      if (!/^\p{Lu}/u.test(m[0])) continue;
      const raw = m[0].replace(/['’]s$/i, '');
      if (!parts.has(plain(raw))) {
        // "Smith-Jones" when only "Smith" is known.
        if (!raw.includes('-') || !raw.split('-').some((piece) => parts.has(plain(piece))))
          continue;
      }
      const end = m.index + raw.length;
      if (EPONYM_NEXT.test(text.slice(end, end + 24))) continue;
      spans.push({ start: m.index, end });
    }
  }
  return joined(text, spans);
}

/** Overlapping and neighbouring spans as one: "John" and "Smith" side by side are one person. */
function joined(text: string, spans: Span[]): Match[] {
  spans.sort((a, b) => a.start - b.start || b.end - a.end);
  const found: Match[] = [];
  for (const span of spans) {
    const last = found[found.length - 1];
    if (
      last &&
      (span.start <= last.end ||
        /^(?:[ ](?:\p{Lu}\.?[ ])?|-)$/u.test(text.slice(last.end, span.start)))
    ) {
      last.end = Math.max(last.end, span.end);
    } else found.push({ ...span, kind: 'name' });
  }
  return found;
}
