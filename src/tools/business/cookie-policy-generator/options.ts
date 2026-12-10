import { field, type Fields, type FieldValues } from '@/lib/fields';
import { s } from './strings';

export const fields = {
  orgName: field.text(s.orgName, s.sampleOrg, { maxLength: 120 }),
  website: field.text(s.website, s.sampleWebsite, { maxLength: 200, inputMode: 'url' }),
  contactEmail: field.text(s.contactEmail, s.sampleEmail, { maxLength: 200, inputMode: 'email' }),
  effectiveDate: field.text(s.effectiveDate, '', { maxLength: 60, help: s.effectiveDateHelp }),
  preferences: field.toggle(s.preferences, true, { help: s.preferencesHelp }),
  analytics: field.toggle(s.analytics, true, { help: s.analyticsHelp }),
  advertising: field.toggle(s.advertising, false, { help: s.advertisingHelp }),
  social: field.toggle(s.social, false, { help: s.socialHelp }),
  consent: field.select(
    s.consent,
    { banner: s.consentBanner, settings: s.consentSettings, none: s.consentNone },
    'banner',
    { help: s.consentHelp },
  ),
  similar: field.toggle(s.similar, true, { help: s.similarHelp }),
  cookieList: field.text(s.cookieList, '', {
    multiline: true,
    maxLength: 3000,
    placeholder: s.cookieListPlaceholder,
    help: s.cookieListHelp,
  }),
  privacyUrl: field.text(s.privacyUrl, '', {
    maxLength: 200,
    inputMode: 'url',
    placeholder: s.privacyUrlPlaceholder,
  }),
} satisfies Fields;

export type Options = FieldValues<typeof fields>;
