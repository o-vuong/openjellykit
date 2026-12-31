/** Places smaller than a state, and organisations. A state on its own may stay. */
import { code } from '@/lib/strings';
import type { Match } from './kinds';
import { CITIES, NOT_NAMES, US_STATES } from './words';

const CODES = Object.keys(US_STATES).join('|');
const STATES = Object.values(US_STATES).join('|');
const STATE_NAMES = new Set(Object.values(US_STATES).map((name) => name.toLowerCase()));
/** One capitalised word. A full stop ends it, except in the few short forms towns are written with. */
const CAP = code`(?:(?:St|Ste|Mt|Ft|Pt)\\.|[A-Z][\\w'’-]{0,30})`;

const both = (words: string) =>
  words
    .split('|')
    .flatMap((word) => [word, word.toUpperCase()])
    .join('|');
const SUFFIX = both(
  code`Street|St|Avenue|Ave|Av|Road|Rd|Boulevard|Blvd|Lane|Ln|Drive|Dr|Court|Ct|Circle|Cir|Place|Pl|Terrace|Ter|Way|Parkway|Pkwy|Highway|Hwy|Square|Sq|Trail|Trl|Loop|Alley|Plaza|Broadway|Crescent|Close|Turnpike`,
);
const UNIT =
  '(?:,?\\s{1,3}(?:(?:Apt|Apartment|Suite|Ste|Unit|Rm|Room|Floor|Fl|Bldg|APT|SUITE|STE|UNIT|RM|FL)\\.?\\s?#?|#)\\s?[\\w-]{1,8})?';
const STREET = new RegExp(
  `\\d{1,6}[A-Za-z]?(?:-\\d{1,5})?[ ]{1,3}(?:[A-Z0-9][\\w.'’-]{0,30}[ ]{1,3}){0,4}[A-Z0-9][\\w.'’-]{0,30}[ ]{1,3}(?:${SUFFIX})\\b\\.?(?:\\s(?:N|S|E|W|NE|NW|SE|SW)\\b)?${UNIT}`,
  'g',
);
const LOWER_STREET =
  /\d{1,6}\s(?!(?:the|on|of|in|per|mg|ml|and|a|at|to|for)\s)[a-z]{3,20}\s(?:street|st|avenue|ave|road|rd|boulevard|blvd|lane|ln|drive)\b\.?/g;
