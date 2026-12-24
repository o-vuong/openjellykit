/**
 * US-contract engine: what the document generators share when a document is written for a state
 * of the United States. The list of states, the state rules the generators apply (rules.ts, with
 * a source for each), the controls for choosing a state and how disputes are settled, the clauses
 * those controls produce, and the warnings shown beside a document when a state rule bites.
 *
 * A document that is not tied to a state (`none`) keeps the general wording and the governing law
 * the person types.
 */
import {
  BLANK,
  checkLength,
  filled,
  notarization,
  type Block,
  type ClauseDraft,
} from '@/engines/agreement-document';
import type { Demo } from '@/engines/demo-data';
import { field, type FieldValue } from '@/lib/fields';
import type { SigningRule } from './poa';
import { juryWaiverVoid, ownNotaryCertificate } from './rules';
import { STATE_NAMES, isState, stateLaw, stateName, type StateChoice } from './states';
import { s } from './strings';

export {
  assistanceAnimalNote,
  atWillLimited,
  customerNonSolicitVoid,
  depositRule,
  entryNoticeHours,
  freelanceLaw,
  inventionStatute,
  juryWaiverVoid,
  lateFeeRule,
  nonCompeteVoid,
  ownNotaryCertificate,
  repairAndDeductNote,
  tenantLockNote,
  usuryCeiling,
  type DepositRule,
  type LateFeeRule,
  type StateNote,
} from './rules';
export * as statutory from './statutory';
export {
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
  springingPoaVoid,
  type SigningRule,
} from './poa';
export {
  STATE_NAMES,
  isState,
  stateLaw,
  stateName,
  type StateChoice,
  type StateCode,
} from './states';

export type Disputes = 'courts' | 'mediation' | 'arbitration';
type Values = Record<string, FieldValue>;

const inState = (values: Values) => values.usState !== 'none';

/** The state control. `none` leaves the document general. */
export const stateField = () =>
  field.select(s.state, { none: s.stateNone, ...STATE_NAMES }, 'none', { help: s.stateHelp });

/** The county control, shown once a state is chosen. */
export const countyField = () =>
  field.text(s.county, '', {
    placeholder: s.countyPlaceholder,
    maxLength: 200,
    help: s.countyHelp,
    when: inState,
  });

/** How disputes are settled. `arbitration` is offered only where the caller allows it. */
export const disputesField = (arbitration: boolean) =>
  arbitration
    ? field.select(
        s.disputes,
        {
          courts: s.disputesCourts,
          mediation: s.disputesMediation,
          arbitration: s.disputesArbitration,
        },
        'courts',
        { help: s.disputesHelp },
      )
    : field.select(
        s.disputes,
        { courts: s.disputesCourts, mediation: s.disputesMediation },
        'courts',
      );

export const attorneyFeesField = () =>
  field.toggle(s.attorneyFees, false, { help: s.attorneyFeesHelp });

export const juryWaiverField = () =>
  field.toggle(s.juryWaiver, false, {
    help: s.juryWaiverHelp,
    when: (values) => values.disputes !== 'arbitration',
  });

export const forceMajeureField = () =>
  field.toggle(s.forceMajeure, false, { help: s.forceMajeureHelp });

/** Refuses a county longer than the control allows. */
export const checkCounty = (county: string): void => checkLength(county, s.county, 200);

export type ClosingOptions = {
  /** How the document names itself in a sentence: "this Agreement", "this Lease". */
  document: string;
  usState: StateChoice;
  /** The governing law typed for a document that is not tied to a state. */
  governingLaw: string;
  county?: string;
  disputes?: Disputes;
  attorneyFees?: boolean;
  juryWaiver?: boolean;
  /** Whether the courts named are the only place to sue. Off for notes and bills of sale. */
  courts?: boolean;
  /** A sentence added to the governing law clause, starting with a space. */
  lawTail?: string;
};

const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/** "Travis County, Texas", or the state alone when no county is given. */
export function venuePlace(usState: StateChoice, county = ''): string {
  if (!isState(usState)) return BLANK;
  const state = stateName(usState);
  return county.trim() === '' ? state : s.countyPlace(county.trim(), state);
}

/** Whether a jury waiver may be printed for this choice of state. */
export const juryWaiverAllowed = (usState: StateChoice): boolean =>
  !isState(usState) || !juryWaiverVoid(usState);

/**
 * The clauses that close a contract, in order: dispute resolution, attorneys' fees, jury waiver,
 * governing law and venue. Each appears only when its option asks for it.
 */
export function closingClauses(options: ClosingOptions): ClauseDraft[] {
  const { document, usState } = options;
  const disputes = options.disputes ?? 'courts';
  const courts = options.courts ?? true;
  const place = venuePlace(usState, options.county);
  const clauses: ClauseDraft[] = [];

  if (disputes === 'mediation') {
    clauses.push({ heading: s.disputeHeading, text: s.mediation(document) });
  } else if (disputes === 'arbitration') {
    clauses.push({
      heading: s.disputeHeading,
      text: s.arbitration(document, isState(usState) ? place : filled(options.governingLaw)),
    });
  }
  if (options.attorneyFees) clauses.push({ heading: s.feesHeading, text: s.fees(document) });
  if (options.juryWaiver && disputes !== 'arbitration' && juryWaiverAllowed(usState)) {
    clauses.push({ heading: s.juryHeading, text: s.jury(document) });
  }

  const subject = capital(document);
  if (!isState(usState)) {
    const law = filled(options.governingLaw);
    clauses.push({
      heading: s.lawHeading,
      text:
        (courts && disputes !== 'arbitration'
          ? s.lawOtherCourts(subject, law)
          : s.lawOther(subject, law)) + (options.lawTail ?? ''),
    });
    return clauses;
  }
  const venue = !courts
    ? ''
    : disputes === 'arbitration'
      ? s.venueArbitration(document, place)
      : s.venue(document, place);
  clauses.push({
    heading: courts ? s.lawHeadingVenue : s.lawHeading,
    text: s.lawState(subject, stateLaw(usState)) + venue + (options.lawTail ?? ''),
  });
  return clauses;
}

