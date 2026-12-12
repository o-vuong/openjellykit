import { describe, expect, it } from 'vitest';
import {
  STATE_NAMES,
  agentMustSign,
  healthImmediateAllowed,
  healthImmediateVoid,
  healthNote,
  healthSigning,
  healthWitnessesUnrelated,
  patientAdvocateState,
  poaNote,
  poaRecordingNote,
  poaSigning,
  signingWarning,
  springingPoaVoid,
  statutory,
} from './index';
import type { StateCode } from './states';

const STATES = Object.keys(STATE_NAMES) as StateCode[];

describe('power of attorney signing rules', () => {
  it('gives the witnesses and notary each listed state wants', () => {
    expect(poaSigning('FL')).toMatchObject({ witnesses: 2, notary: 'required' });
    expect(poaSigning('TX')).toMatchObject({ witnesses: 0, notary: 'required' });
    expect(poaSigning('CA')).toMatchObject({ witnesses: 2, notary: 'either' });
    expect(poaSigning('OH')).toMatchObject({ witnesses: 0, notary: 'presumed' });
    expect(poaSigning('MA')).toMatchObject({ witnesses: 0, notary: 'none' });
    expect(poaSigning('GA')).toMatchObject({ witnesses: 1, notary: 'required' });
    expect(healthSigning('AZ')).toMatchObject({ witnesses: 1, notary: 'either' });
    expect(poaSigning('NV')).toBeNull();
    expect(healthSigning('NC')).toMatchObject({ witnesses: 2, notary: 'required' });
    expect(healthSigning('IL')).toMatchObject({ witnesses: 1, notary: 'none' });
    expect(healthSigning('NV')).toBeNull();
  });

  it('names a source for every rule and note', () => {
    for (const state of STATES) {
      for (const found of [
        poaSigning(state),
        healthSigning(state),
        poaNote(state),
        poaRecordingNote(state),
        healthNote(state),
      ]) {
        if (found) expect(found.source.length).toBeGreaterThan(10);
      }
    }
  });

  it('knows where a waiting power is void and where the agent must sign first', () => {
    expect(STATES.filter(springingPoaVoid)).toEqual(['FL']);
    expect(STATES.filter((state) => agentMustSign(state)).sort()).toEqual(['DE', 'MI', 'NY', 'PA']);
    expect(STATES.filter((state) => healthImmediateVoid(state)).sort()).toEqual([
      'MA',
      'MI',
      'NC',
      'NY',
      'OH',
      'TX',
      'VA',
    ]);
    expect(STATES.filter(patientAdvocateState)).toEqual(['MI']);
    expect(STATES.filter(healthImmediateAllowed).sort()).toEqual(['CA', 'FL', 'IL', 'PA']);
    expect(STATES.filter(healthWitnessesUnrelated).sort()).toEqual(['MI', 'NC', 'OH', 'WA']);
    expect(poaNote('SC')?.note).toContain('recorded like a deed');
    expect(poaRecordingNote('SC')).toBeNull();
    expect(signingWarning('MA', poaSigning('MA'), true)).toEqual([]);
  });
});

describe('signingWarning', () => {
  it('words the caution by what the state requires', () => {
    expect(signingWarning('none', null, true)).toEqual([]);
    expect(signingWarning('TX', poaSigning('TX'), true)).toEqual([
      'Texas requires this document to be notarized. (Texas Estates Code section 751.0021)',
    ]);
    expect(signingWarning('FL', poaSigning('FL'), true)[0]).toMatch(
      /^Florida requires a notary and two witnesses for this document\. .*\(Florida Statutes section 709\.2105\)$/,
    );
    expect(signingWarning('CA', poaSigning('CA'), true)[0]).toContain('Using both is safer');
    expect(signingWarning('CA', healthSigning('CA'), false, 'health')[0]).not.toContain(
      'Using both is safer',
    );
    expect(signingWarning('OH', poaSigning('OH'), true)).toEqual([]);
    expect(signingWarning('OH', poaSigning('OH'), false)[0]).toContain('presumed genuine');
    expect(signingWarning('CT', poaSigning('CT'), true)[0]).toContain(
      'Connecticut requires two witnesses',
    );
    expect(signingWarning('NV', null, true)[0]).toContain('have not been checked');
  });
});

describe('statutory wording', () => {
  it('holds each text whole, from its first words to its last', () => {
    expect(statutory.paNotice[0]).toBe('NOTICE');
    expect(statutory.paNotice.at(-1)).toBe(
      'I have read or had explained to me this notice and I understand its contents.',
    );
    expect(statutory.paNotice).toHaveLength(10);
    expect(statutory.paAcknowledgment[0]).toMatch(/^I, ____, have read the attached power/);
    expect(statutory.caPrincipal[0]).toBe('Notice to Person Executing Durable Power of Attorney');
    expect(statutory.caAgent[0]).toBe(
      'Notice to Person Accepting the Appointment as Attorney-in-Fact',
    );
    expect(statutory.nyCaution[0]).toMatch(/^CAUTION TO THE PRINCIPAL: /);
    expect(statutory.nyAgentInfo[0]).toBe('IMPORTANT INFORMATION FOR THE AGENT:');
    expect(statutory.miAgentAcknowledgment[0]).toBe("AGENT'S ACKNOWLEDGMENT");
    expect(statutory.miAdvocateAcceptance).toHaveLength(10);
  });
});
