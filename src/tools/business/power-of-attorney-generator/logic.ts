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
  type ClauseDraft,
} from '@/engines/agreement-document';
import {
  STATE_NAMES,
  agentMustSign,
  closingClauses,
  closingWarnings,
  isState,
  poaNote,
  poaRecordingNote,
  poaSigning,
  severabilityClause,
  signingWarning,
  springingPoaVoid,
  stateNotarization,
  statutory,
  warn,
} from '@/engines/us-contract';
import { MAX_NAME, MAX_TEXT, SUBJECTS, type Options, type Subject } from './options';
import { s } from './strings';

const SUBJECT_TEXT: Record<Subject, string> = {
  realProperty: s.subjectRealProperty,
  personalProperty: s.subjectPersonalProperty,
  investments: s.subjectInvestments,
  banking: s.subjectBanking,
  business: s.subjectBusiness,
  insurance: s.subjectInsurance,
  estates: s.subjectEstates,
  claims: s.subjectClaims,
  family: s.subjectFamily,
  benefits: s.subjectBenefits,
  retirement: s.subjectRetirement,
  taxes: s.subjectTaxes,
  digital: s.subjectDigital,
};

const WITNESS_COUNT = { none: 0, one: 1, two: 2 } as const;

/**
 * Whether the power waits for incapacity: asked for, durable, and allowed by the state chosen.
 * A power that is not durable ends on incapacity, so it cannot also begin there.
 */
const springs = (values: Options): boolean =>
  values.durable &&
  values.effective === 'incapacity' &&
  !(isState(values.usState) && springingPoaVoid(values.usState));

/** Whether a notary's certificate is printed: asked for, or required by the state chosen. */
export const notarized = (values: Options): boolean =>
  values.notarize || (isState(values.usState) && poaSigning(values.usState)?.notary === 'required');

const paragraphs = (texts: readonly string[]): Block[] =>
  texts.map((text) => ({ kind: 'paragraph', text }));

/**
 * The warning to the principal that opens the document. Pennsylvania, New York and California
 * prescribe its wording; Pennsylvania wants capitals and the principal's signature under it.
 */
function openingNotice(values: Options): Block[] {
  if (values.usState === 'PA') {
    return [
      ...paragraphs(statutory.paNotice.map((text) => text.toUpperCase())),
      { kind: 'signature', party: filled(values.principal), role: s.principalRole },
    ];
  }
  if (values.usState === 'NY') return paragraphs(statutory.nyCaution);
  if (values.usState === 'CA' && values.durable) return paragraphs(statutory.caPrincipal);
  return [{ kind: 'paragraph', text: s.noticePrincipal }];
}

/**
 * The agent's part at the end: the state's own notice or acknowledgment where it has one. Where a
 * statute has each agent acknowledge alone, the wording is printed once for each signer. New York
 * gives an agent no authority until the agent's own signature is notarized, so each signer there
 * gets a notary's certificate.
 */
function agentSection(values: Options, hasSuccessor: boolean, notary: Block[]): Block[] {
  const signers: Block[] = [
    { kind: 'signature', party: filled(values.agent), role: s.agentRole },
    ...(hasSuccessor
      ? [{ kind: 'signature', party: filled(values.successor), role: s.successorRole } as const]
      : []),
  ];
  const title: Block = { kind: 'lines', lines: [s.acceptanceTitle] };
  const each = (texts: readonly string[]): Block[] =>
    signers.flatMap((signer) => [...paragraphs(texts), signer]);
  switch (values.usState) {
    case 'PA':
      return values.agentSigns ? [title, ...each(statutory.paAcknowledgment)] : [];
    case 'NY':
      return [
        ...paragraphs(statutory.nyAgentInfo),
        ...(values.agentSigns
          ? [
              { kind: 'paragraph', text: s.acceptance } as const,
              ...signers.flatMap((signer) => [signer, ...notary]),
            ]
          : []),
      ];
    case 'CA':
      // The statutory notice ends in the agent's acknowledgment, so it always has a place to sign.
      if (values.durable) return [...paragraphs(statutory.caAgent), ...signers];
      break;
    case 'MI':
      if (values.durable) {
        return values.agentSigns
          ? [
              ...each(statutory.miAgentAcknowledgment),
              { kind: 'paragraph', text: statutory.miAgentAdvice },
            ]
          : [];
      }
      break;
    default:
  }
  return values.agentSigns ? [title, { kind: 'paragraph', text: s.acceptance }, ...signers] : [];
}

