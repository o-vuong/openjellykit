import {
  attorneyFeesField,
  countyField,
  disputesField,
  juryWaiverField,
  stateField,
} from '@/engines/us-contract';
import { field, type Fields, type FieldValues } from '@/lib/fields';

const standalone = (values: Record<string, unknown>) => values.basis === 'standalone';
import { s } from './strings';

export const MAX_NAME = 200;
export const MAX_TEXT = 2000;

const list = (label: string, placeholder: string, help: string) =>
  field.text(label, '', { multiline: true, maxLength: MAX_TEXT, placeholder, help });

export const fields = {
  basis: field.segmented(
    s.basis,
    { master: s.basisMaster, standalone: s.basisStandalone },
    'master',
    {
      help: s.basisHelp,
    },
  ),
  masterAgreement: field.text(s.masterAgreement, '', {
    placeholder: s.masterPlaceholder,
    maxLength: MAX_NAME,
    help: s.masterHelp,
  }),
  masterDate: field.text(s.masterDate, '', { placeholder: s.datePlaceholder, maxLength: 20 }),
  sowNumber: field.text(s.sowNumber, '', { placeholder: s.sowNumberPlaceholder, maxLength: 40 }),
  project: field.text(s.project, '', { placeholder: s.projectPlaceholder, maxLength: MAX_NAME }),
  client: field.text(s.client, '', { placeholder: s.partyPlaceholder, maxLength: MAX_NAME }),
  provider: field.text(s.provider, '', { placeholder: s.partyPlaceholder, maxLength: MAX_NAME }),
  effectiveDate: field.text(s.effectiveDate, '', {
    placeholder: s.datePlaceholder,
    maxLength: 20,
    help: s.dateHelp,
  }),
  endDate: field.text(s.endDate, '', { placeholder: s.datePlaceholder, maxLength: 20 }),
  scope: list(s.scope, s.scopePlaceholder, s.listHelp),
  deliverables: list(s.deliverables, s.deliverablesPlaceholder, s.listHelp),
  milestones: list(s.milestones, s.milestonesPlaceholder, s.milestonesHelp),
  outOfScope: list(s.outOfScope, s.outOfScopePlaceholder, s.optionalListHelp),
  assumptions: list(s.assumptions, s.assumptionsPlaceholder, s.optionalListHelp),
  fee: field.text(s.fee, '', {
    placeholder: s.feePlaceholder,
    maxLength: MAX_NAME,
    help: s.feeHelp,
  }),
  feeKind: field.segmented(s.feeKind, { fixed: s.feeFixed, time: s.feeTime }, 'fixed'),
  paymentDays: field.number(s.paymentDays, 30, { min: 0, max: 120, step: 1, unit: s.daysUnit }),
  acceptanceDays: field.number(s.acceptanceDays, 5, {
    min: 1,
    max: 60,
    step: 1,
    unit: s.businessDaysUnit,
    help: s.acceptanceHelp,
  }),
  acceptanceCriteria: list(s.acceptanceCriteria, s.criteriaPlaceholder, s.optionalListHelp),
  revisionRounds: field.number(s.revisionRounds, 2, {
    min: 0,
    max: 10,
    step: 1,
    help: s.revisionHelp,
  }),
  warrantyDays: field.number(s.warrantyDays, 30, {
    min: 0,
    max: 365,
    step: 1,
    unit: s.daysUnit,
    help: s.warrantyHelp,
  }),
  expenses: field.toggle(s.expenses, false, { help: s.expensesHelp }),
  clientLead: field.text(s.clientLead, '', { placeholder: s.leadPlaceholder, maxLength: MAX_NAME }),
  providerLead: field.text(s.providerLead, '', {
    placeholder: s.leadPlaceholder,
    maxLength: MAX_NAME,
  }),
  cancelDays: field.number(s.cancelDays, 0, {
    min: 0,
    max: 180,
    step: 1,
    unit: s.daysUnit,
    help: s.cancelHelp,
    when: standalone,
  }),
  usState: { ...stateField(), when: standalone },
  governingLaw: field.text(s.governingLaw, '', {
    placeholder: s.lawPlaceholder,
    maxLength: MAX_NAME,
    help: s.lawHelp,
    when: (values) => standalone(values) && values.usState === 'none',
  }),
  county: { ...countyField(), when: (values) => standalone(values) && values.usState !== 'none' },
  disputes: { ...disputesField(true), when: standalone },
  attorneyFees: { ...attorneyFeesField(), when: standalone },
  juryWaiver: {
    ...juryWaiverField(),
    when: (values) => standalone(values) && values.disputes !== 'arbitration',
  },
  clientSigner: field.text(s.clientSigner, '', {
    placeholder: s.signerPlaceholder,
    maxLength: MAX_NAME,
  }),
  providerSigner: field.text(s.providerSigner, '', {
    placeholder: s.signerPlaceholder,
    maxLength: MAX_NAME,
  }),
  pageSize: field.segmented(s.pageSize, { letter: s.letter, a4: s.a4, legal: s.legal }, 'letter', {
    help: s.pageSizeHelp,
  }),
} satisfies Fields;

export type Options = FieldValues<typeof fields>;
