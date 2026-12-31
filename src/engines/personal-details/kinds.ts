/** What can be found. The comment is the paragraph of 45 CFR 164.514(b)(2)(i) it belongs to. */
export const KINDS = [
  'term', // listed by the person
  'name', // (A)
  'org', // (A) employers; (B) places that are named by who runs them
  'place', // (B)
  'birthDate', // (C)
  'date', // (C)
  'age', // (C) over 89 only
  'email', // (F)
  'url', // (N)
  'username', // (R)
  'secret', // not an identifier of a person, but never to be shared
  'ssn', // (G)
  'taxId', // (R)
  'record', // (H)
  'plan', // (I)
  'account', // (J)
  'license', // (K)
  'vehicle', // (L)
  'device', // (M)
  'card', // (J)
  'ip', // (O)
  'biometric', // (P)
  'photo', // (Q)
  'otherId', // (R)
  'phone', // (D) and (E): a fax number is written the same way
] as const;

/**
 * The order above is also the order of precedence, for two matches that overlap and have to be
 * joined: the joined match takes the kind that comes first. The loosest shapes come last.
 */
export type Kind = (typeof KINDS)[number];

export type Match = {
  start: number;
  end: number;
  kind: Kind;
  /** For a date whose year may be kept: that year. Never set when it would show an age over 89. */
  year?: string;
};

const rank = new Map<Kind, number>(KINDS.map((kind, index) => [kind, index]));
export const precedes = (a: Kind, b: Kind): boolean => (rank.get(a) ?? 0) < (rank.get(b) ?? 0);

/** Every kind: the 18 categories of the Safe Harbor list, and what else gives a person away. */
export const HEALTH_KINDS: readonly Kind[] = KINDS.filter((kind) => kind !== 'term');

/**
 * Personal details in ordinary text. Dates, web addresses, organisations and reference numbers are
 * left out: in a letter, a ticket or a log they are rarely personal, and hiding them all makes the
 * text useless.
 */
export const PERSONAL_KINDS: readonly Kind[] = HEALTH_KINDS.filter(
  (kind) => !['date', 'age', 'url', 'org', 'photo', 'otherId'].includes(kind),
);
