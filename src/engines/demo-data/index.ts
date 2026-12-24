/**
 * Demo-data engine: random but believable answers for a document generator, so a person can see
 * a complete copy of the document before typing their own.
 *
 *   const demo = createDemo();            // a fresh random draw; createDemo(7) repeats one
 *   const lender = demo.person();
 *   const values = demoValues(fields, demo, { lender, amount: demo.amount(5_000, 50_000, 500) });
 *
 * `demoValues` gives every option field a value: menus and toggles at random, numbers near their
 * default within their range, and every text field from `text`. A tool supplies its own words and
 * whatever must agree with each other (a start date before an end date, a total that adds up).
 *
 * The people, firms, places and contact details are invented (goods and services in the samples
 * may name real makes): names pair a random first and family name, firms and towns are made up,
 * telephone numbers sit in the 555-0100 to 555-0199 range set aside for fiction, and email
 * addresses use example.com, example.org or example.net.
 *
 * Reference: README.md beside this file.
 */
import { coerceValue, type FieldValue, type Fields, type FieldValues } from '@/lib/fields';
import { s } from './strings';

const list = (joined: string): string[] => joined.split('|');

/** Area codes for the fictional 555-01xx numbers. Any area code works; these are spread out. */
const AREA_CODES = [212, 303, 312, 404, 415, 503, 602, 617, 702, 713, 804, 919];
/** States used where a tool has no state of its own: a spread of large and small. */
const DEFAULT_STATES = ['CA', 'CO', 'GA', 'IL', 'MA', 'NC', 'NY', 'OR', 'TX', 'WA'];

export type DemoPlace = {
  street: string;
  town: string;
  /** The two-letter state code the place was made for. */
  state: string;
  zip: string;
  county: string;
  /** Street, town, state and ZIP on one line. */
  address: string;
};

export type DemoParty = {
  /** The person's or the firm's name. */
  name: string;
  address: string;
  place: DemoPlace;
  /** Who signs: the person, or for a firm "Name, Title". */
  signer: string;
  /** The person behind the signature: the party itself, or the firm's officer. */
  contact: string;
  isCompany: boolean;
};

export type Demo = {
  /** A number in [0, 1). */
  next: () => number;
  /** A whole number from `min` to `max`, both included. */
  int: (min: number, max: number) => number;
  /** True with probability `p`. */
  chance: (p?: number) => boolean;
  pick: <T>(items: readonly T[]) => T;
  /** `count` different items, in random order. */
  some: <T>(items: readonly T[], count: number) => T[];
  /** A number from `min` to `max` on a grid of `step`. */
  amount: (min: number, max: number, step?: number) => number;
  firstName: () => string;
  lastName: () => string;
  /** A full name, different from every other name this demo has given. */
  person: () => string;
  /** A firm name, different from every other this demo has given. */
  company: () => string;
  /** A street address in a made-up town of `state` (a two-letter code), or of a common state. */
  place: (state?: string) => DemoPlace;
  /** A party to a document: a person, or with probability `companies` a firm and its signer. */
  party: (state?: string, companies?: number) => DemoParty;
  /** A 555-01xx telephone number. */
  phone: () => string;
  /** An address built from a name, at `domain` or at a reserved example domain. */
  email: (name: string, domain?: string) => string;
  /** A web address for a firm under the reserved `.example` top-level domain. */
  website: (firm: string) => string;
  /** The day `days` from the demo's today, as YYYY-MM-DD. */
  date: (days: number) => string;
  /** The day `days` from `from` (YYYY-MM-DD), as YYYY-MM-DD. */
  dateFrom: (from: string, days: number) => string;
  /** The day `months` calendar months from `from`, as YYYY-MM-DD. */
  addMonths: (from: string, months: number) => string;
  /** The first day of the month after the demo's today, `months` later again. */
  monthStart: (months?: number) => string;
  /** The demo's today, as YYYY-MM-DD. */
  today: string;
};

