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

describe('buildPolicy', () => {
  it('writes terms for an online service with the business details', () => {
    const { policy, warnings } = buildPolicy(defaults, today);
    expect(warnings).toEqual([]);
    expect(policy.title).toBe('Terms of Service');
    expect(policy.effective).toBe('Effective date: 5 December 2026');
    const out = toPlainText(policy);
    expect(out).toContain(
      'These terms are an agreement between you and Harbourline Studio (“we”, “us”). They apply whenever you use harbourline.example',
    );
    expect(out).toContain('You must be at least 16 years old');
    expect(out).toContain('at least 30 days’ notice');
    expect(out).toContain('sent to Harbourline Studio at hello@harbourline.example.');
    expect(out).toContain('governed by the laws of ____________________.');
    expect(headings(defaults)).toEqual([
      'Agreement to these terms',
      'Who can use the Service',
      'Your account',
      'Acceptable use',
      'Our content and software',
      'Other websites and services',
      'Changes and availability',
      'No warranties',
      'Limit of liability',
      'Ending your use',
      'Governing law',
      'Changes to these terms',
      'Contact',
    ]);
  });

  it('adds sections for content, shops, payments and subscriptions', () => {
    expect(headings({ ...defaults, userContent: true })).toContain('Content you post');
    const shop = headings({ ...defaults, kind: 'shop' });
    expect(shop).toContain('Orders and delivery');
    expect(shop).toContain('Prices and payment');
    expect(text({ ...defaults, paid: true })).not.toContain('renew automatically');
    expect(text({ ...defaults, paid: true, subscriptions: true })).toContain(
      'Subscriptions renew automatically',
    );
    expect(text({ ...defaults, subscriptions: true })).not.toContain('renew automatically');
  });

  it('follows the account, liability, law and notice choices', () => {
    expect(headings({ ...defaults, accounts: false })).not.toContain('Your account');
    expect(text({ ...defaults, accounts: false })).toContain(
      'You can stop using the Service at any time. We may stop',
    );
    expect(text({ ...defaults, liabilityCap: false })).not.toContain('100 US dollars');
    expect(text({ ...defaults, governingLaw: ' Ontario ' })).toContain('the laws of Ontario.');
    expect(text({ ...defaults, noticeDays: 0 })).toContain(
      'take effect when the new terms are posted',
    );
    expect(text({ ...defaults, noticeDays: 1 })).toContain('at least 1 day’s notice');
    expect(text({ ...defaults, effectiveDate: '1 May 2027' })).toContain(
      'Effective date: 1 May 2027',
    );
  });

  it('warns about a missing name and a bad email, and still writes the terms', () => {
    const { policy, warnings } = buildPolicy(
      { ...defaults, orgName: ' ', website: '', contactEmail: 'nope' },
      today,
    );
    expect(warnings).toEqual([
      'Enter your business or site name to fill in the terms.',
      '“nope” does not look like an email address, so check the contact details.',
    ]);
    const out = toPlainText(policy);
    expect(out).toContain('between you and our business');
    expect(out).toContain('whenever you use our website and services');
    expect(out).toContain('using the contact details on the Service');
  });
});
