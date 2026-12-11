import { describe, expect, it } from 'vitest';
import { agreementToText, pdfProblems } from '@/engines/agreement-document';
import { STATE_NAMES } from '@/engines/us-contract';
import { ToolError } from '@/lib/errors';
import { defaultValues } from '@/lib/fields';
import { buildAgreement, notarized, warnings, witnessCount } from './logic';
import { fields, type Options } from './options';

const defaults: Options = defaultValues(fields);
const filledIn: Options = {
  ...defaults,
  principal: 'Ada Byron',
  principalAddress: '2 Quay Street, Austin, Texas',
  agent: 'Sam Lee',
  successor: 'Kim Park',
  docDate: '2026-03-02',
};
const text = (values: Options) => agreementToText(buildAgreement(values));
const count = (haystack: string, needle: string) => haystack.split(needle).length - 1;

describe('buildAgreement', () => {
  it('writes a durable general power of attorney', () => {
    const out = text(filledIn);
    expect(out.startsWith('DURABLE POWER OF ATTORNEY\n')).toBe(true);
    expect(out).toContain('Ada Byron, of 2 Quay Street, Austin, Texas');
    expect(out).toContain('Successor Agent');
    expect(out).toContain('Kim Park');
    expect(out).toContain('not affected by my subsequent disability or incapacity');
    expect(out).toContain('Real property');
    expect(out).toContain('Digital assets');
    expect(count(out, 'Severability')).toBe(1);
    expect(count(out, 'Witness: ____________________\nSignature')).toBe(2);
    expect(out).toContain('Principal: Ada Byron\nSignature');
    expect(out).toContain('Agent: Sam Lee\nSignature');
    expect(out).toContain('Successor Agent: Kim Park\nSignature');
    expect(out).not.toContain('Principal’s initials');
  });

  it('grants gifts and other express powers only when asked, each with initials', () => {
    const out = text({ ...filledIn, gifts: 'limited', beneficiaries: true });
    expect(count(out, 'Principal’s initials: ______')).toBe(3);
    expect(out).toContain('Create or change rights of survivorship, but not');
    const trusts = text({ ...filledIn, trusts: true });
    expect(count(trusts, 'Principal’s initials: ______')).toBe(2);
    expect(trusts).toContain('Create a trust for my benefit');
    expect(trusts).toContain('Amend, revoke or terminate a trust');
    expect(text({ ...filledIn, gifts: 'any', trusts: true, delegate: true })).toContain(
      'Principal’s initials',
    );
  });

  it('lists only the subjects switched on', () => {
    const out = text({ ...filledIn, allPowers: false, taxes: false, digital: false });
    expect(out).toContain('Real property');
    expect(out).not.toContain('Digital assets');
  });

  it('writes a limited power for one task that ends', () => {
    const out = text({
      ...filledIn,
      scope: 'limited',
      task: 'Sell the 2019 Honda Civic, VIN 1HGBH41JXMN109186\nSign the title',
      expires: '2027-03-02',
      gifts: 'any',
    });
    expect(out.startsWith('LIMITED POWER OF ATTORNEY\n')).toBe(true);
    expect(out).toContain('(a) Sell the 2019 Honda Civic, VIN 1HGBH41JXMN109186');
    expect(out).toContain('(b) Sign the title');
    expect(out).toContain('ends on the earliest of March 2, 2027');
    for (const absent of ['Principal’s initials', 'Nomination of Guardian', 'Digital assets']) {
      expect(out).not.toContain(absent);
    }
  });

  it('waits for incapacity when asked, except where the state gives that no effect', () => {
    const springing = { ...filledIn, effective: 'incapacity' } as const;
    expect(text(springing)).toContain('becomes effective on my disability or incapacity');
    const florida = text({ ...springing, usState: 'FL' });
    expect(florida).not.toContain('becomes effective on my disability or incapacity');
    expect(florida).toContain('except as provided in chapter 709, Florida Statutes');
    expect(florida).toContain('section 709.2208(1), Florida Statutes');
    expect(warnings({ ...springing, usState: 'FL' }).join('\n')).toContain(
      'Florida gives no effect to a power of attorney that waits',
    );
  });

  it('prints the wording each state prescribes', () => {
    const pa = text({ ...filledIn, usState: 'PA' });
    expect(pa).toContain('NOTICE\n');
    expect(pa).toContain(
      'THE PURPOSE OF THIS POWER OF ATTORNEY IS TO GIVE THE PERSON YOU DESIGNATE',
    );
    expect(pa).toContain(
      'I HAVE READ OR HAD EXPLAINED TO ME THIS NOTICE AND I UNDERSTAND ITS CONTENTS.',
    );
    expect(count(pa, 'Principal: Ada Byron\nSignature')).toBe(2);
    expect(pa).toContain('I, ____, have read the attached power of attorney');

    const ny = text({ ...filledIn, usState: 'NY' });
    expect(ny).toContain(
      'CAUTION TO THE PRINCIPAL: Your Power of Attorney is an important document.',
    );
    expect(ny).toContain('IMPORTANT INFORMATION FOR THE AGENT:');

    const ca = text({ ...filledIn, usState: 'CA' });
    expect(ca).toContain('Notice to Person Executing Durable Power of Attorney');
    expect(ca).toContain('Notice to Person Accepting the Appointment as Attorney-in-Fact');
    expect(text({ ...filledIn, usState: 'CA', durable: false })).not.toContain(
      'Notice to Person Executing',
    );

    const mi = text({ ...filledIn, usState: 'MI' });
    expect(mi).toContain("AGENT'S ACKNOWLEDGMENT");
    expect(mi).toContain('POWERS REQUIRING SPECIFIC AUTHORITY');
  });

  it('prints at least the witness lines the state requires', () => {
    expect(witnessCount({ ...filledIn, witnesses: 'none' })).toBe(0);
    expect(witnessCount({ ...filledIn, witnesses: 'none', usState: 'FL' })).toBe(2);
    expect(witnessCount({ ...filledIn, witnesses: 'none', usState: 'IL' })).toBe(1);
    expect(witnessCount({ ...filledIn, witnesses: 'two', usState: 'TX' })).toBe(2);
  });

  it('leaves out the notary and the acceptance when switched off', () => {
    const out = text({ ...filledIn, notarize: false, agentSigns: false, witnesses: 'none' });
    for (const absent of ['Notary', 'Agent: Sam Lee\nSignature', 'Witness: ____']) {
      expect(out).not.toContain(absent);
    }
  });

  it('fits the PDF font in every state', () => {
    for (const usState of Object.keys(STATE_NAMES) as Options['usState'][]) {
      expect(pdfProblems(buildAgreement({ ...filledIn, usState }))).toEqual([]);
    }
  });

  it('rejects an answer that is too long', () => {
    expect(() => buildAgreement({ ...filledIn, agent: 'x'.repeat(201) })).toThrow(ToolError);
  });
});

