/**
 * Text as a page or a picture shows it: runs with a place, rebuilt into the lines a person reads,
 * and back from part of a line to the box it stands in. For the tools that find words and then
 * cover them.
 */
import type { PlacedRun } from '@/engines/pdf-text';

export type { PlacedRun };

/**
 * A run of a page's text. `whole` marks one whose words do not fill its box, such as what is typed
 * into a form field: any part of it stands for all of the box.
 */
export type TextRun = PlacedRun & { whole?: boolean };
export { createPictureReader, runsFromRecognition, type PictureReader } from './recognize';

/** Runs on one baseline, joined into the text a person reads, with where each run sits in it. */
export type Line = { text: string; spans: { start: number; end: number; run: TextRun }[] };

/**
 * Rebuilds lines from a page's runs: horizontal runs whose baselines are
 * within 40% of the font size share a line, left to right, with a space where
 * a gap is wider than 15% of the size. A phrase split across runs (one per
 * word, as many files store text) is then one string to search. With `columns`,
 * a gap wide enough to part two columns becomes three spaces, so that what
 * stands in the next column is not read as the end of this one.
 */
export function linesOf(runs: readonly TextRun[], { columns = false } = {}): Line[] {
  const flat = runs
    .filter((run) => run.horizontal && run.text !== '')
    .map((run) => {
      const text = run.text.normalize('NFC');
      return text === run.text ? run : { ...run, text };
    });
  const sorted = [...flat].sort((a, b) => a.baseline - b.baseline || a.x0 - b.x0);
  const groups: TextRun[][] = [];
  for (const run of sorted) {
    const last = groups[groups.length - 1];
    const anchor = last?.[0];
    // Measured against the larger of the two, so a small superscript stays with its line.
    const reach = anchor ? 0.4 * Math.max(anchor.size, run.size) : 0;
    if (last && anchor && Math.abs(run.baseline - anchor.baseline) <= reach) {
      last.push(run);
    } else groups.push([run]);
  }
  return groups.map((group) => {
    group.sort((a, b) => a.x0 - b.x0);
    let text = '';
    const spans: Line['spans'] = [];
    let previous: TextRun | undefined;
    for (const run of group) {
      const gap = previous ? run.x0 - previous.x1 : 0;
      const spaced = text.endsWith(' ') || run.text.startsWith(' ');
      const size = previous ? Math.max(previous.size, run.size) : 0;
      if (previous && columns && gap > 1.2 * size) text += '   ';
      else if (previous && gap > 0.15 * size && !spaced) text += ' ';
      spans.push({ start: text.length, end: text.length + run.text.length, run });
      text += run.text;
      previous = run;
    }
    return { text, spans };
  });
}

/** How wide a piece of text is drawn, in any unit: only proportions are used. */
export type Measure = (text: string) => number;

/** One unit a character: right for fixed-width type, a fair guess for the rest. */
export const uniformMeasure: Measure = (text) => [...text].length;

/** Where part of a line stands, in the units of its runs, and the size of the type there. */
export type Edges = { left: number; top: number; right: number; bottom: number; size: number };

/**
 * The box around characters `from` up to `to` of a line, or null when they have no width. Where a
 * run is covered in part, its edges are placed by measuring the text before and up to it against
 * the whole run.
 */
export function edgesOf(
  line: Line,
  from: number,
  to: number,
  measure: Measure = uniformMeasure,
): Edges | null {
  let left = Number.POSITIVE_INFINITY;
  let right = Number.NEGATIVE_INFINITY;
  let top = Number.POSITIVE_INFINITY;
  let bottom = Number.NEGATIVE_INFINITY;
  let size = 0;
  for (const span of line.spans) {
    if (span.end <= from || span.start >= to) continue;
    const { run } = span;
    if (run.whole) {
      left = Math.min(left, run.x0);
      right = Math.max(right, run.x1);
      top = Math.min(top, run.top);
      bottom = Math.max(bottom, run.bottom);
      size = Math.max(size, run.size);
      continue;
    }
    const whole = measure(run.text);
    const across = run.x1 - run.x0;
    const at = (index: number) =>
      whole > 0 ? (measure(run.text.slice(0, index)) / whole) * across : 0;
    const a = at(Math.max(0, from - span.start));
    const b = at(Math.min(run.text.length, to - span.start));
    // Right-to-left text runs from the run's right edge.
    left = Math.min(left, run.rtl ? run.x1 - b : run.x0 + a);
    right = Math.max(right, run.rtl ? run.x1 - a : run.x0 + b);
    top = Math.min(top, run.top);
    bottom = Math.max(bottom, run.bottom);
    size = Math.max(size, run.size);
  }
  return right > left ? { left, top, right, bottom, size } : null;
}
