import { describe, expect, it } from 'vitest';
import { agreementToText, pdfProblems } from '@/engines/agreement-document';
import { ToolError } from '@/lib/errors';
import { defaultValues } from '@/lib/fields';
import { buildAgreement } from './logic';
import { fields, type Options } from './options';

const defaults: Options = defaultValues(fields);
const filledIn: Options = {
  ...defaults,
  requester: 'Ada Byron',
  requesterAddress: '2 Quay Street, Springfield',
  contact: 'ada@example.org',
  agency: 'City of Springfield Police Department',
  agencyAddress: '100 Main Street, Springfield',
  letterDate: '2026-03-02',
  law: 'the Freedom of Information Act.',
  records: 'All contracts with Acme Towing\n- Invoices paid under those contracts',
};
const text = (values: Options) => agreementToText(buildAgreement(values));

describe('buildAgreement', () => {
  it('writes a request naming the law and listing the records', () => {
    const out = text(filledIn);
    expect(
      out.startsWith(
        'Ada Byron\n2 Quay Street, Springfield\n\nMarch 2, 2026\n\nCity of Springfield Police Department\n100 Main Street, Springfield\n\nREQUEST FOR PUBLIC RECORDS\n\nTo the records officer,',
      ),
    ).toBe(true);
    expect(out).toContain(
      'Under the Freedom of Information Act, I request access to the following records:\n\nAll contracts with Acme Towing\nInvoices paid under those contracts',
    );
    expect(out).toContain('Please provide the records as electronic copies');
    expect(out).toContain('Please send me an estimate of any fees');
    expect(out).toContain(
      'which provision of the law you rely on for each refusal and how I can appeal',
    );
    expect(out).toContain(
      'Requester: Ada Byron\nSignature: ____________________\nDate: ____________________\n\nContact: ada@example.org',
    );
    expect(out).not.toContain('waived');
    expect(out).not.toContain('The request covers records');
  });

  it('follows the options', () => {
    const out = text({
      ...filledIn,
      officer: 'Records Officer',
      period: '1 January 2025 to 30 June 2026',
      format: 'inspect',
      feeLimit: 'USD 25',
      feeWaiver: true,
      purpose: 'reporting on how the city awards towing contracts',
      contact: '',
    });
    expect(out).toContain('Attention: Records Officer\nCity of Springfield Police Department');
    expect(out).toContain('Dear Records Officer,');
    expect(out).toContain('in this period: 1 January 2025 to 30 June 2026.');
    expect(out).toContain('I would like to inspect the records in person.');
    expect(out).toContain('up to USD 25.');
    expect(out).toContain(
      'The records will be used for reporting on how the city awards towing contracts, which is in the public interest',
    );
    expect(out).not.toContain('Contact:');
    expect(text({ ...filledIn, format: 'paper' })).toContain('Please provide paper copies');
    expect(text({ ...filledIn, feeWaiver: true })).toContain(
      'Disclosing these records is in the public interest',
    );
  });

  it('leaves blanks and rejects bad answers', () => {
    const out = text(defaults);
    expect(out).toContain('Under ____________________, I request access');
    expect(out).toContain(
      'following records:\n\n____________________\n____________________\n____________________',
    );
    expect(pdfProblems(buildAgreement(defaults))).toEqual([]);
    expect(() => buildAgreement({ ...filledIn, letterDate: 'x' })).toThrow(ToolError);
    expect(() => buildAgreement({ ...filledIn, records: 'x'.repeat(2001) })).toThrow(
      new ToolError('Records requested is longer than 2000 characters.'),
    );
  });
});
