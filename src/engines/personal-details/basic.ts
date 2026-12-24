/**
 * The details whose own shape gives them away: email addresses, payment cards, IP addresses and
 * phone numbers. Written as scanners, so a large paste takes time in proportion to its length.
 */
import type { Match } from './kinds';

// Letters and digits in any script: internationalised addresses (josé@exämple.com) are as
// personal as ASCII ones.
const LOCAL_CHAR = /[\p{L}\p{M}\p{N}._%+-]/u;
const DOMAIN_CHAR = /[\p{L}\p{M}\p{N}.-]/u;
const DIGIT = /[0-9]/;
const WORD = /[A-Za-z0-9_]/;

/** Luhn checksum over the digits of a string (other characters are ignored). */
export function luhnValid(text: string): boolean {
  const digits = text.replace(/\D/g, '');
  let sum = 0;
  for (let i = 0; i < digits.length; i++) {
    let d = digits.charCodeAt(digits.length - 1 - i) - 48;
    if (i % 2 === 1) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    sum += d;
  }
  return digits.length > 0 && sum % 10 === 0;
}

/**
 * Emails are found by expanding outwards from each "@" rather than with one regular expression:
 * a pattern that starts with a character class re-scans long runs of letters from every position,
 * which is quadratic on a large paste.
 */
export function findEmails(text: string): Match[] {
  const found: Match[] = [];
  let from = 0;
  for (;;) {
    const at = text.indexOf('@', from);
    if (at < 0) break;
    from = at + 1;
    let start = at;
    while (start > 0 && at - start < 64 && LOCAL_CHAR.test(text[start - 1] ?? '')) start--;
    let end = at + 1;
    while (end < text.length && end - at < 254 && DOMAIN_CHAR.test(text[end] ?? '')) end++;
    while (start < at && text[start] === '.') start++;
    while (end > at + 1 && /[.-]/.test(text[end - 1] ?? '')) end--;
    if (start === at) continue;
    const domain = text.slice(at + 1, end);
    const labels = domain.split('.');
    const tld = labels[labels.length - 1] ?? '';
    if (labels.length < 2 || !/^[\p{L}\p{M}]{2,63}$/u.test(tld)) continue;
    if (labels.some((label) => label === '' || label.startsWith('-') || label.endsWith('-'))) {
      continue;
    }
    found.push({ start, end, kind: 'email' });
    from = end;
  }
  return found;
}

/**
 * Like matchAll, but a match the caller rejects is retried from the next character, so a rejected
 * candidate cannot swallow a real one that starts inside it. `accept` returns how many characters
 * of the candidate to keep, or 0 to reject it.
 */
export function scan(
  text: string,
  pattern: RegExp,
  accept: (value: string, start: number) => number,
) {
  const found: { start: number; end: number }[] = [];
  pattern.lastIndex = 0;
  for (let m = pattern.exec(text); m; m = pattern.exec(text)) {
    const length = accept(m[0], m.index);
    if (length > 0) {
      found.push({ start: m.index, end: m.index + length });
      pattern.lastIndex = m.index + length;
    } else {
      pattern.lastIndex = m.index + 1;
    }
  }
  return found;
}

const whole = (ok: boolean, value: string) => (ok ? value.length : 0);

function isWordCode(code: number): boolean {
  return (
    (code >= 48 && code <= 57) ||
    (code >= 65 && code <= 90) ||
    (code >= 97 && code <= 122) ||
    code === 95
  );
}

const CARD_AT = /\d(?:[ -]?\d){12,18}(?!\w)/y;

function acceptCard(value: string): number {
  const separators = value.match(/[ -]/g) ?? [];
  // A card number is written with one kind of separator, if any.
  if (separators.length > 0 && new Set(separators).size > 1) return 0;
  // The run may continue past the card ("4111 1111 1111 1111 2024"): try the longest prefix
  // that ends at a group boundary and passes the checksum.
  const ends = [value.length];
  for (let i = value.length - 1; i > 0; i--) if (value[i] === ' ' || value[i] === '-') ends.push(i);
  for (const end of ends) {
    const digits = value.slice(0, end).replace(/\D/g, '').length;
    if (digits >= 13 && luhnValid(value.slice(0, end))) return end;
  }
  return 0;
}

export function findCards(text: string): Match[] {
  const found: Match[] = [];
  let prevWord = false;
  for (let i = 0; i < text.length; i++) {
    const code = text.charCodeAt(i);
    if (code >= 48 && code <= 57 && !prevWord) {
      let runEnd = i + 1;
      while (
        runEnd < text.length &&
        text.charCodeAt(runEnd) >= 48 &&
        text.charCodeAt(runEnd) <= 57
      ) {
        runEnd++;
      }
      if (runEnd - i > 19) {
        i = runEnd - 1;
        prevWord = true;
        continue;
      }
      CARD_AT.lastIndex = i;
      const m = CARD_AT.exec(text);
      if (m) {
        const length = acceptCard(m[0]);
        if (length > 0) {
          found.push({ start: i, end: i + length, kind: 'card' });
          i += length - 1;
          prevWord = true;
          continue;
        }
      }
    }
    prevWord = isWordCode(code);
  }
  return found;
}

