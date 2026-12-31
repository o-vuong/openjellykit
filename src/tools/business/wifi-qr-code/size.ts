import { MM_PER_INCH, POINTS_PER_INCH, roundTo } from '@/engines/paper-size';

/*
 * The label's real size. Millimetres are what is stored; inches are a view of them, so a size is
 * converted once from what was typed and never back again, and cannot drift.
 */

export const UNITS = ['in', 'mm'] as const;
export type Unit = (typeof UNITS)[number];

/** Half an inch to two feet. */
export const MIN_SIDE_MM = 12.7;
export const MAX_SIDE_MM = 609.6;
export const DEFAULT_WIDTH_MM = 101.6;
export const DEFAULT_HEIGHT_MM = 142.24;

/** What a field shows of a side it was not typed in: a thousandth of an inch, a hundredth of a mm. */
const SHOWN_DECIMALS: Record<Unit, number> = { in: 3, mm: 2 };

/** Millimetres of a value typed in `unit`. The rounding only removes binary noise (2.1 in is 53.34). */
export function toMm(value: number, unit: Unit): number {
  return unit === 'mm' ? value : roundTo(value * MM_PER_INCH, 6);
}

/** A side in `unit`, rounded for reading. */
export function shownIn(mm: number, unit: Unit): number {
  return roundTo(unit === 'mm' ? mm : mm / MM_PER_INCH, SHOWN_DECIMALS[unit]);
}

export function sideInRange(mm: number): boolean {
  return Number.isFinite(mm) && mm >= MIN_SIDE_MM && mm <= MAX_SIDE_MM;
}

export const mmToPoints = (mm: number) => (mm / MM_PER_INCH) * POINTS_PER_INCH;

export type Raster = { width: number; height: number; dpi: number };

/** Small labels are held close: twice the detail, up to four inches a side. */
const FINE_MM = 101.6;
/** Under what an iPhone's canvas can hold (16.7 million), with room to spare. */
const MAX_PIXELS = 14_000_000;

/** The pixels a label is drawn with, at the finest resolution that suits its size. */
export function rasterFor(widthMm: number, heightMm: number): Raster {
  const at = (dpi: number): Raster => ({
    width: Math.max(1, Math.round((widthMm / MM_PER_INCH) * dpi)),
    height: Math.max(1, Math.round((heightMm / MM_PER_INCH) * dpi)),
    dpi,
  });
  if (Math.max(widthMm, heightMm) <= FINE_MM) return at(600);
  for (const dpi of [300, 200]) {
    const raster = at(dpi);
    if (raster.width * raster.height <= MAX_PIXELS) return raster;
  }
  return at(150);
}