/** The witness lines to print: what was asked for, or what the state requires if that is more. */
export function witnessCount(values: Options): number {
  const asked = WITNESS_COUNT[values.witnesses];
  const required = isState(values.usState) ? (poaSigning(values.usState)?.witnesses ?? 0) : 0;
  return Math.max(asked, required);
}

/** The power of attorney for a set of answers. Empty answers become blanks to fill in by hand. */
export function buildAgreement(values: Options): Agreement {
  for (const [text, label] of [
    [values.principal, s.principal],
    [values.principalAddress, s.principalAddress],
    [values.agent, s.agent],
    [values.agentAddress, s.agentAddress],
    [values.successor, s.successor],
    [values.successorAddress, s.successorAddress],
    [values.monitor, s.monitor],
    [values.governingLaw, s.governingLaw],
    [values.notaryState, s.notaryState],
    [values.notaryCounty, s.notaryCounty],
  ] as const) {
    checkLength(text, label, MAX_NAME);
  }
  checkLength(values.task, s.task, MAX_TEXT);
  const date = writtenDate(values.docDate);

  const limited = values.scope === 'limited';
  const hasSuccessor = values.successor.trim() !== '';
  const title = limited ? s.titleLimited : values.durable ? s.titleDurable : s.titleGeneral;

  const florida = values.usState === 'FL';
  const subjects = SUBJECTS.filter((key) => values.allPowers || values[key]).map(
    (key) =>
      SUBJECT_TEXT[key] +
      (!florida
        ? ''
        : key === 'banking'
          ? s.floridaBanking
          : key === 'investments'
            ? s.floridaInvestments
            : ''),
  );
  const tasks = answerLines(values.task);
  const authority: ClauseDraft = limited
    ? tasks.length > 0
      ? { heading: s.taskHeading, text: s.taskLead, items: tasks, after: s.taskAfter }
      : { heading: s.taskHeading, text: s.taskBlank, after: s.taskAfter }
    : {
        heading: s.authorityHeading,
        text: s.authorityLead,
        items: subjects,
        after: s.authorityAfter,
      };

  // The powers the law wants granted in so many words. A limited power grants none of them.
  const gifts = limited ? 'none' : values.gifts;
  const beneficiaries = !limited && values.beneficiaries;
  const trusts = !limited && values.trusts;
  const delegate = !limited && values.delegate;
  const express = [
    gifts === 'limited' && `${s.expressGiftsLimited} ${s.expressGiftsSelf}`,
    gifts === 'any' && `${s.expressGiftsAny} ${s.expressGiftsSelf}`,
    // Florida wants an initial beside each power it lists, so each gets its own line.
    beneficiaries && s.expressSurvivorship,
    beneficiaries && s.expressBeneficiaries,
    trusts && s.expressTrustCreate,
    trusts && s.expressTrusts,
    delegate && s.expressDelegate,
  ]
    .filter((item): item is string => Boolean(item))
    .map((item) => item + s.initials);
  const limits = [
    s.limitWill,
    s.limitHealth,
    s.limitVote,
    gifts === 'none' && s.limitGifts,
    !beneficiaries && s.limitBeneficiaries,
    !trusts && s.limitTrusts,
    !delegate && s.limitDelegate,
    s.limitSelf,
    s.limitDisclaim,
  ].filter((item): item is string => Boolean(item));

  const durableText = limited ? s.durableLimitedText : s.durableText;
  const duration =
    (values.durable ? durableText + (florida ? s.durableFlorida : '') : s.notDurableText) +
    (!limited
      ? ''
      : values.expires.trim() === ''
        ? s.expiresDone
        : s.expiresText(writtenDate(values.expires)));
  const witnesses = witnessCount(values);
  const notary = notarized(values)
    ? stateNotarization(s.notaryDocument, values.usState, values.notaryState, values.notaryCounty)
    : null;

  const signing: Block[] = [
    { kind: 'paragraph', text: s.signatureLead },
    { kind: 'signature', party: filled(values.principal), role: s.principalRole },
    ...(witnesses > 0 ? [{ kind: 'paragraph', text: s.witnessLead } as const] : []),
    ...Array.from({ length: witnesses }).flatMap((): Block[] => [
      { kind: 'signature', party: BLANK, role: s.witnessRole },
      { kind: 'lines', lines: [s.witnessAddress] },
    ]),
    ...(notary ? notary.blocks : []),
    ...agentSection(values, hasSuccessor, notary ? notary.blocks : []),
  ];

  return {
    title,
    blocks: [
      { kind: 'title', text: title },
      ...openingNotice(values),
      {
        kind: 'paragraph',
        text: s.opening(
          date,
          partyText(values.principal, values.principalAddress),
          partyText(values.agent, values.agentAddress),
        ),
      },
      ...numberClauses([
        hasSuccessor && {
          heading: s.successorHeading,
          text: s.successorText(partyText(values.successor, values.successorAddress)),
        },
        authority,
        express.length > 0 && { heading: s.expressHeading, text: s.expressLead, items: express },
        { heading: s.limitsHeading, text: s.limitsLead, items: limits },
        {
          heading: s.effectiveHeading,
          text: springs(values)
            ? s.effectiveIncapacityText(
                values.doctors === 'two' ? s.doctorsTwoText : s.doctorsOneText,
              )
            : s.effectiveNowText,
        },
        { heading: s.durationHeading, text: duration },
        {
          heading: s.dutiesHeading,
          text: s.dutiesLead,
          items: [
            s.dutyLoyal,
            s.dutyCare,
            s.dutyConflict,
            s.dutySeparate,
            s.dutyRecords,
            s.dutyPlan,
            s.dutyHealth,
          ],
          after:
            s.accountText +
            (values.monitor.trim() === '' ? '' : s.accountMonitor(values.monitor.trim())),
        },
        {
          heading: s.payHeading,
          text: values.compensation === 'reasonable' ? s.payReasonable : s.payExpenses,
        },
        { heading: s.relianceHeading, text: s.reliance },
        { heading: s.liabilityHeading, text: s.liability },
        !limited && values.guardian && { heading: s.guardianHeading, text: s.guardianText },
        {
          heading: s.endHeading,
          text: s.endText + s.endResign + (values.revokePrior ? s.priorRevoke : s.priorKeep),
        },
        ...closingClauses({
          document: s.poaName,
          usState: values.usState,
          governingLaw: values.governingLaw,
          courts: false,
        }),
        severabilityClause(s.poaName),
      ]),
      ...signing,
    ],
  };
}