const PO_BOX = /\bP\.?\s?O\.?\s?Box\s{1,3}#?\d{1,8}/gi;
const ZIP_LABEL = /\b(?:zip|postal|post)(?: ?code)?\s{0,3}[:#]?\s{0,3}(\d{5}(?:-\d{4})?)(?!\d)/gi;
const ZIP_STATE = new RegExp(
  `\\b(?:${CODES}|${STATES}),?\\s{1,3}(\\d{5}(?:-\\d{4})?)(?![\\d-])`,
  'g',
);
const ZIP_FOUR = /\d{5}-\d{4}/g;
const UK_POSTCODE = /\b[A-Z]{1,2}\d[A-Z\d]?\s\d[ABD-HJLNP-UW-Z]{2}\b/g;
const CA_POSTCODE = /\b[ABCEGHJ-NPRSTVXY]\d[ABCEGHJ-NPRSTV-Z][ -]?\d[ABCEGHJ-NPRSTV-Z]\d\b/g;
const CITY_STATE = new RegExp(
  `${CAP}(?:[ ]${CAP}){0,3}(?=,\\s{0,3}(?:(?:${CODES})\\b|(?:${STATES})\\b))`,
  'g',
);
const COUNTY = new RegExp(
  `(?:${CAP}[ ]){1,3}(?:County|Parish|Township|Precinct|Borough|COUNTY)\\b`,
  'g',
);
const TOWN_OF = new RegExp(
  `\\b(?:[Cc]ity|[Tt]own|[Vv]illage|[Cc]ounty) of (${CAP}(?:[ ]${CAP}){0,2})`,
  'g',
);
const LIVES_IN = new RegExp(
  `\\b(?:lives?|living|lived|resid(?:es?|ing|ed|ent)|moved|relocated|born|raised|grew up|travell?ed|native|hometown|commutes)(?:\\s(?:is|in|at|to|from|of|near|outside|back)){1,3}\\s(${CAP}(?:[ ]${CAP}){0,2})`,
  'g',
);
const COORDINATES =
  /[-+]?\d{1,3}\.\d{3,10}°?\s?[NS]?,\s{0,3}[-+]?\d{1,3}\.\d{3,10}(?:°?\s?[EW]\b)?/g;
const KNOWN = new RegExp(
  `(?:${CITIES.map((city) => city.replace(/\./g, '\\.')).join('|')}|${CITIES.map((city) =>
    city.toUpperCase().replace(/\./g, '\\.'),
  ).join('|')})(?![\\w'’]*\\w)`,
  'g',
);

const ORG_SUFFIX = both(
  code`Hospital|Medical Center|Medical Centre|Clinic|Health System|Healthcare|Health Center|Health|Medical Group|Medical Associates|Nursing Home|Care Center|Care Home|Rehabilitation Center|Rehab|Hospice|Pharmacy|Laboratory|Laboratories|Labs|Surgery Center|Cancer Center|Cancer Institute|Institute|University|College|High School|Middle School|Elementary School|Elementary|School|Academy|Church|Foundation|Inc|LLC|LLP|Corp|Corporation|Company|Ltd`,
);
const ORG = new RegExp(
  `(?:${CAP},?[ ](?:(?:of|and|&|for|the)[ ]){0,2}){1,6}(?:${ORG_SUFFIX})\\b`,
  'g',
);
const ORG_OF = new RegExp(
  `\\b(?:University|Hospital|College|Bank|Church) of (?:the )?${CAP}(?:[ ]${CAP}){0,2}`,
  'g',
);

const WORDY = /[\p{L}\p{N}_]/u;

/** Drops leading words that open a sentence or a form field: "Seen At Mercy" is "Mercy". */
export function trimLead(text: string, start: number, end: number): number {
  let at = start;
  for (;;) {
    const word = /^([\p{L}\p{M}\p{N}.'’-]+)[\s,]+/u.exec(text.slice(at, Math.min(end, at + 60)));
    if (!word || !NOT_NAMES.has((word[1] ?? '').toLowerCase().replace(/\.$/, ''))) return at;
    at += word[0].length;
  }
}

export function findPlaces(text: string): Match[] {
  const found: Match[] = [];
  const add = (start: number, end: number) => {
    if (end > start) found.push({ start, end, kind: 'place' });
  };
  /** Towns named once in a way that shows they are one, to be found wherever else they stand. */
  const towns = new Set<string>();
  const learn = (start: number, end: number) => {
    const name = text.slice(start, end);
    if (name.length > 3 && towns.size < 200) towns.add(name);
  };
  const all = (pattern: RegExp) => {
    for (const m of text.matchAll(pattern)) {
      if (!WORDY.test(text[m.index - 1] ?? '')) add(m.index, m.index + m[0].length);
    }
  };
  /** The part in brackets, unless it is a state or no name at all. */
  const inner = (pattern: RegExp) => {
    for (const m of text.matchAll(pattern)) {
      const end = m.index + m[0].length;
      let stop = end;
      while (/[.'’-]/.test(text[stop - 1] ?? '')) stop--;
      const start = trimLead(text, end - (m[1] ?? '').length, stop);
      const value = text.slice(start, stop).toLowerCase();
      if (NOT_NAMES.has(value) || STATE_NAMES.has(value)) continue;
      add(start, stop);
      learn(start, stop);
    }
  };

  all(STREET);
  all(LOWER_STREET);
  all(PO_BOX);
  all(UK_POSTCODE);
  all(CA_POSTCODE);
  all(COORDINATES);
  for (const m of text.matchAll(ZIP_FOUR)) {
    const end = m.index + m[0].length;
    if (/[\w-]/.test(text[m.index - 1] ?? '') || /[\w-]/.test(text[end] ?? '')) continue;
    add(m.index, end);
  }
  for (const pattern of [ZIP_LABEL, ZIP_STATE]) {
    for (const m of text.matchAll(pattern)) {
      const end = m.index + m[0].length;
      add(end - (m[1] ?? '').length, end);
    }
  }
  for (const pattern of [CITY_STATE, COUNTY]) {
    for (const m of text.matchAll(pattern)) {
      if (WORDY.test(text[m.index - 1] ?? '')) continue;
      const end = m.index + m[0].length;
      const start = trimLead(text, m.index, end);
      if (NOT_NAMES.has(text.slice(start, end).toLowerCase())) continue;
      add(start, end);
      if (pattern === CITY_STATE) learn(start, end);
    }
  }
  inner(TOWN_OF);
  inner(LIVES_IN);
  all(KNOWN);
  if (towns.size > 0) {
    const names = [...towns].sort((a, b) => b.length - a.length);
    all(new RegExp(`(?:${names.join('|').replace(/\./g, '\\.')})(?![\\p{L}\\p{N}])`, 'gu'));
  }
  return found;
}

export function findOrgs(text: string): Match[] {
  const found: Match[] = [];
  for (const pattern of [ORG, ORG_OF]) {
    for (const m of text.matchAll(pattern)) {
      if (WORDY.test(text[m.index - 1] ?? '')) continue;
      const end = m.index + m[0].length;
      const start = trimLead(text, m.index, end);
      // "The Clinic", "Mental Health": nothing is left that names one.
      const rest = text.slice(start, end);
      if (
        pattern === ORG &&
        (!rest.includes(' ') || new RegExp(`^(?:${ORG_SUFFIX})\\.?$`).test(rest))
      )
        continue;
      found.push({ start, end, kind: 'org' });
    }
  }
  return found;
}