describe('warnings', () => {
  const all = (values: Options) => warnings(values).join('\n');

  it('gives the general cautions without a state', () => {
    const out = all(filledIn);
    expect(out).toContain('IRS Form 2848');
    expect(out).toContain('Social Security');
    expect(out).toContain('recorded in the land records');
    expect(all({ ...filledIn, notarize: false })).toContain('Without a notary’s certificate');
    expect(all({ ...filledIn, gifts: 'any' })).toContain('Gifts in any amount');
    expect(all({ ...filledIn, allPowers: false, ...noSubjects })).toContain('no authority at all');
  });

  it('states how the chosen state wants it signed, with the source', () => {
    expect(all({ ...filledIn, usState: 'TX' })).toContain(
      'Texas requires this document to be notarized. (Texas Estates Code section 751.0021)',
    );
    expect(all({ ...filledIn, usState: 'FL' })).toContain(
      'Florida requires a notary and two witnesses for this document.',
    );
    expect(all({ ...filledIn, usState: 'CA' })).toContain(
      'California accepts either a notary or two witnesses',
    );
    expect(all({ ...filledIn, usState: 'NV' })).toContain(
      'The signing rules of Nevada for this document have not been checked',
    );
  });

  it('adds state cautions that follow from the answers', () => {
    expect(all({ ...filledIn, usState: 'PA', agentSigns: false })).toContain(
      'Pennsylvania requires the agent to sign an acknowledgment of the agent’s duties before acting',
    );
    expect(all({ ...filledIn, usState: 'FL', compensation: 'reasonable' })).toContain(
      'lets only certain agents be paid',
    );
    expect(all({ ...filledIn, usState: 'TX' })).toContain('within 30 days');
    expect(
      all({ ...filledIn, usState: 'TX', allPowers: false, realProperty: false }),
    ).not.toContain('within 30 days');
  });
});

const noSubjects = {
  realProperty: false,
  personalProperty: false,
  investments: false,
  banking: false,
  business: false,
  insurance: false,
  estates: false,
  claims: false,
  family: false,
  benefits: false,
  retirement: false,
  taxes: false,
  digital: false,
};

