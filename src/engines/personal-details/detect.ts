import { findCards, findEmails, findFormattedPhones, findIps, findPhones } from './basic';
import { findAges, findDates, tooOld } from './dates';
import { findIdentifiers, findUnnamed } from './identifiers';
import { precedes, type Kind, type Match } from './kinds';
import { findNames } from './names';
import { findOrgs, findPlaces } from './places';
import { asRead } from './views';
import { CITIES, NOT_NAMES, US_STATES } from './words';

export type DetectOptions = {
  kinds: Iterable<Kind>;
  /** Words and phrases to find as they are, in any case. Longest first. */
  terms?: readonly string[];
  /** The current year, for telling which years would show an age over 89. */
  year?: number;
};

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function findTerms(text: string, terms: readonly string[]): Match[] {
  if (terms.length === 0) return [];
  const pattern = new RegExp(terms.map(escapeRegExp).join('|'), 'giu');
  const found: Match[] = [];
  for (const m of text.matchAll(pattern)) {
    if (m[0].length === 0) continue;
    found.push({ start: m.index, end: m.index + m[0].length, kind: 'term' });
  }
  return found;
}

/**
 * Everything found of the kinds asked for, in order and without overlaps. Overlapping matches are
 * joined into one, so nothing that either of them covered is left showing ("Priya" inside
 * priya.n@example.com hides the whole address). See KINDS for which kind the joined match takes.
 */
export function detect(text: string, options: DetectOptions): Match[] {
  const kinds = new Set(options.kinds);
  const year = options.year ?? new Date().getFullYear();
  const all: Match[] = findTerms(text, options.terms ?? []);
  const put = (matches: readonly Match[]) => {
    for (const match of matches) if (kinds.has(match.kind)) all.push(match);
  };
  if (kinds.has('email')) put(findEmails(text));
  if (kinds.has('card')) put(findCards(text));
  if (kinds.has('ip')) put(findIps(text));
  if (kinds.has('phone')) {
    put(findFormattedPhones(text));
    // A drug's code is written in groups like a phone number, and says nothing of who takes it.
    put(
      findPhones(text).filter(
        (m) => !/\bndc[:#\s]{0,3}$/i.test(text.slice(Math.max(0, m.start - 8), m.start)),
      ),
    );
  }
  const read = asRead(text);
  for (const view of read === text ? [text] : [text, read]) {
    if (kinds.has('name')) put(findNames(view));
    if (kinds.has('place')) put(findPlaces(view));
    if (kinds.has('org')) put(findOrgs(view));
    if (kinds.has('age')) put(findAges(view));
    if (kinds.has('date') || kinds.has('birthDate')) put(findDates(view, year));
    put(findIdentifiers(view, kinds));
  }
  if (kinds.has('otherId')) {
    // Ten digits in a row are a phone number first, if phone numbers are looked for.
    const phones = new Set(all.filter((m) => m.kind === 'phone').map((m) => m.start));
    put(findUnnamed(text).filter((m) => !phones.has(m.start)));
  }

  all.sort((a, b) => a.start - b.start || b.end - a.end);
  const merged: Match[] = [];
  for (const match of all) {
    const last = merged[merged.length - 1];
    if (!last || match.start >= last.end) {
      merged.push({ ...match });
      continue;
    }
    const inside = match.end <= last.end;
    const same = inside && match.start === last.start && match.end === last.end;
    if (inside && !same) {
      // The name of a hospital or a street often holds a person's: the whole says what it is.
      // Only a listed word takes over what it is part of.
      if (match.kind === 'term') {
        last.kind = 'term';
        delete last.year;
      }
      continue;
    }
    last.end = match.end;
    // A year is kept only when the whole of the joined match is that one date.
    if (!same) delete last.year;
    if (precedes(match.kind, last.kind)) {
      last.kind = match.kind;
      if (same && match.year) last.year = match.year;
      else delete last.year;
    }
  }
  return merged;
}

const PLACES = new Set([
  ...Object.values(US_STATES).flatMap((name) => name.toLowerCase().split(' ')),
  ...CITIES.flatMap((name) => name.toLowerCase().split(' ')),
]);
const CANDIDATE = /\p{Lu}[\p{Ll}\p{M}'’-]{2,40}|\d[\d-]{3,}/gu;

/**
 * What was not matched but could still point to someone: words with a capital in the middle of a
 * sentence, numbers of four digits or more, and years far enough back to be the birth year of
 * someone over 89. Each once, in the order they come, for a person to look through.
 */
export function leftovers(
  text: string,
  matches: readonly Match[],
  options: { year?: number; most?: number } = {},
): string[] {
  const year = options.year ?? new Date().getFullYear();
  const most = options.most ?? 12;
  const seen = new Set<string>();
  let at = 0;
  for (const m of text.matchAll(CANDIDATE)) {
    if (seen.size >= most) break;
    const end = m.index + m[0].length;
    while (at < matches.length && (matches[at]?.end ?? 0) <= m.index) at++;
    if ((matches[at]?.start ?? Infinity) < end) continue;
    const value = m[0].replace(/['’]s$/, '').replace(/[-'’]+$/, '');
    if (/^\d/.test(value)) {
      if (/^(?:18|19|20)\d{2}$/.test(value) && !tooOld(value, year)) continue;
      if (!/\d{4}/.test(value)) continue;
    } else {
      const key = value.toLowerCase();
      if (NOT_NAMES.has(key) || PLACES.has(key)) continue;
      if (/[\p{L}\p{N}]/u.test(text[m.index - 1] ?? '')) continue;
      // The first word of a sentence, a line or a list item has its capital anyway.
      const before = text.slice(Math.max(0, m.index - 4), m.index);
      if (m.index === 0 || /(?:[.!?:\n•*-]\s{0,3}|\n\s{0,3})$/.test(before)) continue;
    }
    seen.add(value);
  }
  return [...seen];
}
