/** Dates of every common written form, dates of birth, and ages over 89. */
import type { Kind, Match } from './kinds';

const MONTH =
  '(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sept?(?:ember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)';
const ORDINAL = '(?:st|nd|rd|th)?';
const YEAR = '(?:18|19|20)\\d{2}';

const YEAR_FIRST = /\d{4}([-/.])(\d{1,2})\1(\d{1,2})/g;
const YEAR_LAST = /(\d{1,2})([-/.])(\d{1,2})\2(\d{4}|\d{2})/g;
const MONTH_DAY = new RegExp(
  `${MONTH}\\.?[ -]{1,3}\\d{1,2}${ORDINAL}(?!\\d)(?:\\s?[-–]\\s?\\d{1,2}${ORDINAL}(?!\\d))?(?:(?:,?\\s{1,3}|,|-)(${YEAR})|\\s?['’]\\d{2})?`,
  'gi',
);
const DAY_MONTH = new RegExp(
  `\\d{1,2}${ORDINAL}(?:\\sof)?[ -]?${MONTH}\\b\\.?(?:(?:,?\\s{1,3}|-|,)?(${YEAR})|-\\d{2}(?!\\d))?`,
  'gi',
);
const MONTH_YEAR = new RegExp(`${MONTH}\\.?,?(?:\\sof)?[ -]{1,3}(${YEAR})`, 'gi');
const NUMBER_MONTH_YEAR = new RegExp(`(?:0?[1-9]|1[0-2])[/-](${YEAR})`, 'g');
const MONTH_ALONE = new RegExp(
  `\\b(?:in|since|last|early|late|mid|this|next|until|during|by|from|every)[ -](${MONTH})\\b`,
  'gi',
);
const SHORT = '(?:0?[1-9]|1[0-2])/(?:0?[1-9]|[12]\\d|3[01])(?![\\d/])';
const AFTER_WORD = new RegExp(
  `\\b(?:on|since|until|till|dated?|dob|admitted|discharged|seen|visit|due|through|thru|before|after|as of)(?::\\s{0,3}|\\s{1,3})(${SHORT}(?:\\s?(?:-|–|to|and|through)\\s?${SHORT})?)`,
  'gi',
);
/** A card's or a document's last month: "exp 09/28". */
const EXPIRY =
  /\bexp(?:\.|iry|ires|iration)?(?:\sdate)?\s{0,2}:?\s{0,2}((?:0?[1-9]|1[0-2])\s?\/\s?\d{2})(?![\d/])/gi;
const WEEKDAY = /\b(?:Mon|Tues|Wednes|Thurs|Fri|Satur|Sun)day\b/g;
const BIRTH_YEAR =
  /\b(?:born|birth ?year|year of birth|yob|dob)(?:\s(?:in|around|about))?\s{0,3}:?\s{0,3}((?:18|19|20)\d{2})(?![\d/-])/gi;

const BIRTH_BEFORE =
  /(?:\bd\.?o\.?b\.?|birth ?da(?:te|y)|date of birth|\bborn(?: on)?|\bb-?day|birthday(?: is)?)\W{0,5}$/i;
const WEEKDAY_BEFORE =
  /(?:mon|tues?|wed(?:nes)?|thu(?:rs)?|fri|sat(?:ur)?|sun)(?:day)?\.?,?\s{1,2}(?:the\s)?$/i;
const TIME_AFTER =
  /^(?:T|,?\s{1,2}(?:at\s)?)\d{1,2}:\d{2}(?::\d{2}(?:\.\d{1,9})?)?(?:\s?(?:[ap]m\b|[ap]\.m\.))?(?:Z\b|\s?[+-]\d{2}:?\d{2}\b)?/i;

const WORD = /[\p{L}\p{N}_]/u;
const free = (text: string, start: number, end: number) =>
  !WORD.test(text[start - 1] ?? '') && !WORD.test(text[end] ?? '');

const isDay = (value: string | undefined) => Number(value) >= 1 && Number(value) <= 31;
/** "3/14" or "14/3": either way round, one of the two has to be a month. */
const isDayAndMonth = (a: string | undefined, b: string | undefined) =>
  isDay(a) && isDay(b) && (Number(a) <= 12 || Number(b) <= 12);

/** "may 5 mg" and "march 3 times" are not dates: these need their capital. */
const plainWord = (word: string) => /^(?:may|mar|march|sep|sept|dec|jan)\b/.test(word);

/**
 * Whether a year on its own could show that someone is over 89, which Safe Harbor does not allow.
 * A year alone does not say if the birthday has passed, so the doubtful year counts as over.
 */
export const tooOld = (year: string | number, nowYear: number): boolean =>
  nowYear - Number(year) >= 90;