describe('review fixes', () => {
  const all = (values: Options) => warnings(values).join('\n');

  it('starts a power that is not durable on signing, and says why', () => {
    const values = { ...filledIn, durable: false, effective: 'incapacity' } as const;
    const out = text(values);
    expect(out).toContain('is not durable. It ends if I become incapacitated');
    expect(out).toContain('takes effect when I sign it');
    expect(out).not.toContain('becomes effective on my disability');
    expect(all(values)).toContain('cannot wait for incapacity to begin');
    expect(all({ ...values, usState: 'FL' })).not.toContain('waits for a future event');
    expect(all({ ...filledIn, effective: 'incapacity' })).toContain(
      'separate HIPAA release naming the agent',
    );
  });

  it('prints the notary’s certificate where the state requires one, whatever is selected', () => {
    const off = { ...filledIn, notarize: false } as const;
    expect(notarized(off)).toBe(false);
    expect(notarized({ ...off, usState: 'TX' })).toBe(true);
    expect(notarized({ ...off, usState: 'CA' })).toBe(false);
    expect(text({ ...off, usState: 'TX' })).toContain('personally appeared');
    expect(text(off)).not.toContain('personally appeared');
    expect(all({ ...off, usState: 'TX' })).not.toContain('Without a notary’s certificate');
    expect(all({ ...off, usState: 'CA' })).toContain('Without a notary’s certificate');
  });

  it('gives each New York agent a notary’s certificate', () => {
    const out = text({ ...filledIn, usState: 'NY' });
    expect(count(out, 'personally appeared')).toBe(3);
    expect(count(text({ ...filledIn, usState: 'NY', successor: '' }), 'personally appeared')).toBe(
      2,
    );
    expect(
      count(text({ ...filledIn, usState: 'NY', agentSigns: false }), 'personally appeared'),
    ).toBe(1);
  });

  it('prints the Pennsylvania and Michigan acknowledgment once for each agent', () => {
    expect(count(text({ ...filledIn, usState: 'PA' }), 'I, ____, have read the attached')).toBe(2);
    expect(
      count(text({ ...filledIn, usState: 'PA', successor: '' }), 'I, ____, have read the attached'),
    ).toBe(1);
    const mi = text({ ...filledIn, usState: 'MI' });
    expect(count(mi, "AGENT'S ACKNOWLEDGMENT")).toBe(2);
    expect(count(mi, 'you should seek legal advice')).toBe(1);
    expect(text({ ...filledIn, usState: 'MI', durable: false })).not.toContain(
      "AGENT'S ACKNOWLEDGMENT",
    );
  });

  it('keeps a place to sign under the California agent notice', () => {
    const out = text({ ...filledIn, usState: 'CA', agentSigns: false });
    expect(out).toContain('I have read the foregoing notice');
    expect(out).toContain('Agent: Sam Lee\nSignature');
  });

  it('asks for the agent’s acknowledgment only where the rule applies', () => {
    const off = { ...filledIn, agentSigns: false } as const;
    expect(all({ ...off, usState: 'MI' })).toContain('Michigan requires the agent to sign');
    expect(all({ ...off, usState: 'MI', durable: false })).not.toContain(
      'Michigan requires the agent to sign',
    );
    expect(all({ ...off, usState: 'DE' })).toContain('Delaware requires the agent to sign');
    expect(all({ ...filledIn, usState: 'DE' })).toContain('notice signed by the principal');
  });

  it('shows state cautions whatever subjects are covered, and recording ones for real estate', () => {
    const narrow = { ...filledIn, allPowers: false, realProperty: false } as const;
    expect(all({ ...narrow, usState: 'SC' })).toContain('recorded like a deed');
    expect(all({ ...filledIn, scope: 'limited', usState: 'TX' })).toContain('within 30 days');
    const ma = all({ ...filledIn, usState: 'MA' });
    expect(ma).not.toContain('have not been checked');
    expect(ma).toContain('signed writing with durability wording');
    expect(all({ ...filledIn, usState: 'GA' })).toContain(
      'Georgia requires a notary and one witness for this document',
    );
    expect(all({ ...filledIn, usState: 'FL' })).toContain('aged 18 or older');
    expect(witnessCount({ ...filledIn, witnesses: 'none', usState: 'CA' })).toBe(2);
  });

  it('handles the end date of a limited power', () => {
    const limited = { ...filledIn, scope: 'limited', task: 'Sell the car' } as const;
    expect(all(limited)).toContain('No end date is set');
    expect(all({ ...limited, expires: '2027-03-02' })).not.toContain('No end date is set');
    const out = text({ ...limited, expires: '2027-03-02' });
    expect(out).toContain('It is not affected by my subsequent disability or incapacity. It ends');
    expect(out).not.toContain('lapse of time');
    expect(() => buildAgreement({ ...limited, expires: 'soon' })).toThrow(ToolError);
    expect(() => buildAgreement({ ...filledIn, expires: 'soon' })).not.toThrow();
  });

  it('lets the agent sign sworn papers the granted subjects need', () => {
    const out = text(filledIn);
    expect(out).toContain('make an affidavit as to matters within my personal knowledge');
    expect(out).not.toContain('take an oath');
  });
});
