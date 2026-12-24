import { describe, expect, it } from 'vitest';
import { GROWTH_TIMEOUT, measureGrowth } from '@/lib/growth';
import { findCards, findEmails, findIps, findPhones, isIpv6, luhnValid } from './basic';
import { detect } from './detect';

const texts = (text: string, list: { start: number; end: number }[]) =>
  list.map((m) => text.slice(m.start, m.end));

describe('luhnValid', () => {
  it('accepts published test card numbers', () => {
    expect(luhnValid('4111111111111111')).toBe(true);
    expect(luhnValid('5555 5555 5555 4444')).toBe(true);
    expect(luhnValid('378282246310005')).toBe(true);
    expect(luhnValid('79927398713')).toBe(true);
  });
  it('rejects a wrong check digit and empty input', () => {
    expect(luhnValid('4111111111111112')).toBe(false);
    expect(luhnValid('79927398710')).toBe(false);
    expect(luhnValid('')).toBe(false);
  });
});

describe('findEmails', () => {
  it('finds ordinary addresses and trims sentence punctuation', () => {
    const text = 'Write to a.b+tag@mail.example.co.uk. Or x_y@example.org!';
    expect(texts(text, findEmails(text))).toEqual([
      'a.b+tag@mail.example.co.uk',
      'x_y@example.org',
    ]);
  });
  it('skips things that are not addresses', () => {
    const text = '@handle, user@localhost, a@b.c, me@-bad.com, @@, name@ example.com';
    expect(findEmails(text)).toEqual([]);
  });
  it('finds addresses with accented or non-Latin letters', () => {
    const text = 'From josé@exämple.com, ü@x.de and 用户@例子.中国.';
    expect(texts(text, findEmails(text))).toEqual(['josé@exämple.com', 'ü@x.de', '用户@例子.中国']);
  });
  it(
    'takes time in proportion to a long run without an @',
    () => {
      expect(findEmails('a'.repeat(2_000_000))).toEqual([]);
      const growth = measureGrowth((size) => 'a'.repeat(size), findEmails, {
        start: 10_000,
        max: 1_000_000,
      });
      expect(growth.ok, growth.detail).toBe(true);
    },
    GROWTH_TIMEOUT,
  );
  it(
    'takes time in proportion to the text with many @ signs',
    () => {
      expect(findEmails(`${'a'.repeat(60)}@`.repeat(1_000))).toEqual([]);
      const growth = measureGrowth((size) => `${'a'.repeat(60)}@`.repeat(size), findEmails, {
        start: 100,
        max: 30_000,
      });
      expect(growth.ok, growth.detail).toBe(true);
    },
    GROWTH_TIMEOUT,
  );
});

describe('findCards', () => {
  it('finds grouped and plain card numbers that pass Luhn', () => {
    const text = 'Visa 4111 1111 1111 1111, MC 5555-5555-5555-4444, Amex 378282246310005.';
    expect(texts(text, findCards(text))).toEqual([
      '4111 1111 1111 1111',
      '5555-5555-5555-4444',
      '378282246310005',
    ]);
  });
  it('ignores digit runs that fail Luhn, mix separators or touch letters', () => {
    expect(findCards('Order 4111111111111112')).toEqual([]);
    expect(findCards('4111 1111-1111 1111')).toEqual([]);
    expect(findCards('id4111111111111111')).toEqual([]);
    expect(findCards('123456789012')).toEqual([]);
  });
});

describe('isIpv6', () => {
  it('accepts full, shortened and IPv4-mapped forms', () => {
    expect(isIpv6('2001:0db8:85a3:0000:0000:8a2e:0370:7334')).toBe(true);
    expect(isIpv6('2001:db8::1')).toBe(true);
    expect(isIpv6('::1')).toBe(true);
    expect(isIpv6('::ffff:192.0.2.1')).toBe(true);
    expect(isIpv6('fe80::')).toBe(true);
  });
  it('rejects times, too many groups and double ::', () => {
    expect(isIpv6('12:30:45')).toBe(false);
    expect(isIpv6('1:2:3:4:5:6:7:8:9')).toBe(false);
    expect(isIpv6('1::2::3')).toBe(false);
    expect(isIpv6('12345::1')).toBe(false);
    expect(isIpv6('::ffff:999.0.2.1')).toBe(false);
    expect(isIpv6('1:2:3:4:5:6:7::8')).toBe(false);
  });
});

describe('findIps', () => {
  it('finds IPv4 and IPv6 addresses', () => {
    const text = 'From 203.0.113.42, then 2001:db8::8a2e:370:7334. Loopback ::1 and 10.0.0.1.';
    expect(texts(text, findIps(text))).toEqual([
      '2001:db8::8a2e:370:7334',
      '::1',
      '203.0.113.42',
      '10.0.0.1',
    ]);
  });
  it('rejects octets over 255 and longer dotted numbers', () => {
    expect(findIps('256.1.1.1 and 1.2.3.4.5 and v1.2.3.4')).toEqual([]);
  });
  it('takes an IPv4-mapped IPv6 address as one match', () => {
    const text = 'peer ::ffff:192.0.2.1 left';
    expect(texts(text, detect(text, { kinds: ['ip'] }))).toEqual(['::ffff:192.0.2.1']);
  });
  it(
    'takes time in proportion to a long hex run',
    () => {
      expect(findIps('ab'.repeat(100_000))).toEqual([]);
      const growth = measureGrowth((size) => 'ab'.repeat(size), findIps, {
        start: 5_000,
        max: 1_000_000,
      });
      expect(growth.ok, growth.detail).toBe(true);
    },
    GROWTH_TIMEOUT,
  );
});

describe('long digit runs', () => {
  it(
    'are scanned for phones and cards in time that grows with their length',
    () => {
      const text = '7'.repeat(1_000_000);
      expect(findPhones(text)).toEqual([]);
      expect(findCards(text)).toEqual([]);
      for (const find of [findPhones, findCards]) {
        const growth = measureGrowth((size) => '7'.repeat(size), find, {
          start: 10_000,
          max: 1_000_000,
        });
        expect(growth.ok, `${find.name}: ${growth.detail}`).toBe(true);
      }
    },
    GROWTH_TIMEOUT,
  );
});

describe('findPhones', () => {
  it('finds formatted numbers in several national styles', () => {
    const text =
      'US +1 (415) 555-0132; UK +44 20 7946 0958; FR 01.23.45.67.89; DE 030 1234567; plain 4155550132.';
    expect(texts(text, findPhones(text))).toEqual([
      '+1 (415) 555-0132',
      '+44 20 7946 0958',
      '01.23.45.67.89',
      '030 1234567',
      '4155550132',
    ]);
  });
  it('leaves dates, prices, short numbers and long IDs alone', () => {
    expect(findPhones('2024-05-01, 01/05/2024, 3.14159, 58213, 1234567, 1234567890123456')).toEqual(
      [],
    );
  });
});