export const forceMajeureClause = (document: string): ClauseDraft => ({
  heading: s.forceHeading,
  text: s.force(document),
});

export const noticesClause = (document: string): ClauseDraft => ({
  heading: s.noticesHeading,
  text: s.notices(document),
});

/**
 * A notarization requirement for a document that may be tied to a state: the state chosen wins
 * over the place typed, and California gets the acknowledgment its law prescribes.
 */
export function stateNotarization(
  document: string,
  usState: StateChoice,
  typedState: string,
  county: string,
): { clause: ClauseDraft; blocks: Block[] } {
  const general = notarization(
    document,
    isState(usState) ? stateName(usState) : typedState,
    county,
  );
  if (!isState(usState) || !ownNotaryCertificate(usState)) return general;
  return {
    clause: general.clause,
    blocks: [
      { kind: 'paragraph', text: s.caNotaryBox },
      { kind: 'lines', lines: [s.caNotaryState, s.caNotaryCounty(filled(county))] },
      { kind: 'paragraph', text: s.caNotaryBody },
      { kind: 'paragraph', text: s.caNotaryPerjury },
      { kind: 'lines', lines: [s.caNotaryWitness, s.caNotarySignature, s.caNotarySeal] },
    ],
  };
}

/** The warnings every generator shares for its closing clauses and notarization. */
export function closingWarnings(options: {
  usState: StateChoice;
  disputes?: Disputes;
  juryWaiver?: boolean;
  notarize?: boolean;
}): string[] {
  const { usState } = options;
  if (!isState(usState)) return [];
  const warnings: string[] = [];
  if (options.juryWaiver && options.disputes !== 'arbitration' && juryWaiverVoid(usState)) {
    warnings.push(s.warnJury(STATE_NAMES[usState]));
  }
  if (options.notarize && ownNotaryCertificate(usState)) warnings.push(s.warnNotary);
  return warnings;
}

/**
 * The caution for how a state wants a power of attorney signed, or none when the document already
 * meets a rule that needs no explaining. `notarize` is whether the document has a notary block.
 */
export function signingWarning(
  usState: StateChoice,
  rule: SigningRule | null,
  notarize: boolean,
  kind: 'property' | 'health' = 'property',
): string[] {
  if (!isState(usState)) return [];
  const state = STATE_NAMES[usState];
  if (!rule) return [s.warnSigningUnknown(state)];
  const witnesses = s.witnessCount(rule.witnesses);
  if (rule.notary === 'required') {
    return [
      rule.witnesses > 0
        ? s.warnSigningBoth(state, witnesses, rule.who, rule.source)
        : s.warnSigningNotary(state, rule.source),
    ];
  }
  if (rule.notary === 'either') {
    return [
      s.warnSigningEither(state, witnesses, rule.who, rule.source) +
        (kind === 'property' ? s.signingBothSafer : ''),
    ];
  }
  const out: string[] = [];
  if (rule.witnesses > 0) out.push(s.warnSigningWitnesses(state, witnesses, rule.who, rule.source));
  if (rule.notary === 'presumed' && !notarize) out.push(s.warnSigningPresumed(state, rule.source));
  return out;
}

/** Keeps the rest of the document alive when one part is struck down. */
export const severabilityClause = (document: string) => ({
  heading: s.severabilityHeading,
  text: s.severability(document),
});

/** The wording of the warnings a single generator raises, so they read alike everywhere. */
export const warn = {
  nonCompete: s.warnNonCompete,
  customerNonSolicit: s.warnCustomerNonSolicit,
  nonCompeteGeneral: s.warnNonCompeteGeneral,
  atWill: s.warnAtWill,
  freelance: s.warnFreelance,
  depositCap: (state: string, months: number, source: string) =>
    s.warnDepositCap(state, s.months(months), source),
  lateFee: s.warnLateFee,
  usury: s.warnUsury,
  stateNote: s.warnStateNote,
  assistanceAnimals: s.warnAssistanceAnimals,
  texasRemedies: s.warnTexasRemedies,
  springing: s.warnSpringing,
  agentMustSign: s.warnAgentMustSign,
  healthImmediate: s.warnHealthImmediate,
};

/**
 * Demo answers for the state controls: a state chosen at random, its governing law written out (for
 * a person who then switches to "no state"), a county, and the notary's place. `place` is where the
 * parties' addresses should be, so the document reads as one place.
 */
export function demoStateAnswers(demo: Demo) {
  const usState = demo.pick(Object.keys(STATE_NAMES) as (keyof typeof STATE_NAMES)[]);
  const place = demo.place(usState);
  return {
    usState,
    governingLaw: stateLaw(usState),
    county: place.county,
    notaryState: STATE_NAMES[usState],
    notaryCounty: place.county,
    place,
  };
}
