import { describe, expect, it } from 'vitest';
import { ToolError } from '@/lib/errors';
import {
  checkCounty,
  closingClauses,
  closingWarnings,
  depositRule,
  entryNoticeHours,
  isState,
  juryWaiverVoid,
  nonCompeteVoid,
  severabilityClause,
  stateLaw,
  stateName,
  stateNotarization,
  usuryCeiling,
  venuePlace,
} from './index';

const text = (clauses: ReturnType<typeof closingClauses>) =>
  clauses.map((clause) => `${clause.heading}: ${clause.text}`).join('\n');

describe('states', () => {
  it('tells a state from anything else', () => {
    expect(isState('TX')).toBe(true);
    expect(isState('none')).toBe(false);
    expect(isState('toString')).toBe(false);
  });

  it('names each kind of jurisdiction the way a contract does', () => {
    expect(stateLaw('TX')).toBe('the State of Texas');
    expect(stateLaw('VA')).toBe('the Commonwealth of Virginia');
    expect(stateLaw('DC')).toBe('the District of Columbia');
    expect(stateName('DC')).toBe('the District of Columbia');
    expect(venuePlace('TX', 'Travis County')).toBe('Travis County, Texas');
    expect(venuePlace('TX', '')).toBe('Texas');
  });
});

describe('rules', () => {
  it('knows the states with the strictest rules', () => {
    expect(['CA', 'MN', 'ND', 'OK'].every((code) => isState(code) && nonCompeteVoid(code))).toBe(
      true,
    );
    expect(nonCompeteVoid('TX')).toBe(false);
    expect(juryWaiverVoid('GA')).toBe(true);
    expect(depositRule('NY')).toMatchObject({ capMonths: 1, returnDays: 14 });
    expect(depositRule('OH')).toBeNull();
    expect(entryNoticeHours('WA')).toBe(48);
    expect(entryNoticeHours('TX')).toBe(24);
    expect(usuryCeiling('CA')?.percent).toBe(10);
  });
});

describe('closingClauses', () => {
  it('keeps the neutral sentence when no state is chosen', () => {
    const out = text(
      closingClauses({ document: 'this Agreement', usState: 'none', governingLaw: 'Ontario' }),
    );
    expect(out).toContain(
      'This Agreement is governed by the laws of Ontario, and the courts of Ontario have exclusive jurisdiction',
    );
  });

  it('adds venue, fees and a jury waiver for a state that allows one', () => {
    const out = text(
      closingClauses({
        document: 'this Agreement',
        usState: 'TX',
        governingLaw: '',
        county: 'Travis County',
        attorneyFees: true,
        juryWaiver: true,
      }),
    );
    expect(out).toContain(
      'the laws of the State of Texas, without regard to its rules on conflicts',
    );
    expect(out).toContain('courts located in Travis County, Texas');
    expect(out).toContain('Attorneys’ Fees');
    expect(out).toMatch(/jury/i);
  });

  it('drops the jury waiver in California and under arbitration, and warns once', () => {
    const california = {
      document: 'this Agreement',
      usState: 'CA',
      governingLaw: '',
      juryWaiver: true,
    } as const;
    expect(text(closingClauses(california))).not.toMatch(/jury/i);
    expect(closingWarnings(california)).toHaveLength(1);
    expect(closingWarnings({ usState: 'TX', juryWaiver: true, disputes: 'arbitration' })).toEqual(
      [],
    );
    expect(closingWarnings({ usState: 'none', juryWaiver: true })).toEqual([]);
  });

  it('rejects an over-long county', () => {
    expect(() => checkCounty('x'.repeat(500))).toThrow(ToolError);
  });
});

describe('stateNotarization', () => {
  it('uses the statutory certificate in California and the general one elsewhere', () => {
    const california = JSON.stringify(stateNotarization('This Note', 'CA', '', 'Alameda'));
    expect(california).toContain('PENALTY OF PERJURY');
    expect(california).toContain('Alameda, California');
    const texas = JSON.stringify(stateNotarization('This Note', 'TX', '', 'Travis County'));
    expect(texas).not.toContain('PENALTY OF PERJURY');
    expect(texas).toContain('Travis County, Texas');
    expect(JSON.stringify(stateNotarization('This Note', 'none', 'Ontario', 'Toronto'))).toContain(
      'Toronto, Ontario',
    );
  });
});

describe('severabilityClause', () => {
  it('keeps the rest of the named document in force', () => {
    const clause = severabilityClause('this Lease');
    expect(clause.heading).toBe('Severability');
    expect(clause.text).toContain('any part of this Lease illegal, invalid or unenforceable');
    expect(clause.text).toContain('the rest of this Lease remains in full force');
  });
});
