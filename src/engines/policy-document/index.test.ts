import { describe, expect, it } from 'vitest';
import {
  bullets,
  effectiveLine,
  emailWarnings,
  escapeMarkdown,
  formatDate,
  isEmail,
  listLines,
  paragraph,
  toHtmlDocument,
  toMarkdown,
  toPlainText,
  type Policy,
} from './index';

const policy: Policy = {
  title: 'Terms <of> Service',
  effective: 'Effective date: 5 December 2026',
  sections: [
    { heading: 'Using *us*', blocks: [paragraph('Be kind & fair.'), bullets(['one', '<two>'])] },
    { heading: 'Contact', blocks: [paragraph('Write to us.')] },
  ],
};

describe('helpers', () => {
  it('formats dates and the effective line', () => {
    const day = new Date(Date.UTC(2026, 11, 5, 12));
    expect(formatDate(day)).toBe('5 December 2026');
    expect(effectiveLine('', day)).toBe('Effective date: 5 December 2026');
    expect(effectiveLine(' 1 May 2027 ', day)).toBe('Effective date: 1 May 2027');
  });

  it('checks email addresses', () => {
    expect(isEmail('a@b.co')).toBe(true);
    expect(isEmail('a b@c.d')).toBe(false);
    expect(emailWarnings('')).toEqual([]);
    expect(emailWarnings('a@b.co')).toEqual([]);
    expect(emailWarnings('nope')).toEqual([
      '“nope” does not look like an email address, so check the contact details.',
    ]);
  });

  it('reads the lines of a list box', () => {
    expect(listLines('- one\n\n* two\r\n• three  ')).toEqual(['one', 'two', 'three']);
    expect(listLines('a\nb\nc', 2)).toEqual(['a', 'b']);
  });
});

describe('writers', () => {
  it('writes Markdown with formatting characters escaped', () => {
    expect(escapeMarkdown('a*b_c')).toBe('a\\*b\\_c');
    expect(toMarkdown(policy)).toBe(
      '# Terms \\<of\\> Service\n\n_Effective date: 5 December 2026_\n\n## 1. Using \\*us\\*\n\nBe kind & fair.\n\n- one\n- \\<two\\>\n\n## 2. Contact\n\nWrite to us.\n',
    );
  });

  it('writes plain text', () => {
    expect(toPlainText(policy)).toBe(
      'TERMS <OF> SERVICE\n\nEffective date: 5 December 2026\n\n1. Using *us*\n\nBe kind & fair.\n\n- one\n- <two>\n\n2. Contact\n\nWrite to us.\n',
    );
  });

  it('writes an HTML page with every value escaped', () => {
    const html = toHtmlDocument(policy);
    expect(html.startsWith('<!doctype html>\n<html lang="en">')).toBe(true);
    expect(html).toContain('<title>Terms &lt;of&gt; Service</title>');
    expect(html).toContain('<h2>1. Using *us*</h2>');
    expect(html).toContain('<p>Be kind &amp; fair.</p>');
    expect(html).toContain('<ul><li>one</li><li>&lt;two&gt;</li></ul>');
  });
});
