import { describe, expect, it } from 'vitest';
import { agreementToText, pdfProblems } from '@/engines/agreement-document';
import { ToolError } from '@/lib/errors';
import { defaultValues } from '@/lib/fields';
import { buildAgreement } from './logic';
import { fields, type Options } from './options';

const defaults: Options = defaultValues(fields);
const filledIn: Options = {
  ...defaults,
  sender: 'Northwind Ltd',
  senderAddress: '1 Harbour Road, Bristol',
  recipient: 'Contoso LLC',
  letterDate: '2026-03-02',
  amount: 'USD 2,400',
  owedFor: 'invoice 1042 dated 3 January 2026 for website design.',
  dueDate: '2026-02-02',
  signer: 'Ada Byron, Director',
};
const text = (values: Options) => agreementToText(buildAgreement(values));

describe('buildAgreement', () => {
  it('writes a demand with the amount, the reason and the deadline', () => {
    const out = text(filledIn);
    expect(
      out.startsWith(
        'Northwind Ltd\n1 Harbour Road, Bristol\n\nMarch 2, 2026\n\nContoso LLC\n\nDEMAND FOR PAYMENT\n\nDear Contoso LLC,',
      ),
    ).toBe(true);
    expect(out).toContain(
      'You owe Northwind Ltd USD 2,400. This amount is owed for invoice 1042 dated 3 January 2026 for website design. Payment was due on February 2, 2026 and has not been received.',
    );
    expect(out).toContain(
      'Please pay USD 2,400 in full within 14 days of the date of this letter.',
    );
    expect(out).toContain('Please contact us at the address above to arrange payment.');
    expect(out).toContain('we intend to start a court claim');
    expect(out).toContain('We would prefer to settle this without further steps.');
    expect(out).toContain(
      'For Northwind Ltd\nSignature: ____________________\nName and title: Ada Byron, Director',
    );
    expect(out).not.toContain('interest and recovery costs');
    expect(out).not.toContain('already asked for payment');
  });

  it('follows the options', () => {
    const out = text({
      ...filledIn,
      dueDate: '',
      history: 'Reminder emailed on 10 February 2026',
      payTo: 'Bank transfer, account 12345678\nReference: invoice 1042',
      deadlineDays: 7,
      interest: true,
      nextStep: 'collection',
      open: false,
    });
    expect(out).toContain('Payment is overdue and has not been received.');
    expect(out).toContain(
      'We have already asked for payment:\n\nReminder emailed on 10 February 2026',
    );
    expect(out).toContain(
      'Payment can be made as follows:\n\nBank transfer, account 12345678\nReference: invoice 1042',
    );
    expect(out).toContain('within 7 days');
    expect(out).toContain('interest and recovery costs');
    expect(out).toContain('pass this debt to a collection agency');
    expect(out).not.toContain('prefer to settle');
    expect(text({ ...filledIn, nextStep: 'advice' })).toContain('take legal advice on recovering');
  });

  it('leaves blanks and rejects bad answers', () => {
    expect(text(defaults)).toContain('You owe ____________________ ____________________.');
    expect(pdfProblems(buildAgreement(defaults))).toEqual([]);
    expect(() => buildAgreement({ ...filledIn, deadlineDays: 2 })).toThrow(
      new ToolError('Pay within must be a whole number from 3 to 90.'),
    );
    expect(() => buildAgreement({ ...filledIn, dueDate: 'x' })).toThrow(ToolError);
  });
});