/** mulberry32: small, fast and good enough to shuffle sample answers. */
function generator(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4_294_967_296;
  };
}

const pad = (n: number) => String(n).padStart(2, '0');
const iso = (date: Date) =>
  `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`;
const parse = (day: string) => {
  const [year, month, date] = day.split('-').map(Number);
  return new Date(Date.UTC(year!, month! - 1, date!));
};

const slug = (text: string, joiner: string) =>
  text
    .normalize('NFKD')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, joiner)
    .replace(new RegExp(`^\\${joiner}+|\\${joiner}+$`, 'g'), '');

/** Today on this device, as YYYY-MM-DD. */
export function localToday(now = new Date()): string {
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

/**
 * A source of demo answers. Leave `seed` out for a new draw each time; pass one in tests to get
 * the same answers back. `today` (YYYY-MM-DD) anchors every date; it defaults to this device's.
 */
export function createDemo(seed?: number, today: string = localToday()): Demo {
  const random = generator(seed ?? Math.floor(Math.random() * 4_294_967_296));
  const usedNames = new Set<string>();
  const usedFirms = new Set<string>();

  const int = (min: number, max: number) => min + Math.floor(random() * (max - min + 1));
  const pick = <T>(items: readonly T[]): T => items[Math.floor(random() * items.length)]!;
  const fresh = (make: () => string, used: Set<string>) => {
    // The pools are large enough that a clash is rare; after a few tries accept a repeat.
    let value = make();
    for (let tries = 0; tries < 20 && used.has(value); tries++) value = make();
    used.add(value);
    return value;
  };
  const dateFrom = (from: string, days: number) => {
    const day = parse(from);
    day.setUTCDate(day.getUTCDate() + days);
    return iso(day);
  };
  const addMonths = (from: string, months: number) => {
    const day = parse(from);
    const target = new Date(Date.UTC(day.getUTCFullYear(), day.getUTCMonth() + months, 1));
    const last = new Date(
      Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0),
    ).getUTCDate();
    target.setUTCDate(Math.min(day.getUTCDate(), last));
    return iso(target);
  };

  const demo: Demo = {
    next: random,
    int,
    chance: (p = 0.5) => random() < p,
    pick,
    some: (items, count) => {
      const pool = [...items];
      for (let i = pool.length - 1; i > 0; i--) {
        const j = Math.floor(random() * (i + 1));
        [pool[i], pool[j]] = [pool[j]!, pool[i]!];
      }
      return pool.slice(0, Math.max(0, count));
    },
    amount: (min, max, step = 1) => {
      const steps = Math.floor((max - min) / step);
      const value = min + int(0, Math.max(0, steps)) * step;
      // Keep binary fractions from showing as 12.300000000000001.
      return Number(value.toFixed(6));
    },
    firstName: () => pick(list(s.firstNames)),
    lastName: () => pick(list(s.lastNames)),
    person: () =>
      fresh(() => s.personName(pick(list(s.firstNames)), pick(list(s.lastNames))), usedNames),
    company: () =>
      fresh(
        () =>
          s.firmName(pick(list(s.firmWords)), pick(list(s.firmTrades)), pick(list(s.firmSuffixes))),
        usedFirms,
      ),
    place: (state) => {
      const code = state && /^[A-Z]{2}$/.test(state) ? state : pick(DEFAULT_STATES);
      let street = s.street(int(12, 9_870), pick(list(s.streetNames)), pick(list(s.streetKinds)));
      if (random() < 0.3) street = s.streetWithUnit(street, pick(list(s.units)), int(2, 480));
      const town = pick(list(s.towns));
      const zip = String(int(10_000, 99_899));
      return {
        street,
        town,
        state: code,
        zip,
        county: s.countyName(pick(list(s.counties))),
        address: s.address(street, town, code, zip),
      };
    },
    party: (state, companies = 0.5) => {
      const place = demo.place(state);
      const contact = demo.person();
      if (random() < companies) {
        const name = demo.company();
        const signer = s.signer(contact, pick(list(s.titles)));
        return { name, address: place.address, place, signer, contact, isCompany: true };
      }
      return {
        name: contact,
        address: place.address,
        place,
        signer: contact,
        contact,
        isCompany: false,
      };
    },
    phone: () => s.phone(pick(AREA_CODES), int(0, 99)),
    email: (name, domain) =>
      `${slug(name, '.') || 'hello'}@${domain ?? pick(list(s.emailDomains))}`,
    website: (firm) => {
      // The firm's words without its legal form: "Bramble Design LLC" is bramble-design.example.
      const words = firm.split(' ').filter((word) => !list(s.firmSuffixes).includes(word));
      return `${slug(words.join(' '), '-') || 'company'}.example`;
    },
    today,
    date: (days) => dateFrom(today, days),
    dateFrom,
    addMonths,
    monthStart: (months = 0) => {
      const day = parse(today);
      return iso(new Date(Date.UTC(day.getUTCFullYear(), day.getUTCMonth() + 1 + months, 1)));
    },
  };
  return demo;
}