export function findDates(text: string, nowYear: number): Match[] {
  const found: Match[] = [];
  const add = (from: number, to: number, year?: string) => {
    let start = from;
    let end = to;
    const kind: Kind = BIRTH_BEFORE.test(text.slice(Math.max(0, start - 24), start))
      ? 'birthDate'
      : 'date';
    const weekday = WEEKDAY_BEFORE.exec(text.slice(Math.max(0, start - 16), start));
    if (weekday && !WORD.test(text[start - weekday[0].length - 1] ?? '')) {
      start -= weekday[0].length;
    }
    const time = TIME_AFTER.exec(text.slice(end, end + 40));
    if (time) end += time[0].length;
    const keep = year !== undefined && !tooOld(year, nowYear) && Number(year) <= nowYear + 50;
    found.push(keep ? { start, end, kind, year } : { start, end, kind });
  };

  for (const m of text.matchAll(YEAR_FIRST)) {
    const end = m.index + m[0].length;
    if (WORD.test(text[m.index - 1] ?? '') || /[\d]/.test(text[end] ?? '')) continue;
    if (isDayAndMonth(m[2], m[3])) add(m.index, end, m[0].slice(0, 4));
  }
  for (const m of text.matchAll(YEAR_LAST)) {
    const end = m.index + m[0].length;
    if (!free(text, m.index, end) || !isDayAndMonth(m[1], m[3])) continue;
    // "1.2.34" is a version number more often than a date.
    if (m[2] === '.' && m[4]?.length === 2) continue;
    add(m.index, end, m[4]?.length === 4 ? m[4] : undefined);
  }
  for (const pattern of [MONTH_DAY, DAY_MONTH, MONTH_YEAR]) {
    for (const m of text.matchAll(pattern)) {
      const end = m.index + m[0].length;
      if (!free(text, m.index, end)) continue;
      if (plainWord(m[0].replace(/^[\d\s-]+(?:st|nd|rd|th)?(?: of)?[ -]?/, ''))) continue;
      const day = /(?:^|\D)(\d{1,2})(?!\d)/.exec(m[0])?.[1];
      if (pattern !== MONTH_YEAR && !isDay(day)) continue;
      add(m.index, end, m[1]);
    }
  }
  for (const m of text.matchAll(NUMBER_MONTH_YEAR)) {
    const end = m.index + m[0].length;
    if (free(text, m.index, end) && !/[/.-]/.test(text[m.index - 1] ?? '')) {
      add(m.index, end, m[1]);
    }
  }
  for (const m of text.matchAll(MONTH_ALONE)) {
    const month = m[1] ?? '';
    if (/^[A-Z]/.test(month)) add(m.index + m[0].length - month.length, m.index + m[0].length);
  }
  for (const m of text.matchAll(AFTER_WORD)) {
    const date = m[1] ?? '';
    add(m.index + m[0].length - date.length, m.index + m[0].length);
  }
  for (const m of text.matchAll(EXPIRY)) {
    const date = m[1] ?? '';
    add(m.index + m[0].length - date.length, m.index + m[0].length);
  }
  for (const m of text.matchAll(WEEKDAY)) {
    found.push({ start: m.index, end: m.index + m[0].length, kind: 'date' });
  }
  for (const m of text.matchAll(BIRTH_YEAR)) {
    const year = m[1] ?? '';
    const end = m.index + m[0].length;
    if (tooOld(year, nowYear)) found.push({ start: end - 4, end, kind: 'birthDate' });
  }
  return found;
}

const OVER_89 = '(?:9\\d|1[0-4]\\d)';
const OLD_WORDS =
  '(?:ninety(?:[- ](?:one|two|three|four|five|six|seven|eight|nine))?|(?:one|a) hundred(?: and)?(?:[- ](?:one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve))?)';
const AGES = [
  new RegExp(
    `(?:${OVER_89}|${OLD_WORDS})(?:[- ]?(?:years?|yrs?)(?:[- ]old)?|[- ]?y\\.?[/ ]?o\\.?)(?![a-z])`,
    'gi',
  ),
  new RegExp(
    `\\bage[ds]?(?:\\s(?:of|is))?\\s{0,3}[:=]?\\s{0,3}(${OVER_89}(?![\\d%])|${OLD_WORDS})`,
    'gi',
  ),
  new RegExp(`\\b(?:an?|pt|patient|is)\\s(${OVER_89}\\s?[MF])\\b`, 'gi'),
  /\b(?:nonagenarian|centenarian)\b/gi,
];
/** How long something lasted or how long ago it was is not an age. */
const NOT_AN_AGE = /^\s(?:ago|later|earlier|of (?:service|experience))\b/i;

/** Ages of 90 and up. Safe Harbor lets the rest stay, and lets these become "90 or older". */
export function findAges(text: string): Match[] {
  const found: Match[] = [];
  for (const pattern of AGES) {
    for (const m of text.matchAll(pattern)) {
      const end = m.index + m[0].length;
      const start = m[1] === undefined ? m.index : end - m[1].length;
      if (WORD.test(text[start - 1] ?? '') || text[start - 1] === '.') continue;
      if (NOT_AN_AGE.test(text.slice(end, end + 24))) continue;
      found.push({ start, end, kind: 'age' });
    }
  }
  return found;
}
