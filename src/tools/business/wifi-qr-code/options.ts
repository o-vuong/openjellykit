import { field, type Fields, type FieldValues } from '@/lib/fields';
import { DEFAULT_HEIGHT_MM, DEFAULT_WIDTH_MM } from './size';
import { s } from './strings';

export const fields = {
  ssid: field.text(s.networkName, s.sampleNetwork, { placeholder: s.networkPlaceholder }),
  security: field.select(s.security, { WPA: s.wpa, WEP: s.wep, nopass: s.none }, 'WPA'),
  password: field.text(s.password, s.samplePassword, {
    placeholder: s.passwordPlaceholder,
    mono: true,
    when: (values) => values.security !== 'nopass',
  }),
  hidden: field.toggle(s.hidden, false, { help: s.hiddenHelp }),
  layout: field.segmented(s.layout, { label: s.printable, code: s.codeOnly }, 'label'),
  showPassword: field.toggle(s.showPassword, true, {
    help: s.showPasswordHelp,
    when: (values) => values.layout === 'label' && values.security !== 'nopass',
  }),
  errorCorrection: field.select(
    s.errorCorrection,
    { L: s.low, M: s.medium, Q: s.quartile, H: s.high },
    'M',
  ),
  size: field.slider(
    s.imageSize,
    512,
    { min: 128, max: 2048, step: 32, unit: s.px },
    { when: (values) => values.layout === 'code' },
  ),
  // In millimetres. Drawn by SizeFields, which shows each side in inches too.
  width: field.number(s.widthMm, DEFAULT_WIDTH_MM, { when: () => false }),
  height: field.number(s.heightMm, DEFAULT_HEIGHT_MM, { when: () => false }),
} satisfies Fields;

export type Options = FieldValues<typeof fields>;
