import { describe, expect, it } from 'vitest';
import { agreementToText, pdfProblems } from '@/engines/agreement-document';
import { ToolError } from '@/lib/errors';
import { defaultValues } from '@/lib/fields';
import { buildAgreement } from './logic';
import { fields, type Options } from './options';

const defaults: Options = defaultValues(fields);
const filledIn: Options = {
  ...defaults,
  seller: 'Ada Byron',
  sellerAddress: '2 Quay Street, Bristol',
  buyer: 'Sam Lee',
  saleDate: '2026-03-02',
  description: 'Trek Domane AL 2 road bike, serial WTU123A4567\nPump',
  price: 'USD 950.',
  governingLaw: 'the State of New York',
};
const text = (values: Options) => agreementToText(buildAgreement(values));

describe('buildAgreement', () => {
  it('writes a bill of sale for goods sold as is', () => {
    const out = text(filledIn);
    expect(out.startsWith('BILL OF SALE\n')).toBe(true);
    expect(out).toContain(
      'made on March 2, 2026 between Ada Byron, of 2 Quay Street, Bristol (the “Seller”) and Sam Lee (the “Buyer”).',
    );
    expect(out).toContain(
      '(the “Property”):\n   (a) Trek Domane AL 2 road bike, serial WTU123A4567\n   (b) Pump',
    );
    expect(out).toContain('The Buyer pays the Seller USD 950 for the Property, in cash.');
    expect(out).toContain('free of any loan, lien or other claim');
    expect(out).toContain('The Property is sold as is');
    expect(out).toContain('Seller: Ada Byron\nSignature');
    expect(out).toContain('Buyer: Sam Lee\nSignature');
    for (const absent of ['Odometer', 'Transfer Documents', 'Witness']) {
      expect(out).not.toContain(absent);
    }
  });

  it('writes a vehicle bill of sale with extras, a warranty and a witness', () => {
    const out = text({
      ...filledIn,
      kind: 'vehicle',
      vehicle: '2019 Honda Civic EX, silver',
      vin: '2HGFC2F69KH500000',
      odometer: '48,200 miles',
      description: 'Roof rack',
      payment: 'transfer',
      condition: 'warranty',
      warranty: 'the engine is free of defects for 30 days from the date of sale.',
      witness: true,
    });
    expect(out.startsWith('VEHICLE BILL OF SALE\n')).toBe(true);
    expect(out).toContain(
      '2019 Honda Civic EX, silver, vehicle identification or registration number 2HGFC2F69KH500000, with an odometer reading of 48,200 miles at the time of sale.',
    );
    expect(out).toContain(
      '2. Included with the Vehicle\nThe following are sold with the vehicle and form part of the Property:\n   (a) Roof rack',
    );
    expect(out).toContain('3. Odometer Statement');
    expect(out).toContain('by bank transfer.');
    expect(out).toContain(
      'The Seller warrants that the engine is free of defects for 30 days from the date of sale. Apart from this',
    );
    expect(out).toContain('hand over the keys and the title or registration document');
    expect(out).toContain('Witness: ____________________\nSignature');
    const clauses = buildAgreement({ ...filledIn, kind: 'vehicle' }).blocks.filter(
      (block) => block.kind === 'clause',
    );
    expect(clauses.map((block) => block.number)).toEqual(clauses.map((_, index) => index + 1));
  });

  it('leaves blanks and rejects bad answers', () => {
    const out = text(defaults);
    expect(out).toContain('(the “Property”): ____________________');
    expect(out).toContain('pays the Seller ____________________ for the Property');
    expect(pdfProblems(buildAgreement(defaults))).toEqual([]);
    expect(() => buildAgreement({ ...filledIn, saleDate: 'today' })).toThrow(
      new ToolError('“today” is not a date. Write it as YYYY-MM-DD, or leave it empty.'),
    );
    expect(() => buildAgreement({ ...filledIn, description: 'x'.repeat(1201) })).toThrow(
      new ToolError('Description is longer than 1200 characters.'),
    );
  });

  it('acknowledges only the check, and passes ownership when it is paid', () => {
    const out = text({ ...filledIn, payment: 'check' });
    expect(out).toContain('by check. The Seller acknowledges receipt of the check.');
    expect(out).toContain(
      'Ownership passes to the Buyer when this Bill of Sale is signed and the bank has paid the check.',
    );
    expect(out).not.toContain('receipt of payment in full');
    expect(text({ ...filledIn, payment: 'cash' })).toContain('receipt of payment in full');
  });

  it('makes notarization in a named place a condition, with a certificate for the notary', () => {
    const out = text({
      ...filledIn,
      notarize: true,
      notaryState: 'Texas',
      notaryCounty: 'Travis County',
    });
    expect(out).toContain(
      'Notarization\nThis Bill of Sale takes effect only when every signature on it has been acknowledged before a notary public in Travis County, Texas.',
    );
    expect(out).toContain('Notary’s Certificate\nPlace: Travis County, Texas');
    expect(out).toContain('Notary Public: ____________________');
    expect(out.trimEnd().endsWith('Seal:')).toBe(true);
    const blank = text({ ...filledIn, notarize: true });
    expect(blank).toContain('before a notary public in ____________________.');
    expect(text(filledIn)).not.toContain('notary');
    const clauses = buildAgreement({ ...filledIn, notarize: true }).blocks.filter(
      (block) => block.kind === 'clause',
    );
    expect(clauses.map((block) => block.number)).toEqual(clauses.map((_, index) => index + 1));
    expect(() => buildAgreement({ ...filledIn, notaryState: 'x'.repeat(201) })).toThrow(ToolError);
  });
});

describe('United States terms', () => {
  it('writes the federal odometer statement and a conspicuous disclaimer', () => {
    const out = text({
      ...filledIn,
      kind: 'vehicle',
      usState: 'TX',
      odometerStatus: 'notActual',
      condition: 'asIs',
      lienHolder: 'First National Bank',
    });
    expect(out).toContain('Federal law (and State law, if applicable) requires that you state');
    expect(out).toContain('WARNING – ODOMETER DISCREPANCY');
    expect(out).toContain('ANY IMPLIED WARRANTY OF MERCHANTABILITY');
    expect(out).toContain('except the lien of First National Bank');
    expect(out).toContain('governed by the laws of the State of Texas');
    expect(out).toContain('Taxes and Fees');
  });

  it('keeps the plain wording when no state is chosen', () => {
    const out = text({ ...filledIn, kind: 'vehicle', condition: 'asIs' });
    expect(out).not.toContain('MERCHANTABILITY');
    expect(out).toContain('to the best of the Seller’s knowledge, the odometer reading above');
  });
});
