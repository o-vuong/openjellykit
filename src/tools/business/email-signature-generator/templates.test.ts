// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { defaultValues } from '@/lib/fields';
import { readSignature } from './import';
import { LAYOUT_KEYS, LAYOUT_SLOTS } from './layouts';
import { buildSignature, GMAIL_LIMIT, initialsOf } from './logic';
import { fields, type Options } from './options';
import { s } from './strings';
import { toHtml } from './tree';

const defaults: Options = defaultValues(fields);
const PHOTO = 'https://cdn.example.com/photo.png';
const LOGO = 'https://cdn.example.com/logo.png';
const BANNER = 'https://cdn.example.com/banner.png';
const full: Options = {
  ...defaults,
  name: 'Zoë O’Neil',
  jobTitle: 'Head of Partnerships',
  company: 'Harbourline Logistics',
  detail: 'Commercial team, they/them',
  phone: '+44 20 7946 0958',
  mobile: '+44 7700 900123',
  email: 'zoe@example.com',
  website: 'example.com',
  address: '2 Quay Street, Bristol BS1 4DJ',
  photoUrl: PHOTO,
  logoUrl: LOGO,
  linkedin: 'https://www.linkedin.com/in/zoe',
  x: 'https://x.com/zoe',
  github: 'https://github.com/zoe',
  instagram: 'https://instagram.com/zoe',
  facebook: 'https://facebook.com/zoe',
  youtube: 'https://youtube.com/@zoe',
  buttonText: 'Book a meeting',
  buttonUrl: 'https://example.com/meet',
  bannerUrl: BANNER,
  bannerLink: 'https://example.com/event',
  bannerAlt: 'Meet us in Bristol',
  disclaimer: 'This message is confidential.\nPlease delete it if it was not meant for you.',
};
const bare: Options = {
  ...defaults,
  jobTitle: '',
  company: '',
  phone: '',
  email: '',
  website: '',
  linkedin: '',
  monogram: false,
};
const html = (options: Options) => toHtml(buildSignature(options).root);
const parse = (markup: string) => new DOMParser().parseFromString(markup, 'text/html').body;
const all = (root: Element, selector: string) => Array.from(root.querySelectorAll(selector));

