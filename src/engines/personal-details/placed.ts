import {
  edgesOf,
  linesOf,
  uniformMeasure,
  type Edges,
  type Line,
  type Measure,
  type TextRun,
} from '@/engines/placed-text';
import { detect, leftovers, type DetectOptions } from './detect';
import type { Kind } from './kinds';
import { isLabel } from './views';

/** A detail on a page: `page` counts the pages given, from 0. */
export type PlacedDetail = { page: number; edges: Edges; kind: Kind };

type Cell = { line: Line; edges: Edges };

function partOf(line: Line, start: number, end: number): Line {
  const spans = line.spans
    .filter((span) => span.end > start && span.start < end)
    .map((span) => ({ ...span, start: span.start - start, end: span.end - start }));
  return { text: line.text.slice(start, end), spans };
}

/**
 * A line cut before each cell that is a label of its own, so that "Patient name   Access key" is
 * not read as a patient by the name of Access.
 */
function cutAtLabels(line: Line): Line[] {
  const cuts = [0];
  for (const m of line.text.matchAll(/ {3,}(\S+(?: {1,2}\S+)*)/g)) {
    const cell = m[1] ?? '';
    if (isLabel(cell) || /^[\p{L} '’/#.]{2,30}:/u.test(cell)) {
      cuts.push(m.index + m[0].length - cell.length);
    }
  }
  return cuts.map((from, index) => partOf(line, from, cuts[index + 1] ?? line.text.length));
}

/** The parts of a line that a wide gap keeps apart, each as a line of its own. */
function cellsOf(line: Line, measure: Measure): Cell[] {
  const cells: Cell[] = [];
  for (const m of line.text.matchAll(/\S+(?: {1,2}\S+)*/g)) {
    const start = m.index;
    const end = start + m[0].length;
    const edges = edgesOf(line, start, end, measure);
    if (!edges) continue;
    cells.push({ line: partOf(line, start, end), edges });
  }
  return cells;
}

/** How far under a label its value may stand, in heights of the label's type. */
const REACH = 3;

/** Each label of a form or a screen with what stands under it, whatever stands beside them. */
function labelledBelow(lines: readonly Line[], measure: Measure): { label: Line; value: Line }[] {
  const rows = lines.map((line) => cellsOf(line, measure));
  const found: { label: Line; value: Line }[] = [];
  rows.forEach((row, index) => {
    for (const label of row) {
      if (!isLabel(label.line.text)) continue;
      const { left, right, bottom, size } = label.edges;
      for (const below of rows.slice(index + 1, index + 12)) {
        const under = below.find(({ edges }) => edges.left < right && edges.right > left - size);
        if (!under) continue;
        if (under.edges.top - bottom <= REACH * size && !isLabel(under.line.text)) {
          found.push({ label: { text: label.line.text, spans: [] }, value: under.line });
        }
        break;
      }
    }
  });
  return found;
}

/**
 * Personal details in text that has a place. All pages are read as one text, line under line, so
 * that a name which one page gives away is found on every other. A detail that goes on in the next
 * line gives a box in each. `left` is what was not matched but deserves a look (see leftovers). Text that is turned on the page is taken a whole run at a time.
 */
export function detectPlaced(
  pages: readonly (readonly TextRun[])[],
  options: DetectOptions,
  measure: Measure = uniformMeasure,
): { details: PlacedDetail[]; left: string[] } {
  const rows: { page: number; line: Line; start: number; turned: TextRun | null }[] = [];
  let text = '';
  const push = (page: number, line: Line, turned: TextRun | null) => {
    rows.push({ page, line, start: text.length, turned });
    text += `${line.text}\n`;
  };
  pages.forEach((runs, page) => {
    const lines = linesOf(runs, { columns: true });
    for (const line of lines) {
      const parts = cutAtLabels(line);
      for (const part of parts) push(page, part, null);
      // What stands under a row of labels is not all the value of the last one.
      if (parts.length > 1) text += '\n';
    }
    for (const run of runs) {
      if (run.horizontal || run.text === '') continue;
      push(page, { text: run.text.normalize('NFC'), spans: [] }, run);
    }
    text += '\n';
    for (const { label, value } of labelledBelow(lines, measure)) {
      push(page, label, null);
      push(page, value, null);
      text += '\n';
    }
  });

  const found: PlacedDetail[] = [];
  const seen = new Set<string>();
  let at = 0;
  const matches = detect(text, options);
  for (const match of matches) {
    while (at < rows.length) {
      const row = rows[at];
      if (!row || row.start + row.line.text.length > match.start) break;
      at++;
    }
    for (let index = at; index < rows.length; index++) {
      const row = rows[index];
      if (!row || row.start >= match.end) break;
      const from = Math.max(0, match.start - row.start);
      const to = Math.min(row.line.text.length, match.end - row.start);
      if (to <= from) continue;
      const { turned } = row;
      const edges = turned
        ? {
            left: turned.x0,
            top: turned.top,
            right: turned.x1,
            bottom: turned.bottom,
            size: turned.size,
          }
        : edgesOf(row.line, from, to, measure);
      if (!edges || !(edges.right > edges.left)) continue;
      const place = Object.values(edges).join(' ');
      if (seen.has(`${row.page} ${place}`)) continue;
      seen.add(`${row.page} ${place}`);
      found.push({ page: row.page, edges, kind: match.kind });
    }
  }
  return { details: found, left: leftovers(text, matches, { year: options.year }) };
}
