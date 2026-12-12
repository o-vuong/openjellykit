import {
  BLANK,
  answerLines,
  checkLength,
  filled,
  numberClauses,
  partyText,
  writtenDate,
  type Agreement,
  type Block,
} from '@/engines/agreement-document';
import {
  STATE_NAMES,
  closingClauses,
  closingWarnings,
  healthImmediateAllowed,
  healthImmediateVoid,
  healthNote,
  healthSigning,
  healthWitnessesUnrelated,
  isState,
  patientAdvocateState,
  severabilityClause,
  signingWarning,
  stateNotarization,
  statutory,
  warn,
} from '@/engines/us-contract';
import { MAX_NAME, MAX_TEXT, type Options } from './options';
import { s } from './strings';

const WITNESS_COUNT = { none: 0, one: 1, two: 2 } as const;

/** Michigan sets the wording of a patient advocate designation and its acceptance. */
const michigan = (values: Options): boolean =>
  isState(values.usState) && patientAdvocateState(values.usState);

/** Whether the agent may decide from signing: asked for, and allowed by the state chosen. */
const immediate = (values: Options): boolean =>
  values.effective === 'now' &&
  !(isState(values.usState) && healthImmediateVoid(values.usState) !== null);

/** The witness lines to print: what was asked for, or what the state requires if that is more. */
export function witnessCount(values: Options): number {
  const asked = WITNESS_COUNT[values.witnesses];
  const required = isState(values.usState) ? (healthSigning(values.usState)?.witnesses ?? 0) : 0;
  return Math.max(asked, required);
}

/** Whether a notary's certificate is printed: asked for, or required by the state chosen. */
export const notarized = (values: Options): boolean =>
  values.notarize ||
  (isState(values.usState) && healthSigning(values.usState)?.notary === 'required');

