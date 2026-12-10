import { field, type Fields, type FieldValues } from '@/lib/fields';
import { s } from './strings';

export const MAX_NAME = 200;
export const MAX_TEXT = 1500;

export const fields = {
  role: field.segmented(
    s.role,
    { contractor: s.contractor, consultant: s.consultant },
    'contractor',
    {
      help: s.roleHelp,
    },
  ),
  client: field.text(s.client, '', { placeholder: s.partyPlaceholder, maxLength: MAX_NAME }),
  clientAddress: field.text(s.clientAddress, '', {
    placeholder: s.addressPlaceholder,
    maxLength: MAX_NAME,
  }),
  provider: field.text(s.provider, '', { placeholder: s.partyPlaceholder, maxLength: MAX_NAME }),
  providerAddress: field.text(s.providerAddress, '', {
    placeholder: s.addressPlaceholder,
    maxLength: MAX_NAME,
  }),
  effectiveDate: field.text(s.effectiveDate, '', {
    placeholder: s.datePlaceholder,
    maxLength: 20,
    help: s.dateHelp,
  }),
  endDate: field.text(s.endDate, '', {
    placeholder: s.datePlaceholder,
    maxLength: 20,
    help: s.endDateHelp,
  }),
  services: field.text(s.services, '', {
    multiline: true,
    maxLength: MAX_TEXT,
    placeholder: s.servicesPlaceholder,
    help: s.servicesHelp,
  }),
  fee: field.text(s.fee, '', {
    placeholder: s.feePlaceholder,
    maxLength: MAX_NAME,
    help: s.feeHelp,
  }),
  invoicing: field.select(
    s.invoicing,
    { monthly: s.invoiceMonthly, milestone: s.invoiceMilestone, completion: s.invoiceCompletion },
    'monthly',
  ),
  paymentDays: field.number(s.paymentDays, 30, { min: 0, max: 120, step: 1, unit: s.daysUnit }),
  expenses: field.toggle(s.expenses, true, { help: s.expensesHelp }),
  ownership: field.segmented(
    s.ownership,
    { client: s.ownerClient, provider: s.ownerProvider },
    'client',
    {
      help: s.ownershipHelp,
    },
  ),
  confidentiality: field.toggle(s.confidentiality, true),
  nonSolicit: field.toggle(s.nonSolicit, false, { help: s.nonSolicitHelp }),
  liabilityCap: field.toggle(s.liabilityCap, true, { help: s.liabilityCapHelp }),
  noticeDays: field.number(s.noticeDays, 14, { min: 0, max: 180, step: 1, unit: s.daysUnit }),
  governingLaw: field.text(s.governingLaw, '', {
    placeholder: s.lawPlaceholder,
    maxLength: MAX_NAME,
    help: s.lawHelp,
  }),
  clientSigner: field.text(s.clientSigner, '', {
    placeholder: s.signerPlaceholder,
    maxLength: MAX_NAME,
  }),
  providerSigner: field.text(s.providerSigner, '', {
    placeholder: s.signerPlaceholder,
    maxLength: MAX_NAME,
  }),
  pageSize: field.segmented(s.pageSize, { letter: s.letter, a4: s.a4 }, 'letter'),
} satisfies Fields;

export type Options = FieldValues<typeof fields>;
