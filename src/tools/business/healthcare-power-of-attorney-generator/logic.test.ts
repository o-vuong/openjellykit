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
  agentContact: '4 Oak Lane, Austin, Texas, 512-555-0100',
  alternate: 'Kim Park',
  docDate: '2026-03-02',
};
const text = (values: Options) => agreementToText(buildAgreement(values));
const count = (haystack: string, needle: string) => haystack.split(needle).length - 1;
const all = (values: Options) => warnings(values).join('\n');

describe('buildAgreement', () => {
  it('writes a health care power of attorney with the agent deciding on life support', () => {
    const out = text(filledIn);
    expect(out.startsWith('HEALTH CARE POWER OF ATTORNEY\n')).toBe(true);
    expect(out).toContain('I, Ada Byron, of 2 Quay Street, Austin, Texas (the “Principal”)');
    expect(out).toContain(
      'appoint Sam Lee, of 4 Oak Lane, Austin, Texas, 512-555-0100 as my agent',
    );
    expect(out).toContain('on March 2, 2026.');
    expect(out).toContain('Alternate Agents');
    expect(out).toContain('(a) Kim Park');
    expect(out).toContain('45 CFR 164.502(g)');
    expect(out).toContain('such a decision could or would allow my death');
    expect(out).toContain(
      'I authorize the Agent to refuse or withdraw artificial nutrition and hydration',
    );
    expect(out).toContain('begins only when my attending physician determines in writing');
    expect(out).toContain('files an action for divorce');
    expect(count(out, 'Severability')).toBe(1);
    expect(count(out, 'Witness: ____________________\nSignature')).toBe(2);
    for (const absent of ['personally appeared', 'Agent’s Acceptance', 'My Other Wishes']) {
      expect(out).not.toContain(absent);
    }
  });

  it('follows the choices on life support, tube feeding, donation and wishes', () => {
    const comfort = text({
      ...filledIn,
      lifeSupport: 'comfort',
      tubeFeeding: false,
      organs: 'donate',
      afterDeath: false,
      wishes: 'No blood transfusions\nI want to die at home',
    });
    expect(comfort).toContain('I do not want my life prolonged by life-sustaining treatment');
    expect(comfort).toContain('The Agent may not refuse it otherwise.');
    expect(comfort).toContain('I give any needed organs');
    expect(comfort).not.toContain('authorize an autopsy');
    expect(comfort).toContain('(a) No blood transfusions\n   (b) I want to die at home');

    const prolong = text({ ...filledIn, lifeSupport: 'prolong' });
    expect(prolong).toContain('I want my life prolonged as long as possible');
    expect(prolong).not.toContain('Artificial Nutrition and Hydration\n');
  });

  it('lets the agent act from signing only where the state allows it', () => {
    const now = { ...filledIn, effective: 'now' } as const;
    expect(text(now)).toContain('authority begins when I sign this document');
    expect(text({ ...now, usState: 'CA' })).toContain('authority begins when I sign this document');
    expect(text({ ...now, usState: 'NY' })).toContain(
      'begins only when my attending physician determines in writing',
    );
    expect(all({ ...now, usState: 'NY' })).toContain(
      'New York lets a health care agent act only once the principal is found unable',
    );
    expect(all({ ...now, usState: 'NV' })).toContain(
      'Many states let a health care agent act only',
    );
    expect(all({ ...now, usState: 'CA' })).not.toContain('Many states let a health care agent');
  });

  it('follows Michigan’s patient advocate rules', () => {
    const out = text({ ...filledIn, usState: 'MI', effective: 'now' });
    expect(out.startsWith('PATIENT ADVOCATE DESIGNATION\n')).toBe(true);
    expect(out).toContain(
      'exercisable only when I am unable to participate in medical or mental health treatment decisions',
    );
    expect(out).toContain('I accept the designation as patient advocate.');
    expect(out).toContain('1. This patient advocate designation is not effective unless');
    expect(out).toContain('10. A patient admitted to a health facility');
    expect(out).toContain('Agent: Sam Lee\nSignature');
  });

  it('prints at least the witness lines the state requires, and the extras asked for', () => {
    expect(witnessCount({ ...filledIn, witnesses: 'none' })).toBe(0);
    expect(witnessCount({ ...filledIn, witnesses: 'none', usState: 'FL' })).toBe(2);
    expect(witnessCount({ ...filledIn, witnesses: 'none', usState: 'IL' })).toBe(1);
    const out = text({ ...filledIn, notarize: true, agentSigns: true, usState: 'CA' });
    expect(out).toContain('personally appeared');
    expect(out).toContain('Agent’s Acceptance');
    expect(out).toContain('Alternate Agent: Kim Park\nSignature');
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
  it('always says what the document is not', () => {
    const out = all(filledIn);
    expect(out).toContain('not a do-not-resuscitate order or a POLST');
    expect(out).toContain('HIPAA release');
    expect(all({ ...filledIn, witnesses: 'none' })).toContain(
      'Nearly every state requires witnesses',
    );
  });

  it('gives the state’s signing rule and its own form where it has one', () => {
    const texas = all({ ...filledIn, usState: 'TX' });
    expect(texas).toContain('Texas accepts either a notary or two witnesses for this document.');
    expect(texas).not.toContain('banks and land records');
    expect(texas).toContain('Use the Texas statutory form instead');
    expect(all({ ...filledIn, usState: 'NC' })).toContain(
      'North Carolina requires a notary and two witnesses',
    );
    expect(all({ ...filledIn, usState: 'FL' })).toContain(
      'Florida requires two witnesses for this document. The agent may not be a witness',
    );
    expect(all({ ...filledIn, usState: 'NV' })).toContain('have not been checked');
  });
});

describe('review fixes', () => {
  it('prints the notary’s certificate North Carolina requires, whatever is selected', () => {
    expect(notarized(filledIn)).toBe(false);
    expect(notarized({ ...filledIn, usState: 'NC' })).toBe(true);
    expect(text({ ...filledIn, usState: 'NC' })).toContain('personally appeared');
    expect(text({ ...filledIn, usState: 'TX' })).not.toContain('personally appeared');
  });

  it('has every witness declare no relation where the state bars relatives', () => {
    const one = 'At least one of us is not related to the Principal';
    const none = 'None of us is related to the Principal';
    expect(text(filledIn)).toContain(one);
    expect(text({ ...filledIn, usState: 'FL' })).toContain(one);
    for (const usState of ['MI', 'NC', 'OH', 'WA'] as const) {
      const out = text({ ...filledIn, usState });
      expect(out).toContain(none);
      expect(out).not.toContain(one);
    }
    expect(text(filledIn)).toContain('signed this document in our presence');
  });

  it('keeps gift authority alive after death, with or without the autopsy power', () => {
    const out = text({ ...filledIn, usState: 'MI', afterDeath: false });
    expect(out).toContain('This authority remains exercisable after my death.');
    expect(text({ ...filledIn, organs: 'donate', afterDeath: false })).toContain(
      'carry out that gift. This authority remains exercisable after my death.',
    );
  });

  it('names the Michigan document consistently and settles tube feeding against life support', () => {
    const mi = text({ ...filledIn, usState: 'MI' });
    expect(mi).toContain('this Patient Advocate Designation');
    expect(mi).not.toContain('this Health Care Power of Attorney');
    expect(text({ ...filledIn, lifeSupport: 'comfort', tubeFeeding: false })).toContain(
      'Whatever the section above says, I want artificial nutrition and hydration',
    );
    expect(text(filledIn)).toContain('by a signed writing or by telling my Agent');
  });

  it('gives the cautions that follow from the state and the answers', () => {
    expect(all(filledIn)).toContain('Give copies to your agent');
    expect(all(filledIn)).toContain('only once the agent’s authority has begun');
    expect(all({ ...filledIn, usState: 'AZ' })).toContain(
      'Arizona accepts either a notary or one witness for this document',
    );
    expect(all({ ...filledIn, usState: 'VA' })).toContain('custody or visitation petition');
    expect(all({ ...filledIn, usState: 'FL' })).toContain('pregnant patient');
    expect(all({ ...filledIn, usState: 'CA' })).toContain('only by a signed writing');
    expect(all({ ...filledIn, effective: 'now', usState: 'IL' })).not.toContain('Many states let');
  });
});
