import { describe, expect, it } from 'vitest';
import { agreementToText, pdfProblems } from '@/engines/agreement-document';
import { ToolError } from '@/lib/errors';
import { defaultValues } from '@/lib/fields';
import { buildAgreement, warnings } from './logic';
import { fields, type Options } from './options';

const defaults: Options = defaultValues(fields);
const filledIn: Options = {
  ...defaults,
  client: 'Northwind Ltd',
  clientAddress: '1 Harbour Road, Bristol',
  provider: 'Ada Byron',
  effectiveDate: '2026-03-02',
  services: '- Design the shop\n- Train two members of staff',
  fee: 'USD 85 per hour.',
  governingLaw: 'England and Wales',
};
const text = (values: Options) => agreementToText(buildAgreement(values));

describe('buildAgreement', () => {
  it('writes a contractor agreement with the parties, services and fee', () => {
    const out = text(filledIn);
    expect(out.startsWith('INDEPENDENT CONTRACTOR AGREEMENT\n')).toBe(true);
    expect(out).toContain(
      'made on March 2, 2026 (the “Effective Date”) between Northwind Ltd, of 1 Harbour Road, Bristol (the “Client”) and Ada Byron (the “Contractor”)',
    );
    expect(out).toContain('   (a) Design the shop\n   (b) Train two members of staff');
    expect(out).toContain('The Client shall pay the Contractor USD 85 per hour for the Services.');
    expect(out).toContain(
      'invoice the Client monthly in arrears. Each invoice is due within 30 days',
    );
    expect(out).toContain('governed by the laws of England and Wales');
    expect(out).not.toContain('Consultant');
  });

  it('names the consultant throughout a consulting agreement', () => {
    const out = text({ ...filledIn, role: 'consultant' });
    expect(out.startsWith('CONSULTING AGREEMENT\n')).toBe(true);
    expect(out).toContain('Ada Byron (the “Consultant”)');
    expect(out).toContain('The Consultant is an independent contractor.');
    expect(out).not.toContain('the Contractor');
  });

  it('switches ownership, expenses, term and notice', () => {
    expect(text(filledIn)).toContain('belongs to the Client, and the Contractor assigns');
    expect(text({ ...filledIn, ownership: 'provider' })).toContain(
      'The Contractor owns everything it creates',
    );
    expect(text({ ...filledIn, expenses: false })).toContain('bears its own costs');
    expect(text(filledIn)).toContain('continues until either Party ends it');
    expect(text({ ...filledIn, endDate: '2026-12-31' })).toContain('ends on December 31, 2026');
    expect(text({ ...filledIn, noticeDays: 1 })).toContain(
      'giving the other 1 day’s written notice',
    );
    expect(text({ ...filledIn, noticeDays: 0 })).toContain('at any time by written notice');
    expect(text({ ...filledIn, paymentDays: 0 })).toContain('Each invoice is due on receipt.');
    expect(text({ ...filledIn, liabilityCap: false })).not.toContain(
      'twelve months before the claim',
    );
  });

  it('numbers the clauses in sequence whichever are switched on', () => {
    for (const values of [
      filledIn,
      { ...filledIn, confidentiality: false },
      { ...filledIn, nonSolicit: true },
    ]) {
      const clauses = buildAgreement(values).blocks.filter((block) => block.kind === 'clause');
      expect(clauses.map((block) => block.number)).toEqual(clauses.map((_, index) => index + 1));
    }
    expect(text({ ...filledIn, nonSolicit: true })).toContain('No Solicitation of Staff');
    expect(text({ ...filledIn, confidentiality: false })).not.toContain('Confidentiality');
  });

  it('leaves blanks to fill in by hand', () => {
    const out = text(defaults);
    expect(out).toContain('between ____________________ (the “Client”)');
    expect(out).toContain('the services described in the schedule attached');
    expect(out).toContain('shall pay the Contractor ____________________ for the Services');
    expect(pdfProblems(buildAgreement(defaults))).toEqual([]);
  });

  it.each([
    [{ effectiveDate: 'soon' }, '“soon” is not a date. Write it as YYYY-MM-DD, or leave it empty.'],
    [
      { endDate: '2026-02-30' },
      '“2026-02-30” is not a date. Write it as YYYY-MM-DD, or leave it empty.',
    ],
    [{ client: 'x'.repeat(201) }, 'Client is longer than 200 characters.'],
    [{ services: 'x'.repeat(1501) }, 'Services is longer than 1500 characters.'],
    [{ paymentDays: 1.5 }, 'Invoices are due within must be a whole number from 0 to 120.'],
  ])('rejects %o', (input, message) => {
    expect(() => buildAgreement({ ...filledIn, ...input })).toThrow(new ToolError(message));
  });
});

describe('United States terms', () => {
  it('adds indemnities, insurance and a stated late rate', () => {
    const out = text({
      ...filledIn,
      indemnity: true,
      insurance: true,
      insuranceAmount: 'USD 1,000,000',
      latePercent: 1.5,
    });
    expect(out).toContain('USD 1,000,000');
    expect(out).toContain('1.5%');
    expect(out).toContain('Indemnities');
    expect(text({ ...filledIn, indemnity: false, insurance: false })).not.toContain(
      'USD 1,000,000',
    );
    expect(() => buildAgreement({ ...filledIn, latePercent: 9 })).toThrow(ToolError);
  });

  it('warns about the freelance and worker-status laws of the state', () => {
    expect(warnings({ ...filledIn, usState: 'CA' }).join(' ')).toContain(
      'Freelance Worker Protection Act',
    );
    expect(warnings({ ...filledIn, usState: 'TX' })).toEqual([]);
    expect(warnings(filledIn)).toEqual([]);
  });
});
