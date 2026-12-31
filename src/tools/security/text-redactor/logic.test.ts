import { describe, expect, it } from 'vitest';
import { HEALTH_KINDS, type Kind } from '@/engines/personal-details';
import { ToolError } from '@/lib/errors';
import { defaultValues, isVisible } from '@/lib/fields';
import { GROWTH_TIMEOUT, measureGrowth } from '@/lib/growth';
import { CHOICES, kindsFor, listCounts, parseTerms, redact, redactForDisplay } from './logic';
import { fields, type Options } from './options';
import { s } from './strings';

const PERSONAL: Options = defaultValues(fields);
const HEALTH: Options = { ...PERSONAL, look: 'health' };
/** Only the four kinds whose shape alone gives them away. */
const ALL: Options = {
  ...PERSONAL,
  look: 'custom',
  ...(Object.fromEntries(Object.keys(CHOICES).map((key) => [key, false])) as Record<
    keyof typeof CHOICES,
    boolean
  >),
  emails: true,
  phones: true,
  cards: true,
  ips: true,
};
const some = (counts: Record<Kind, number>) =>
  Object.fromEntries(Object.entries(counts).filter(([, n]) => n > 0));

describe('parseTerms', () => {
  it('trims, drops blanks and duplicates, and puts longer terms first', () => {
    expect(parseTerms(' Priya \n\nPriya Natarajan\r\nPriya\n')).toEqual([
      'Priya Natarajan',
      'Priya',
    ]);
  });
  it('limits the number and length of terms', () => {
    const many = Array.from({ length: 201 }, (_, i) => `t${i}`).join('\n');
    expect(() => parseTerms(many)).toThrow(ToolError);
    expect(() => parseTerms(many)).toThrow(s.tooManyTerms(200));
    expect(() => parseTerms('x'.repeat(201))).toThrow(s.termTooLong(200));
  });
});

describe('redact', () => {
  it('replaces each kind with its label and counts it', () => {
    const { output, counts } = redact(
      'Mail ann@example.com, call +1 415 555 0132, card 4111111111111111, ip 192.168.0.1.',
      ALL,
    );
    expect(output).toBe('Mail [EMAIL], call [PHONE], card [CARD], ip [IP].');
    expect(some(counts)).toEqual({ email: 1, phone: 1, card: 1, ip: 1 });
  });

  it('honours each toggle', () => {
    const text = 'ann@example.com +1 415 555 0132 4111111111111111 192.168.0.1';
    expect(redact(text, { ...ALL, emails: false }).output).toBe(
      'ann@example.com [PHONE] [CARD] [IP]',
    );
    expect(redact(text, { ...ALL, phones: false }).output).toBe(
      '[EMAIL] +1 415 555 0132 [CARD] [IP]',
    );
    expect(redact(text, { ...ALL, cards: false }).output).toBe(
      '[EMAIL] [PHONE] 4111111111111111 [IP]',
    );
    expect(redact(text, { ...ALL, ips: false }).output).toBe('[EMAIL] [PHONE] [CARD] 192.168.0.1');
  });

  it('keeps a valid card from being taken as a phone number', () => {
    expect(redact('4111 1111 1111 1111', ALL).output).toBe('[CARD]');
  });

  it('masks with blocks and asterisks, one per character, keeping spaces', () => {
    expect(redact('card 4111 1111 1111 1111', { ...ALL, mask: 'block' }).output).toBe(
      'card ████ ████ ████ ████',
    );
    expect(redact('to ann@example.com', { ...ALL, mask: 'asterisk' }).output).toBe(
      `to ${'*'.repeat(15)}`,
    );
  });

  it('keeps the last four digits and the domain with the partial mask', () => {
    const options: Options = { ...ALL, mask: 'partial' };
    expect(redact('4111 1111 1111 1111', options).output).toBe('•••• •••• •••• 1111');
    expect(redact('+1 (415) 555-0132', options).output).toBe('+• (•••) •••-0132');
    expect(redact('ann@example.com', options).output).toBe('a••@example.com');
    expect(redact('10.0.0.1', options).output).toBe('••••••••');
  });

  it('hides listed terms in any case, including non-Latin and astral text', () => {
    const options: Options = { ...ALL, terms: 'priya natarajan\nПРОЕКТ\n🦊 fox' };
    expect(redact('Priya Natarajan runs Проект Ω; the 🦊 FOX team.', options).output).toBe(
      '[REDACTED] runs [REDACTED] Ω; the [REDACTED] team.',
    );
    expect(redact('a.b*c (x)', { ...ALL, terms: 'b*c\n(x)' }).output).toBe(
      'a.[REDACTED] [REDACTED]',
    );
  });

  it('joins overlapping matches so nothing is left showing', () => {
    const { output, counts } = redact('ann@example.com', { ...ALL, terms: 'example' });
    expect(output).toBe('[REDACTED]');
    expect(some(counts)).toEqual({ term: 1 });
    expect(redact('Mail priya.n@example.com', { ...ALL, terms: 'Priya' }).output).toBe(
      'Mail [REDACTED]',
    );
  });

  it('returns empty and plain text unchanged', () => {
    expect(redact('', ALL).output).toBe('');
    expect(redact('   \n  ', ALL).output).toBe('   \n  ');
    expect(redact('Nothing to see here, café 🙂.', ALL).output).toBe(
      'Nothing to see here, café 🙂.',
    );
  });

  it(
    'handles a large paste with many matches in time that grows with its length',
    () => {
      const line = 'User ann@example.com from 10.0.0.1 paid with 4111111111111111.\n';
      const { counts } = redact(line.repeat(40_000), ALL);
      expect(some(counts)).toEqual({ email: 40_000, card: 40_000, ip: 40_000 });
      const growth = measureGrowth(
        (size) => line.repeat(size),
        (text) => redact(text, ALL),
        { start: 100, max: 40_000 },
      );
      expect(growth.ok, growth.detail).toBe(true);
    },
    GROWTH_TIMEOUT,
  );

  it('redacts the sample completely', () => {
    const { output, counts } = redact(s.sample, HEALTH, 2026);
    expect(output).not.toMatch(
      /4111|555-0132|natarajan|203\.0\.113|2001:db8|Priya|Dana|Sam\b|Jane|Kowalczyk|1961|00482913|412-55|1EG4|11\/02|Mercy|Springfield|62704|Rao|95/i,
    );
    expect(output).toContain('[LOCATION], IL [LOCATION]');
    expect(counts.card).toBe(2);
    expect(counts.ip).toBe(2);
    expect(redact(s.sample, PERSONAL, 2026).output).not.toMatch(/4111|Priya|Kowalczyk|412-55|1961/);
  });
});