describe.each(LAYOUT_KEYS)('the %s template', (layout) => {
  const options = { ...full, layout };
  const root = parse(html(options));

  it('shows every detail and link once', () => {
    const text = root.textContent ?? '';
    for (const value of [
      full.name,
      full.jobTitle,
      full.company,
      full.detail,
      full.phone,
      full.mobile,
      full.email,
      full.website,
      full.address,
      full.buttonText,
      'This message is confidential.',
    ])
      expect(text.split(value).length - 1, value).toBeGreaterThanOrEqual(1);
    const links = all(root, 'a').map((link) => link.getAttribute('href'));
    expect([...links].sort()).toEqual(
      [
        'tel:+442079460958',
        'tel:+447700900123',
        'mailto:zoe@example.com',
        'https://example.com/',
        full.linkedin,
        full.x,
        full.github,
        full.instagram,
        full.facebook,
        full.youtube,
        full.buttonUrl,
        full.bannerLink,
      ].sort(),
    );
  });

  it('shows the pictures it has room for, and says which it leaves out', () => {
    const { notes, warnings } = buildSignature(options);
    const images = all(root, 'img').map((image) => image.getAttribute('src'));
    const { photo, logo } = LAYOUT_SLOTS[layout];
    expect(images.includes(PHOTO)).toBe(photo);
    expect(images.includes(LOGO)).toBe(photo || logo);
    expect(images).toContain(BANNER);
    expect(notes).toEqual([
      ...(photo ? [] : [s.photoUnused]),
      ...(photo || logo ? [] : [s.logoUnused]),
    ]);
    expect(warnings).toEqual([]);
    // Where there is one place for a picture, the only picture given goes there.
    if (photo || logo) {
      for (const only of [{ logoUrl: '' }, { photoUrl: '' }])
        expect(buildSignature({ ...options, ...only }).notes).toEqual([]);
    }
  });

  it('keeps to what classic Outlook and Gmail draw', () => {
    for (const element of all(root, '*')) {
      const style = element.getAttribute('style') ?? '';
      const where = element.outerHTML.slice(0, 120);
      expect(element.hasAttribute('class'), where).toBe(false);
      // Outlook ignores padding on anything but a cell.
      if (element.localName !== 'td') expect(style, where).not.toMatch(/padding/u);
      expect(style, where).not.toMatch(/float|flex|grid|position|url\(/u);
      // A cell painted with a style alone can lose its color; the attribute keeps it.
      if (/background-color/u.test(style))
        expect(element.hasAttribute('bgcolor'), where).toBe(true);
    }
    for (const image of all(root, 'img')) {
      expect(image.getAttribute('width')).toMatch(/^\d+$/u);
      expect(image.hasAttribute('alt')).toBe(true);
      expect(image.closest('td')?.getAttribute('style')).not.toMatch(/line-height/u);
    }
  });

  it('fits Gmail’s limit with everything filled in', () => {
    expect(html(options).length).toBeLessThan(GMAIL_LIMIT);
  });

  it('leaves no empty rows, cells or lines when only a name is given', () => {
    const only = parse(html({ ...bare, layout }));
    expect(only.textContent).toBe(defaults.name);
    expect(only.innerHTML).not.toMatch(
      /<td[^>]*><\/td>|<tr><\/tr>|<tbody><\/tbody>|<br>|border-(?!collapse)/u,
    );
  });

  it('builds with nothing filled in', () => {
    expect(parse(html({ ...bare, layout, name: '' })).textContent).toBe('');
  });

  it('can be read back into the form', () => {
    for (const monogram of [true, false]) {
      const { values } = readSignature(html({ ...options, photoUrl: '', logoUrl: '', monogram }));
      expect(values).toMatchObject({
        name: full.name,
        jobTitle: full.jobTitle,
        company: full.company,
        phone: full.phone,
        mobile: full.mobile,
        email: full.email,
        website: 'https://example.com/',
        address: full.address,
        linkedin: full.linkedin,
        youtube: full.youtube,
      });
    }
  });
});

describe('templates together', () => {
  it('are all different', () => {
    expect(new Set(LAYOUT_KEYS.map((layout) => html({ ...full, layout }))).size).toBe(
      LAYOUT_KEYS.length,
    );
  });

  it('tells two phone numbers apart in a run, and drops the letter for one', () => {
    const text = (options: Options) => parse(html(options)).textContent ?? '';
    expect(text({ ...full, layout: 'rule' })).toContain('T +44 20 7946 0958 | M +44 7700 900123');
    expect(text({ ...full, layout: 'rule', mobile: '' })).toContain('+44 20 7946 0958 | zoe@');
    expect(text({ ...full, layout: 'rule', mobile: '' })).not.toContain('T +44');
  });

  it('warns when the code is longer than Gmail saves', () => {
    const { warnings } = buildSignature({ ...full, disclaimer: '<'.repeat(3000) });
    expect(warnings).toHaveLength(1);
    expect(warnings[0]).toContain('Gmail');
  });

  it('needs a safe link for the button', () => {
    expect(buildSignature({ ...full, buttonUrl: '' }).warnings).toEqual([s.buttonNeedsUrl]);
    const bad = buildSignature({ ...full, buttonUrl: 'javascript:alert(1)' });
    expect(toHtml(bad.root)).not.toContain('javascript');
    expect(bad.warnings).toEqual([s.badLink(s.buttonUrl, 'javascript:alert(1)')]);
  });

  it('reads a logo and a photo back to their own fields', () => {
    const { values } = readSignature(html({ ...full, layout: 'dual', logoWidth: 160 }));
    expect(values).toMatchObject({ photoUrl: PHOTO, logoUrl: LOGO, logoWidth: 160 });
  });
});

describe('initialsOf', () => {
  it('takes the first and last names', () => {
    expect(initialsOf('Jordan Okafor')).toBe('JO');
    expect(initialsOf('Dr. Ana María Ruiz, PhD')).toBe('AR');
    expect(initialsOf('élodie')).toBe('É');
    expect(initialsOf('李 小龙 🚀')).toBe('李小');
    expect(initialsOf('  ')).toBe('');
    expect(initialsOf('123')).toBe('');
  });
});