/** The document for a set of answers. Empty answers become blanks to fill in by hand. */
export function buildAgreement(values: Options): Agreement {
  for (const [text, label] of [
    [values.principal, s.principal],
    [values.principalAddress, s.principalAddress],
    [values.agent, s.agent],
    [values.agentContact, s.agentContact],
    [values.alternate, s.alternate],
    [values.alternateContact, s.alternateContact],
    [values.alternate2, s.alternate2],
    [values.alternate2Contact, s.alternate2Contact],
    [values.governingLaw, s.governingLaw],
    [values.notaryState, s.notaryState],
    [values.notaryCounty, s.notaryCounty],
  ] as const) {
    checkLength(text, label, MAX_NAME);
  }
  checkLength(values.wishes, s.wishes, MAX_TEXT);

  const mi = michigan(values);
  const title = mi ? s.titleMichigan : s.title;
  const alternates = [
    { name: values.alternate, contact: values.alternateContact },
    { name: values.alternate2, contact: values.alternate2Contact },
  ]
    .filter(({ name }) => name.trim() !== '')
    .map(({ name, contact }) => ({ name: name.trim(), text: partyText(name, contact) }));
  const wishes = answerLines(values.wishes);
  const prolong = values.lifeSupport === 'prolong';
  const life =
    values.lifeSupport === 'agent'
      ? s.lifeAgentText
      : values.lifeSupport === 'comfort'
        ? s.lifeComfortText
        : s.lifeProlongText;
  const organs =
    values.organs === 'agent'
      ? s.organsAgentText
      : values.organs === 'donate'
        ? s.organsDonateText
        : s.organsNoneText;
  const effective = mi
    ? s.effectiveMichigan
    : immediate(values)
      ? s.effectiveNowText
      : s.effectiveIncapacityText;

  const witnesses = witnessCount(values);
  const docName = mi ? s.docNameMichigan : s.docName;
  const witnessLead =
    s.witnessLead +
    (isState(values.usState) && healthWitnessesUnrelated(values.usState)
      ? s.witnessAllUnrelated
      : s.witnessOneUnrelated);
  const notary = notarized(values)
    ? stateNotarization(s.notaryDocument, values.usState, values.notaryState, values.notaryCounty)
    : null;
  const accepts = values.agentSigns || mi;
  const signing: Block[] = [
    { kind: 'paragraph', text: s.signatureLead },
    { kind: 'signature', party: filled(values.principal), role: s.principalRole },
    ...(witnesses > 0 ? [{ kind: 'paragraph', text: witnessLead } as const] : []),
    ...Array.from({ length: witnesses }).flatMap((): Block[] => [
      { kind: 'signature', party: BLANK, role: s.witnessRole },
      { kind: 'lines', lines: [s.witnessAddress] },
    ]),
    ...(notary ? notary.blocks : []),
    ...(accepts
      ? ([
          { kind: 'lines', lines: [s.acceptanceTitle] },
          { kind: 'paragraph', text: mi ? s.acceptanceMichigan : s.acceptance },
          ...(mi
            ? statutory.miAdvocateAcceptance.map((text): Block => ({ kind: 'paragraph', text }))
            : []),
          { kind: 'signature', party: filled(values.agent), role: s.agentRole },
          ...alternates.map(({ name }): Block => ({
            kind: 'signature',
            party: name,
            role: s.alternateRole,
          })),
        ] satisfies Block[])
      : []),
  ];

  const opening = mi ? s.openingMichigan : s.opening;
  return {
    title,
    blocks: [
      { kind: 'title', text: title },
      { kind: 'paragraph', text: s.notice },
      {
        kind: 'paragraph',
        text: opening(
          writtenDate(values.docDate),
          partyText(values.principal, values.principalAddress),
          partyText(values.agent, values.agentContact),
        ),
      },
      ...numberClauses([
        alternates.length > 0 && {
          heading: s.alternateHeading,
          text: s.alternateLead,
          items: alternates.map(({ text }) => text),
          after: s.alternateAfter,
        },
        {
          heading: s.authorityHeading,
          text: s.authorityLead,
          items: [
            s.authorityConsent,
            s.authorityProviders,
            s.authorityFacilities,
            s.authorityRecords,
            s.authorityOrders,
            s.authorityHire,
          ],
          after: s.authorityAfter,
        },
        { heading: s.wishesFollowHeading, text: s.wishesFollow },
        { heading: s.lifeHeading, text: life + s.comfort },
        !prolong && {
          heading: s.feedingHeading,
          text: values.tubeFeeding ? s.feedingAgent : s.feedingKeep,
        },
        wishes.length > 0 && { heading: s.otherHeading, text: s.otherLead, items: wishes },
        {
          heading: s.limitsHeading,
          text: s.limitsLead,
          items: [s.limitMental, s.limitComfort, s.limitObject, s.limitPay, s.limitLaw],
        },
        { heading: s.effectiveHeading, text: effective + s.durable },
        { heading: s.organsHeading, text: organs + (values.afterDeath ? s.afterDeathText : '') },
        { heading: s.relianceHeading, text: s.reliance },
        values.guardian && { heading: s.guardianHeading, text: s.guardianText },
        { heading: s.endHeading, text: s.endText + (values.revokePrior ? s.priorRevoke : '') },
        ...closingClauses({
          document: docName,
          usState: values.usState,
          governingLaw: values.governingLaw,
          courts: false,
        }),
        severabilityClause(docName),
      ]),
      ...signing,
    ],
  };
}

/** What these answers run into, in general and under the chosen state's law. */
export function warnings(values: Options): string[] {
  const out = [s.warnNotOrders, s.warnAgentChoice, s.warnHipaa, s.warnCopies];
  const sealed = notarized(values);
  if (witnessCount(values) === 0 && !sealed) out.push(s.warnNoWitness);
  const state = values.usState;
  if (!isState(state)) {
    return values.effective === 'now' ? [...out, s.warnNowUnchecked] : out;
  }

  const name = STATE_NAMES[state];
  const blocked = healthImmediateVoid(state);
  const note = healthNote(state);
  return [
    ...signingWarning(state, healthSigning(state), sealed, 'health'),
    ...(values.effective === 'now' && blocked ? [warn.healthImmediate(name, blocked)] : []),
    ...(values.effective === 'now' && !blocked && !healthImmediateAllowed(state)
      ? [s.warnNowUnchecked]
      : []),
    ...(note ? [warn.stateNote(name, note.note, note.source)] : []),
    ...out,
    ...closingWarnings({ usState: state, notarize: sealed }),
  ];
}
