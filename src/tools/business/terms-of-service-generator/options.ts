import { field, type Fields, type FieldValues } from '@/lib/fields';
import { s } from './strings';

export const fields = {
  orgName: field.text(s.orgName, s.sampleOrg, { maxLength: 120 }),
  website: field.text(s.website, s.sampleWebsite, { maxLength: 200, inputMode: 'url' }),
  contactEmail: field.text(s.contactEmail, s.sampleEmail, { maxLength: 200, inputMode: 'email' }),
  effectiveDate: field.text(s.effectiveDate, '', { maxLength: 60, help: s.effectiveDateHelp }),
  kind: field.select(
    s.kind,
    { site: s.kindSite, service: s.kindService, shop: s.kindShop },
    'service',
  ),
  minAge: field.number(s.minAge, 16, { min: 13, max: 21, step: 1, unit: s.years }),
  accounts: field.toggle(s.accounts, true),
  userContent: field.toggle(s.userContent, false, { help: s.userContentHelp }),
  paid: field.toggle(s.paid, false),
  subscriptions: field.toggle(s.subscriptions, false, { help: s.subscriptionsHelp }),
  liabilityCap: field.toggle(s.liabilityCap, true, { help: s.liabilityCapHelp }),
  governingLaw: field.text(s.governingLaw, '', {
    maxLength: 120,
    placeholder: s.lawPlaceholder,
    help: s.lawHelp,
  }),
  noticeDays: field.number(s.noticeDays, 30, {
    min: 0,
    max: 90,
    step: 1,
    unit: s.days,
    help: s.noticeHelp,
  }),
} satisfies Fields;

export type Options = FieldValues<typeof fields>;
