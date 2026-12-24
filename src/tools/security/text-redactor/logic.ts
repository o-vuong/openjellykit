import {
  detect,
  HEALTH_KINDS,
  KINDS,
  leftovers,
  PERSONAL_KINDS,
  type Kind,
  type Match,
} from '@/engines/personal-details';
import { ToolError } from '@/lib/errors';
import { MAX_TERMS, MAX_TERM_LENGTH } from './limits';
import type { Options } from './options';
import { s } from './strings';

export type Redaction = { output: string; counts: Record<Kind, number>; matches: Match[] };

/** The kinds each switch of "Only what I choose" stands for. Together they are every kind. */
export const CHOICES = {
  names: ['name'],
  places: ['place'],
  emails: ['email'],
  phones: ['phone'],
  dates: ['birthDate', 'date', 'age'],
  government: ['ssn', 'taxId'],
  medical: ['record', 'plan'],
  cards: ['card', 'account'],
  licenses: ['license', 'vehicle'],
  devices: ['device', 'biometric'],
  ips: ['ip'],
  online: ['url', 'username', 'secret'],
  other: ['org', 'photo', 'otherId'],
} as const satisfies Partial<Record<keyof Options, readonly Kind[]>>;

export function kindsFor(options: Options): readonly Kind[] {
  if (options.look === 'health') return HEALTH_KINDS;
  if (options.look === 'personal') return PERSONAL_KINDS;
  return Object.entries(CHOICES).flatMap(([key, kinds]) =>
    options[key as keyof typeof CHOICES] ? [...kinds] : [],
  );
}

export function parseTerms(raw: string): string[] {
  const terms = [
    ...new Set(
      raw
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean),
    ),
  ];
  if (terms.length > MAX_TERMS) throw new ToolError(s.tooManyTerms(MAX_TERMS));
  if (terms.some((t) => t.length > MAX_TERM_LENGTH)) {
    throw new ToolError(s.termTooLong(MAX_TERM_LENGTH));
  }
  return terms.sort((a, b) => b.length - a.length);
}

/** What stands in for each kind, and how the notice counts it. */
const WORDS: Record<Kind, { label: string; count: (n: number) => string }> = {
  term: { label: s.labelTerm, count: s.countTerm },
  name: { label: s.labelName, count: s.countName },
  org: { label: s.labelOrg, count: s.countOrg },
  place: { label: s.labelPlace, count: s.countPlace },
  birthDate: { label: s.labelBirthDate, count: s.countBirthDate },
  date: { label: s.labelDate, count: s.countDate },
  age: { label: s.labelAge, count: s.countAge },
  email: { label: s.labelEmail, count: s.countEmail },
  url: { label: s.labelUrl, count: s.countUrl },
  username: { label: s.labelUsername, count: s.countUsername },
  secret: { label: s.labelSecret, count: s.countSecret },
  ssn: { label: s.labelSsn, count: s.countSsn },
  taxId: { label: s.labelTaxId, count: s.countTaxId },
  record: { label: s.labelRecord, count: s.countRecord },
  plan: { label: s.labelPlan, count: s.countPlan },
  account: { label: s.labelAccount, count: s.countAccount },
  license: { label: s.labelLicense, count: s.countLicense },
  vehicle: { label: s.labelVehicle, count: s.countVehicle },
  device: { label: s.labelDevice, count: s.countDevice },
  card: { label: s.labelCard, count: s.countCard },
  ip: { label: s.labelIp, count: s.countIp },
  biometric: { label: s.labelBiometric, count: s.countBiometric },
  photo: { label: s.labelPhoto, count: s.countPhoto },
  otherId: { label: s.labelOther, count: s.countOther },
  phone: { label: s.labelPhone, count: s.countPhone },
};

function repeatPerCharacter(value: string, mask: string): string {
  return Array.from(value, (ch) => (/\s/.test(ch) ? ch : mask)).join('');
}

/** Hides every letter and digit except the last four, keeping the separators. */
function keepLastFour(value: string): string {
  let keep = 4;
  const chars = Array.from(value);
  for (let i = chars.length - 1; i >= 0; i--) {
    const ch = chars[i] ?? '';
    if (/[0-9A-Za-z]/.test(ch)) {
      if (keep > 0) keep--;
      else chars[i] = '•';
    }
  }
  return chars.join('');
}

/**
 * A match as it is written in the result. `year` is one to keep. `whole` hides everything: part of
 * an identifier, such as its last four digits, is still an identifier under Safe Harbor.
 */
export function maskValue(
  value: string,
  kind: Kind,
  mask: Options['mask'],
  { year, whole = false }: { year?: string; whole?: boolean } = {},
): string {
  if (mask === 'label') return year ? s.labelYear(WORDS[kind].label, year) : WORDS[kind].label;
  const sign = { block: '█', asterisk: '*', partial: '•' }[mask];
  if (year) {
    return value
      .split(year)
      .map((part) => repeatPerCharacter(part, sign))
      .join(year);
  }
  if (mask === 'partial' && !whole) {
    if (kind === 'email') {
      const at = value.indexOf('@');
      return `${value.slice(0, 1)}${'•'.repeat(Math.max(at - 1, 1))}${value.slice(at)}`;
    }
    if (kind === 'card' || kind === 'phone') return keepLastFour(value);
  }
  return repeatPerCharacter(value, sign);
}

export function redact(text: string, options: Options, year?: number): Redaction {
  const matches = detect(text, {
    kinds: kindsFor(options),
    terms: parseTerms(options.terms),
    year,
  });
  const counts = Object.fromEntries(KINDS.map((kind) => [kind, 0])) as Record<Kind, number>;
  const keepYear = options.keepYear && options.look !== 'personal';
  const whole = options.look === 'health';
  const parts: string[] = [];
  let last = 0;
  for (const match of matches) {
    parts.push(text.slice(last, match.start));
    parts.push(
      maskValue(text.slice(match.start, match.end), match.kind, options.mask, {
        year: keepYear ? match.year : undefined,
        whole,
      }),
    );
    counts[match.kind]++;
    last = match.end;
  }
  parts.push(text.slice(last));
  return { output: parts.join(''), counts, matches };
}

/** "2 emails, 1 phone number", or nothing when nothing was found. */
export function listCounts(counts: Record<Kind, number>): string {
  return KINDS.filter((kind) => counts[kind] > 0)
    .map((kind) => WORDS[kind].count(counts[kind]))
    .join(s.listJoin);
}

export function redactForDisplay(text: string, options: Options, year?: number) {
  const { output, counts, matches } = redact(text, options, year);
  const list = listCounts(counts);
  if (options.look === 'health') {
    const left = leftovers(text, matches, { year });
    const pieces = [
      list ? s.redactedHealth(list) : s.nothingHealth,
      ...(left.length > 0 ? [s.leftovers(left.join(s.listJoin))] : []),
      s.healthReview,
    ];
    return { output, notice: { tone: 'warn' as const, text: pieces.join(' ') } };
  }
  return {
    output,
    notice: list
      ? { tone: 'ok' as const, text: s.redacted(list) }
      : { tone: 'warn' as const, text: s.nothingFound },
  };
}