describe('what is looked for', () => {
  it('is every kind when every switch is on', () => {
    expect(new Set(kindsFor({ ...PERSONAL, look: 'custom' }))).toEqual(new Set(HEALTH_KINDS));
    expect(kindsFor(ALL)).toEqual(['email', 'phone', 'card', 'account', 'ip']);
  });
  it('shows the switches only when they count', () => {
    for (const key of Object.keys(CHOICES) as (keyof typeof CHOICES)[]) {
      expect(isVisible(fields[key], PERSONAL)).toBe(false);
      expect(isVisible(fields[key], HEALTH)).toBe(false);
      expect(isVisible(fields[key], ALL)).toBe(true);
    }
    expect(isVisible(fields.keepYear, PERSONAL)).toBe(false);
    expect(isVisible(fields.keepYear, HEALTH)).toBe(true);
    expect(isVisible(fields.keepYear, ALL)).toBe(false);
  });
});

describe('the health list', () => {
  const run = (text: string, change: Partial<Options> = {}) =>
    redact(text, { ...HEALTH, ...change }, 2026).output;

  it('keeps no part of an identifier, whatever the mask', () => {
    const text = 'jane@example.org 217-555-0148 4111 1111 1111 1111';
    expect(run(text, { mask: 'partial' })).toBe(
      '•••••••••••••••• •••••••••••• •••• •••• •••• ••••',
    );
  });
  it('keeps the year only when asked, and never one that shows an age over 89', () => {
    const text = 'Admitted 11/02/2026, DOB 03/14/1931, was 95 years old.';
    expect(run(text)).toBe('Admitted [DATE], DOB [DATE OF BIRTH], was [AGE 90 OR OLDER].');
    expect(run(text, { keepYear: true })).toBe(
      'Admitted [DATE, 2026], DOB [DATE OF BIRTH], was [AGE 90 OR OLDER].',
    );
    expect(run('on March 3, 2026', { keepYear: true, mask: 'block' })).toBe('on █████ ██ 2026');
  });
  it('always asks for a person to read the result, and points at what is left', () => {
    const { notice } = redactForDisplay('Seen with Oduya, MRN 48213.', HEALTH, 2026);
    expect(notice.tone).toBe('warn');
    expect(notice.text).toBe(
      `${s.redactedHealth('1 record number')} ${s.leftovers('Oduya')} ${s.healthReview}`,
    );
    expect(redactForDisplay('hello', HEALTH, 2026).notice.text).toBe(
      `${s.nothingHealth} ${s.healthReview}`,
    );
  });
  it('never says that the result meets HIPAA', () => {
    const words = Object.values(s).filter((value): value is string => typeof value === 'string');
    for (const text of words) expect(text).not.toMatch(/HIPAA[- ]compliant|compl(?:y|ies) with/i);
  });
});

describe('redactForDisplay', () => {
  it('lists what was redacted', () => {
    const { counts } = redact('ann@example.com bob@example.com 415-555-0132', PERSONAL);
    expect(listCounts(counts)).toBe(['2 emails', '1 phone number'].join(s.listJoin));
  });
  it('warns when nothing matched', () => {
    expect(redactForDisplay('hello', PERSONAL).notice).toEqual({
      tone: 'warn',
      text: s.nothingFound,
    });
    expect(redactForDisplay('ann@example.com', PERSONAL).notice.tone).toBe('ok');
  });
});