export type DemoOptions = {
  /** Fields left at the value they have now (`pageSize` always is: the paper is the person's). */
  keep?: readonly string[];
};

/**
 * A value for every field: `text` first, where it names the field; otherwise a random choice for
 * menus and toggles, a number near the default for numbers, and the default for anything else.
 * Every value is forced into its field's type and range, so the form can always show it.
 */
export function demoValues<F extends Fields>(
  fields: F,
  demo: Demo,
  given: Partial<FieldValues<F>>,
  options: DemoOptions = {},
): Partial<FieldValues<F>> {
  const keep = new Set(['pageSize', ...(options.keep ?? [])]);
  const values: Record<string, FieldValue> = {};
  const supplied = given as Record<string, FieldValue | undefined>;
  for (const [key, definition] of Object.entries(fields)) {
    if (keep.has(key)) continue;
    const value = supplied[key];
    if (value !== undefined) {
      values[key] = coerceValue(definition, value);
      continue;
    }
    switch (definition.kind) {
      case 'toggle':
        values[key] = demo.chance();
        break;
      case 'select': {
        const open = definition.options.filter((option) => !option.disabled);
        values[key] = open.length > 0 ? demo.pick(open).value : definition.default;
        break;
      }
      case 'number': {
        // Near the default reads as a sensible choice; anywhere in a wide range often does not.
        // A default of nothing (no fee, no rate) stays nothing unless the tool says otherwise.
        if (definition.default <= 0) {
          values[key] = definition.default;
          break;
        }
        const step = definition.step ?? 1;
        const from = Math.ceil(Math.max(definition.min ?? 0, definition.default / 2) / step) * step;
        const to = Math.min(definition.max ?? Infinity, definition.default * 2);
        values[key] = coerceValue(definition, demo.amount(from, Math.max(from, to), step));
        break;
      }
      default:
        values[key] = definition.default;
    }
  }
  return values as Partial<FieldValues<F>>;
}

/** Money as the generators write it in a free-text box: "$1,250.00" or "1,250.00 EUR". */
export function demoMoney(amount: number, currency = 'USD'): string {
  const figures = amount.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return currency === 'USD' ? `$${figures}` : `${figures} ${currency}`;
}

/** A YYYY-MM-DD day written out in US English: "December 14, 2026". */
export function demoLongDate(day: string): string {
  return new Date(`${day}T12:00:00Z`).toLocaleDateString('en-US', {
    dateStyle: 'long',
    timeZone: 'UTC',
  });
}

/** A made-up business with a website and a mailbox there, for policies and invoices. */
export function demoBusiness(demo: Demo, mailbox: string) {
  const party = demo.party(undefined, 1);
  const website = demo.website(party.name);
  return { ...party, website, email: `${mailbox}@${website}` };
}
