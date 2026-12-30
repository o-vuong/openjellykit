import { useId, useMemo } from 'react';
import { defaultValues } from '@/lib/fields';
import { LAYOUT_KEYS, LAYOUT_SLOTS, type LayoutKey } from './layouts';
import { buildSignature } from './logic';
import { fields, type Options } from './options';
import { renderSignature } from './SignatureView';
import { s } from './strings';

const NAMES = new Map(fields.layout.options.map((option) => [option.value, option.label]));

/** The same short details in every small picture, so that only the arrangement differs. */
function sample(layout: LayoutKey, accent: string, font: Options['font']): Options {
  const slot = LAYOUT_SLOTS[layout];
  return {
    ...defaultValues(fields),
    name: s.thumbName,
    jobTitle: s.thumbTitle,
    company: s.thumbCompany,
    layout,
    accent,
    font,
    photoUrl: slot.photo ? s.thumbImage : '',
    logoUrl: slot.logo ? s.thumbImage : '',
    logoWidth: 96,
    email: s.thumbEmail,
    photoSize: 72,
  };
}

/** The templates as small pictures of themselves, in the chosen color and font. */
export function TemplatePicker({
  value,
  accent,
  font,
  onChange,
}: {
  value: LayoutKey;
  accent: string;
  font: Options['font'];
  onChange: (layout: LayoutKey) => void;
}) {
  const group = useId();
  const pictures = useMemo(
    () =>
      LAYOUT_KEYS.map((layout) => ({
        layout,
        picture: renderSignature(buildSignature(sample(layout, accent, font)).root, true),
      })),
    [accent, font],
  );
  return (
    <fieldset className="min-w-0">
      <legend className="mb-2 text-[13px] font-medium text-ink">{s.layout}</legend>
      <div className="flex scrollbar-slim gap-2.5 max-sm:overflow-x-auto max-sm:p-0.5 max-sm:pb-2 sm:grid sm:grid-cols-3 xl:grid-cols-4">
        {pictures.map(({ layout, picture }) => (
          <label
            key={layout}
            className="relative flex min-w-0 cursor-pointer flex-col overflow-hidden rounded-md border border-line-strong bg-surface shade hover:border-accent-line has-checked:border-accent has-checked:ring-1 has-checked:ring-accent has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent max-sm:w-40 max-sm:shrink-0"
          >
            <input
              type="radio"
              name={group}
              value={layout}
              checked={layout === value}
              onChange={() => onChange(layout)}
              className="peer sr-only"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none flex h-24 items-center justify-center overflow-hidden"
              style={{ backgroundColor: '#ffffff' }}
            >
              <span className="block shrink-0" style={{ zoom: 0.37 }}>
                {picture}
              </span>
            </span>
            <span className="border-t border-line px-2 py-1.5 text-xs font-medium text-ink-soft peer-checked:text-accent-text">
              {NAMES.get(layout)}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
