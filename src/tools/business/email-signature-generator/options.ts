import { code } from '@/lib/strings';
import { field, type Fields, type FieldValues } from '@/lib/fields';
import { LAYOUT_SLOTS, type LayoutKey } from './layouts';
import { s } from './strings';

const LINE = { maxLength: 120 } as const;
const URL_FIELD = { maxLength: 500, inputMode: 'url', placeholder: code`https://` } as const;

type Values = Parameters<NonNullable<Fields[string]['when']>>[0];
const filled = (key: string) => (values: Values) => String(values[key]).trim() !== '';
/** The photo's shape and size also apply to the initials shown in its place. */
const slots = (values: Values) => LAYOUT_SLOTS[values.layout as LayoutKey];
const takesInitials = (values: Values) => slots(values).photo || values.layout === 'corporate';
const hasPicture = (values: Values) =>
  (slots(values).photo || slots(values).logo) &&
  (filled('photoUrl')(values) || (values.monogram === true && takesInitials(values)));

export const fields = {
  // Chosen from the pictures of the templates (TemplatePicker.tsx), not from the form.
  layout: field.select(
    s.layout,
    {
      side: s.layoutSide,
      columns: s.layoutColumns,
      corporate: s.layoutCorporate,
      dual: s.layoutDual,
      panel: s.layoutPanel,
      band: s.layoutBand,
      centered: s.layoutCentered,
      stacked: s.layoutStacked,
      rule: s.layoutRule,
      details: s.layoutDetails,
      text: s.layoutText,
    } satisfies Record<LayoutKey, string>,
    'side',
    { when: () => false },
  ),
  name: field.text(s.name, s.sampleName, LINE),
  jobTitle: field.text(s.jobTitle, s.sampleTitle, LINE),
  company: field.text(s.company, s.sampleCompany, LINE),
  detail: field.text(s.detail, '', { ...LINE, help: s.detailHelp }),
  phone: field.text(s.phone, s.samplePhone, { ...LINE }),
  mobile: field.text(s.mobile, '', { ...LINE }),
  email: field.text(s.email, s.sampleEmail, { ...LINE, inputMode: 'email' }),
  website: field.text(s.website, s.sampleWebsite, { ...LINE, inputMode: 'url' }),
  address: field.text(s.address, '', { maxLength: 200 }),
  photoUrl: field.text(s.photoUrl, '', { ...URL_FIELD, help: s.photoUrlHelp }),
  monogram: field.toggle(s.monogram, true, {
    help: s.monogramHelp,
    when: (values) => !filled('photoUrl')(values) && takesInitials(values),
  }),
  photoShape: field.segmented(s.photoShape, { circle: s.circle, square: s.square }, 'circle', {
    when: hasPicture,
  }),
  photoSize: field.slider(
    s.photoSize,
    80,
    { min: 40, max: 160, step: 4, unit: s.px },
    { when: hasPicture },
  ),
  logoUrl: field.text(s.logoUrl, '', { ...URL_FIELD, help: s.logoUrlHelp }),
  logoWidth: field.slider(
    s.logoWidth,
    120,
    { min: 40, max: 240, step: 4, unit: s.px },
    { when: filled('logoUrl') },
  ),
  // Set beside the picture itself (HandwritingSlot.tsx), not in the form.
  signatureUrl: field.text(s.signatureUrl, '', { ...URL_FIELD, when: () => false }),
  signatureWidth: field.slider(
    s.handwritingWidth,
    160,
    { min: 80, max: 280, step: 4, unit: s.px },
    { when: () => false },
  ),
  linkedin: field.text(s.linkedin, s.sampleLinkedin, URL_FIELD),
  x: field.text(s.x, '', URL_FIELD),
  github: field.text(s.github, '', URL_FIELD),
  instagram: field.text(s.instagram, '', URL_FIELD),
  facebook: field.text(s.facebook, '', URL_FIELD),
  youtube: field.text(s.youtube, '', URL_FIELD),
  socialStyle: field.segmented(s.socialStyle, { badges: s.badges, text: s.textLinks }, 'badges'),
  buttonText: field.text(s.buttonText, '', {
    maxLength: 40,
    placeholder: s.buttonPlaceholder,
    help: s.buttonHelp,
  }),
  buttonUrl: field.text(s.buttonUrl, '', { ...URL_FIELD, when: filled('buttonText') }),
  bannerUrl: field.text(s.bannerUrl, '', { ...URL_FIELD, help: s.bannerHelp }),
  bannerLink: field.text(s.bannerLink, '', { ...URL_FIELD, when: filled('bannerUrl') }),
  bannerAlt: field.text(s.bannerAlt, '', {
    ...LINE,
    help: s.bannerAltHelp,
    when: filled('bannerUrl'),
  }),
  accent: field.color(s.accent, '#0b6e69'),
  font: field.select(
    s.font,
    { sans: s.sans, verdana: s.verdana, trebuchet: s.trebuchet, serif: s.serif },
    'sans',
  ),
  disclaimer: field.text(s.disclaimer, '', {
    multiline: true,
    maxLength: 600,
    help: s.disclaimerHelp,
  }),
} satisfies Fields;

export type Options = FieldValues<typeof fields>;
