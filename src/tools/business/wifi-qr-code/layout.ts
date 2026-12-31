import { POINTS_PER_INCH } from '@/engines/paper-size';
import type { Raster } from './size';

/*
 * Where the parts of a label go, at any size and shape. Text is laid out in units: a caption is 28
 * of them, a value 52. `unit` is how many pixels one is, so the whole design scales with the label.
 */

/** Smaller print than this is left out rather than printed unreadably. */
const MIN_TEXT_POINTS = 3.5;
const LABEL_TEXT = 30;
/** Squares smaller than this are hard for a phone to tell apart on ordinary paper. */
export const MIN_MODULE_MM = 0.35;
/** The blank border, in modules, that the QR standard asks for. */
const QUIET = 4;
/** One label and its value over two lines, and the line that says no password is needed. */
const BLOCK = 164;
const NOTE = 60;

/** `full` has the title and the scan hint, `compact` only the network, `codeOnly` no text at all. */
export type Level = 'full' | 'compact' | 'codeOnly';

export type LabelContent = {
  /** Modules on a side of the code. */
  modules: number;
  password: boolean;
  /** An open network says that no password is needed. */
  open: boolean;
};

export type LabelLayout = {
  level: Level;
  arrangement: 'stacked' | 'beside';
  cell: number;
  codeX: number;
  codeY: number;
  codeSide: number;
  unit: number;
  textCentre: number;
  textWidth: number;
  /** Stacked: the baseline of the title, and of the first line under the code. */
  titleY: number;
  textTop: number;
};

function textUnits(content: LabelContent): number {
  return BLOCK * (content.password ? 2 : 1) + (content.open ? NOTE : 0);
}

function stacked(level: Level, content: LabelContent, { width, height }: Raster): LabelLayout {
  const full = level === 'full';
  const unit = full ? Math.min(width / 1000, height / 1400) : Math.min(width / 600, height / 1000);
  // Everything above and below the code. The full label keeps the same room whatever it says.
  const head = (full ? 200 : 50) * unit;
  const foot = (full ? 480 : textUnits(content) + 70) * unit;
  const { modules } = content;
  const cell = Math.floor(
    Math.min(
      (width - 140 * unit) / modules,
      width / (modules + QUIET * 2),
      (height - head - foot) / modules,
      (height - foot) / (modules + QUIET),
    ),
  );
  const codeSide = cell * modules;
  const top = Math.max(head, full ? 0 : QUIET * cell);
  // A label taller than its content keeps the content together in the middle.
  const slack = Math.max(0, height - top - codeSide - foot) / 2;
  const codeY = Math.round(top + slack);
  return {
    level,
    arrangement: 'stacked',
    cell,
    codeX: Math.round((width - codeSide) / 2),
    codeY,
    codeSide,
    unit,
    textCentre: width / 2,
    textWidth: width - (full ? 140 : 60) * unit,
    titleY: codeY - 70 * unit,
    textTop: codeY + codeSide + (full ? 90 : 70) * unit,
  };
}

function beside(level: Level, content: LabelContent, { width, height }: Raster): LabelLayout {
  const { modules } = content;
  const cell = Math.floor(Math.min(height / (modules + QUIET * 2), (width * 0.5) / modules));
  const codeSide = cell * modules;
  const gap = Math.max(QUIET * cell, Math.min(width, height) * 0.06);
  const room = Math.max(1, width - codeSide - gap * 3);
  const rows = textUnits(content) + (level === 'full' ? 220 : 60);
  const unit = Math.min(height / rows, room / 480);
  // A long, low label keeps the text next to the code instead of adrift in the middle.
  const textWidth = Math.min(room, 900 * unit);
  const left = Math.max(gap, (width - codeSide - gap - textWidth) / 2);
  return {
    level,
    arrangement: 'beside',
    cell,
    codeX: Math.round(left),
    codeY: Math.round((height - codeSide) / 2),
    codeSide,
    unit,
    textCentre: left + codeSide + gap + textWidth / 2,
    textWidth,
    titleY: 0,
    textTop: 0,
  };
}

function codeOnly(content: LabelContent, { width, height }: Raster): LabelLayout {
  const { modules } = content;
  const cell = Math.max(1, Math.floor(Math.min(width, height) / (modules + QUIET * 2)));
  const codeSide = cell * modules;
  return {
    level: 'codeOnly',
    arrangement: 'stacked',
    cell,
    codeX: Math.round((width - codeSide) / 2),
    codeY: Math.round((height - codeSide) / 2),
    codeSide,
    unit: 0,
    textCentre: width / 2,
    textWidth: 0,
    titleY: 0,
    textTop: 0,
  };
}

/** The printed side of one square of the code. */
export function moduleMm(layout: LabelLayout, raster: Raster): number {
  return (layout.cell / raster.dpi) * 25.4;
}

/**
 * The fullest layout whose text can still be read and whose code can still be scanned; of the two
 * arrangements, the one with the larger code. When nothing readable fits, the code alone.
 */
export function labelLayout(content: LabelContent, raster: Raster): LabelLayout {
  const readable = (layout: LabelLayout) =>
    (layout.unit * LABEL_TEXT * POINTS_PER_INCH) / raster.dpi >= MIN_TEXT_POINTS &&
    moduleMm(layout, raster) >= MIN_MODULE_MM;
  for (const level of ['full', 'compact'] as const) {
    const [best] = [stacked(level, content, raster), beside(level, content, raster)]
      .filter(readable)
      .sort((a, b) => b.codeSide - a.codeSide);
    if (best) return best;
  }
  return codeOnly(content, raster);
}