const OCTET = '(?:25[0-5]|2[0-4]\\d|1\\d\\d|[1-9]?\\d)';
const IPV4 = new RegExp(`${OCTET}(?:\\.${OCTET}){3}`, 'g');

export function isIpv6(candidate: string): boolean {
  let text = candidate;
  const lastColon = text.lastIndexOf(':');
  const tail = text.slice(lastColon + 1);
  // An embedded IPv4 address (::ffff:192.0.2.1) stands for the last two groups.
  if (tail.includes('.')) {
    if (!new RegExp(`^${OCTET}(?:\\.${OCTET}){3}$`).test(tail)) return false;
    text = `${text.slice(0, lastColon + 1)}0:0`;
  }
  const halves = text.split('::');
  if (halves.length > 2) return false;
  const groups = halves.flatMap((half) => (half === '' ? [] : half.split(':')));
  if (!groups.every((g) => /^[0-9A-Fa-f]{1,4}$/.test(g))) return false;
  return halves.length === 2 ? groups.length < 8 : groups.length === 8;
}

export function findIps(text: string): Match[] {
  const found: Match[] = [];
  for (const m of text.matchAll(/[0-9A-Fa-f:.]+/g)) {
    let candidate = m[0];
    let start = m.index;
    // Trailing full stops belong to the sentence, not the address.
    while (candidate.endsWith('.')) candidate = candidate.slice(0, -1);
    while (candidate.startsWith('.')) {
      candidate = candidate.slice(1);
      start++;
    }
    const end = start + candidate.length;
    if ((candidate.match(/:/g) ?? []).length < 2 || !/[0-9A-Fa-f]/.test(candidate)) continue;
    if (WORD.test(text[start - 1] ?? '') || WORD.test(text[end] ?? '')) continue;
    if (!isIpv6(candidate)) continue;
    found.push({ start, end, kind: 'ip' });
  }
  const v4 = scan(text, IPV4, (value, start) => {
    const end = start + value.length;
    const before = text[start - 1] ?? '';
    const after = text[end] ?? '';
    if (WORD.test(before) || WORD.test(after)) return 0;
    if (before === '.' && DIGIT.test(text[start - 2] ?? '')) return 0;
    return whole(!(after === '.' && DIGIT.test(text[end + 1] ?? '')), value);
  });
  for (const m of v4) found.push({ ...m, kind: 'ip' });
  return found;
}

// Sticky match checked only at non-[\w+] boundaries (no RegExp lookbehind, for Safari < 16.4),
// with >15-digit runs skipped in linear time before running the group matcher.
const PHONE_AT = /(?:\+\d{1,3}[ .-]?)?(?:\(\d{1,4}\)[ .-]?)?\d{2,4}(?:[ .-]?\d{2,5}){1,4}(?!\w)/y;

function isValidPhone(value: string): boolean {
  const digits = value.replace(/\D/g, '').length;
  if (digits < 7 || digits > 15) return false;
  if (!/[+() .-]/.test(value) && digits < 10) return false;
  // Dates and decimal numbers look like separated digit groups.
  if (/^\d{4}-\d{2}-\d{2}$/.test(value) || /^\d{2}[./-]\d{2}[./-]\d{4}$/.test(value)) return false;
  return !/^\d+\.\d+$/.test(value);
}

export function findPhones(text: string): Match[] {
  const found: Match[] = [];
  let prevBlocked = false;
  for (let i = 0; i < text.length; i++) {
    const code = text.charCodeAt(i);
    const isStartChar = (code >= 48 && code <= 57) || code === 43 || code === 40;
    if (isStartChar && !prevBlocked) {
      if (code >= 48 && code <= 57) {
        let runEnd = i + 1;
        while (
          runEnd < text.length &&
          text.charCodeAt(runEnd) >= 48 &&
          text.charCodeAt(runEnd) <= 57
        ) {
          runEnd++;
        }
        if (runEnd - i > 15) {
          i = runEnd - 1;
          prevBlocked = true;
          continue;
        }
      }
      PHONE_AT.lastIndex = i;
      const m = PHONE_AT.exec(text);
      if (m && isValidPhone(m[0])) {
        found.push({ start: i, end: i + m[0].length, kind: 'phone' });
        i += m[0].length - 1;
        prevBlocked = true;
        continue;
      }
    }
    prevBlocked = isWordCode(code) || code === 43;
  }
  return found;
}

const FORMATTED_PHONE =
  /(?:\+?1[ .-]?)?(?:\(\d{3}\)[ -]?|\d{3}[ .-])\d{3}[ .-]\d{4}(?!\d)(?:,?\s?(?:x|ext\.?|extension)\s?\d{1,6}(?!\d))?/gi;

/**
 * North American numbers written in groups. `findPhones` takes the longest run of groups it can
 * and gives up when that is too long for a phone number; this one still finds the number when
 * another stands right after it, as in the row of a table.
 */
export function findFormattedPhones(text: string): Match[] {
  return scan(text, FORMATTED_PHONE, (value, start) =>
    whole(!/[\w+]/.test(text[start - 1] ?? ''), value),
  ).map((m) => ({ ...m, kind: 'phone' }));
}