/** What these answers run into, in general and under the chosen state's law. */
export function warnings(values: Options): string[] {
  const out: string[] = [];
  const limited = values.scope === 'limited';
  const covers = (key: Subject) => !limited && (values.allPowers || values[key]);
  const sealed = notarized(values);
  if (!limited && !values.allPowers && !SUBJECTS.some((key) => values[key])) {
    out.push(s.warnNoSubjects);
  }
  if (!limited && values.gifts === 'any') out.push(s.warnGifts);
  if (limited) out.push(s.warnLimited);
  if (limited && values.expires.trim() === '') out.push(s.warnNoEndDate);
  if (!values.durable && values.effective === 'incapacity') out.push(s.warnNotDurableSpringing);
  if (springs(values)) out.push(s.warnSpringingHipaa);
  if (limited || covers('realProperty')) out.push(s.warnRealEstate);
  if (covers('taxes')) out.push(s.warnTaxes);
  if (covers('benefits') || covers('retirement')) out.push(s.warnBenefits);
  if (!sealed) out.push(s.warnNotaryOff);
  const state = values.usState;
  if (!isState(state)) return out;

  const name = STATE_NAMES[state];
  const note = (found: { note: string; source: string } | null) =>
    found ? [warn.stateNote(name, found.note, found.source)] : [];
  const mustSign = agentMustSign(state);
  // Michigan asks for the agent's acknowledgment only under a durable power.
  const signFirst = mustSign && !values.agentSigns && (state !== 'MI' || values.durable);
  const waits = values.durable && values.effective === 'incapacity';
  return [
    ...out,
    ...signingWarning(state, poaSigning(state), sealed),
    ...(waits && springingPoaVoid(state) ? [warn.springing(name)] : []),
    ...(signFirst ? [warn.agentMustSign(name, mustSign)] : []),
    ...note(poaNote(state)),
    ...(limited || covers('realProperty') ? note(poaRecordingNote(state)) : []),
    ...(state === 'FL' && values.compensation === 'reasonable' ? [s.warnPaid(name)] : []),
    ...closingWarnings({ usState: state, notarize: sealed }),
  ];
}
