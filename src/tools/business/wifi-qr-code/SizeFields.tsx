'use client';

import { useState } from 'react';
import { NumberInput } from '@/ui';
import { MAX_SIDE_MM, MIN_SIDE_MM, shownIn, toMm, UNITS, type Unit } from './size';
import { s } from './strings';

export type LabelSize = { width: number; height: number };
type Side = keyof LabelSize;

const SIDES: readonly { side: Side; labels: Record<Unit, string> }[] = [
  { side: 'width', labels: { in: s.widthInches, mm: s.widthMm } },
  { side: 'height', labels: { in: s.heightInches, mm: s.heightMm } },
];
const STEP: Record<Unit, number> = { in: 0.1, mm: 1 };
const FIELDS = SIDES.flatMap(({ side, labels }) =>
  UNITS.map((unit) => ({ side, unit, label: labels[unit], step: STEP[unit] })),
);

/** The label's width and height, each in inches and in millimetres. Typing in one fills the other. */
export function SizeFields({
  size,
  onChange,
}: {
  size: LabelSize;
  onChange: (size: Partial<LabelSize>) => void;
}) {
  // What was typed, for each side, so its own field shows it as typed and not rounded.
  const [typed, setTyped] = useState<Partial<Record<Side, { unit: Unit; value: number }>>>({});
  return (
    <fieldset className="min-w-0">
      <legend className="mb-1.5 text-[13px] font-medium text-ink">{s.labelSize}</legend>
      <div className="grid grid-cols-2 gap-3">
        {FIELDS.map(({ side, unit, label, step }) => {
          const last = typed[side];
          const own = last?.unit === unit && toMm(last.value, unit) === size[side];
          return (
            <NumberInput
              key={label}
              label={label}
              value={own ? last.value : shownIn(size[side], unit)}
              min={shownIn(MIN_SIDE_MM, unit)}
              max={shownIn(MAX_SIDE_MM, unit)}
              step={step}
              onChange={(value) => {
                setTyped((current) => ({ ...current, [side]: { unit, value } }));
                onChange({ [side]: toMm(value, unit) });
              }}
            />
          );
        })}
      </div>
    </fieldset>
  );
}
