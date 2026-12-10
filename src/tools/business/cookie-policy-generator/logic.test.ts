import { describe, expect, it } from 'vitest';
import { toPlainText } from '@/engines/policy-document';
import { defaultValues } from '@/lib/fields';
import { buildPolicy } from './logic';
import { fields, type Options } from './options';

const defaults: Options = defaultValues(fields);
const today = new Date(Date.UTC(2026, 11, 5, 12));
const headings = (options: Options) =>
  buildPolicy(options, today).policy.sections.map((section) => section.heading);
const text = (options: Options) => toPlainText(buildPolicy(options, today).policy);
const essentialOnly: Options = {
  ...defaults,
  preferences: false,
  analytics: false,
  advertising: false,
  social: false,
};

describe('buildPolicy', () => {
  it('writes a policy for preference and analytics cookies behind a banner', () => {
    const { policy, warnings } = buildPolicy(defaults, today);
    expect(warnings).toEqual([]);
    expect(policy.effective).toBe('Effective date: 5 December 2026');
    const out = toPlainText(policy);
    expect(out).toContain('how Harbourline Studio uses cookies on harbourline.example');
    expect(out).toContain('- Essential cookies.');
    expect(out).toContain('- Preference cookies.');
    expect(out).toContain('- Analytics cookies.');
    expect(out).not.toContain('Advertising cookies.');
    expect(out).toContain('a banner asks which kinds of cookies you accept');
    expect(out).toContain('local storage');
    expect(headings(defaults)).toEqual([
      'About this policy',
      'What cookies are',
      'The cookies we use',
      'Cookies set by other companies',
      'Your choices',
      'Personal data',
      'Changes to this policy',
      'Contact',
    ]);
  });

  it('says so when only essential cookies are used', () => {
    const out = text(essentialOnly);
    expect(out).toContain('We use only essential cookies.');
    expect(out).toContain('You can block or delete cookies in your browser’s settings, either');
    expect(headings(essentialOnly)).not.toContain('Cookies set by other companies');
    expect(buildPolicy({ ...essentialOnly, consent: 'none' }, today).warnings).toEqual([]);
  });

  it('lists named cookies, links the privacy policy and follows the consent choice', () => {
    const out = text({
      ...defaults,
      advertising: true,
      social: true,
      similar: false,
      consent: 'settings',
      cookieList: '- session_id: keeps you signed in\n\n_ga: counts visits, 2 years',
      privacyUrl: 'harbourline.example/privacy',
    });
    expect(out).toContain('- session_id: keeps you signed in\n- _ga: counts visits, 2 years');
    expect(out).toContain('on the cookie settings page of the site');
    expect(out).toContain('Our privacy policy, at harbourline.example/privacy, explains');
    expect(out).toContain('- Advertising cookies.');
    expect(out).toContain('- Social media and embedded content cookies.');
    expect(out).not.toContain('local storage');
  });

  it('warns when optional cookies rely on browser settings alone', () => {
    const { warnings, policy } = buildPolicy(
      { ...defaults, consent: 'none', orgName: '', contactEmail: 'x' },
      today,
    );
    expect(warnings).toHaveLength(3);
    expect(warnings[2]).toContain('generally need the visitor’s consent');
    expect(toPlainText(policy)).toContain('how our business uses cookies');
  });
});
