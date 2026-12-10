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
  it('writes a returns policy for physical goods', () => {
    const { policy, warnings } = buildPolicy(defaults, today);
    expect(warnings).toEqual([]);
    const out = toPlainText(policy);
    expect(out).toContain(
      'when Harbourline Studio gives refunds for purchases made on harbourline.example',
    );
    expect(out).toContain('within 30 days of the day you received it');
    expect(out).toContain('unused, in the condition in which you received it');
    expect(out).toContain('Write to us at support@harbourline.example with your order number');
    expect(out).toContain('Approved refunds are processed within 10 days.');
    expect(out).toContain('You pay the cost of sending an item back');
    expect(out).not.toContain('restocking fee');
    expect(headings(defaults)).toEqual([
      'Overview',
      'What qualifies',
      'How to ask for a refund',
      'Refunds',
      'Return shipping',
      'Exchanges',
      'Faulty, damaged or wrong items',
      'Your legal rights',
      'Contact',
    ]);
  });

  it('follows the goods options', () => {
    const out = text({
      ...defaults,
      condition: 'any',
      refundTo: 'credit',
      returnShipping: 'business',
      restockingPercent: 15,
      exchanges: false,
      returnDays: 1,
      nonReturnable: 'Gift cards\n- Sale items',
    });
    expect(out).toContain('within 1 day of the day you received it');
    expect(out).toContain('We accept returns in any condition');
    expect(out).toContain('Refunds are given as store credit');
    expect(out).toContain('We pay the cost of sending an item back.');
    expect(out).toContain('A restocking fee of 15% of the item’s price');
    expect(out).toContain('We cannot accept returns of:\n\n- Gift cards\n- Sale items');
    expect(out).not.toContain('Exchanges');
  });

  it.each([
    ['digital', 'refund of a digital product within 30 days', 'has not been downloaded or used'],
    [
      'services',
      'cancel a service and ask for a refund within 30 days',
      'less a fair amount for the work already done',
    ],
    [
      'subscriptions',
      'full refund of a subscription payment within 30 days',
      'Cancelling stops future payments',
    ],
  ] as const)(
    'writes the terms for %s without the goods sections',
    (sells, window, eligibility) => {
      const options = { ...defaults, sells, restockingPercent: 20 };
      const out = text(options);
      expect(out).toContain(window);
      expect(out).toContain(eligibility);
      expect(out).not.toContain('restocking fee');
      expect(headings(options)).not.toContain('Return shipping');
      expect(headings(options)).not.toContain('Exchanges');
      expect(out).toContain('does not work or is not as described');
    },
  );

  it('writes an all-sales-final policy that keeps legal rights, with a warning', () => {
    const { policy, warnings } = buildPolicy(
      { ...defaults, returnDays: 0, nonReturnable: 'Gift cards', restockingPercent: 10 },
      today,
    );
    expect(warnings).toEqual([
      'An “all sales final” policy does not remove refund rights that the law gives your customers, for example for faulty goods or online orders in the EU and UK.',
    ]);
    const out = toPlainText(policy);
    expect(out).toContain('All sales are final.');
    expect(out).toContain('Nothing in this policy reduces those rights.');
    expect(out).not.toContain('Gift cards');
    expect(out).not.toContain('restocking fee');
    expect(out).not.toContain('Exchanges');
  });

  it('warns about a missing name and a bad email', () => {
    const { policy, warnings } = buildPolicy(
      { ...defaults, orgName: '', contactEmail: 'x' },
      today,
    );
    expect(warnings).toHaveLength(2);
    expect(toPlainText(policy)).toContain('Contact us using the details on our website');
  });
});
