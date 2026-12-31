import { clampMark, markFromEdges, markToPixels, type Mark, type Size } from '@/engines/page-marks';
import type { Matrix, PlacedRun } from '@/engines/pdf-text';
import { assemblePages, openPdf, pdfFileName, savePdf } from '@/engines/pdf-pages';
import {
  edgesOf,
  linesOf,
  uniformMeasure,
  type Edges,
  type Measure,
  type TextRun,
} from '@/engines/placed-text';
import { detectPlaced, HEALTH_KINDS, PERSONAL_KINDS } from '@/engines/personal-details';
import { ToolError } from '@/lib/errors';
import { code } from '@/lib/strings';
import type { Options } from './options';
import { createPruner, Unverifiable } from './prune';
import { s } from './strings';

/* ------------------------------------------------------------------------ */
/* Boxes                                                                     */
/* ------------------------------------------------------------------------ */

/** One redaction: a rectangle on one page. */
export { linesOf, uniformMeasure };
export type { Measure };

export type RedactBox = {
  id: string;
  /** One-based. */
  page: number;
  mark: Mark;
};

/** Most boxes on one document. */
export const MOST_BOXES = 2000;

/** Where a box added from the keyboard starts: a band across the middle of the page. */
export const STARTING_MARK: Mark = { x: 0.3, y: 0.46, width: 0.4, height: 0.05 };

export type Summary = { boxes: number; pages: number };

export function summarize(boxes: readonly Pick<RedactBox, 'page'>[]): Summary {
  return { boxes: boxes.length, pages: new Set(boxes.map((box) => box.page)).size };
}

/** True when two marks are the same rectangle to within a thousandth of the page. */
function sameMark(a: Mark, b: Mark): boolean {
  const near = (p: number, q: number) => Math.abs(p - q) < 0.001;
  return near(a.x, b.x) && near(a.y, b.y) && near(a.width, b.width) && near(a.height, b.height);
}

/**
 * The marks of `found` that no box on that page already covers exactly, so
 * marking the same search twice does not stack boxes on each other.
 */
export function newMarks(
  found: readonly Mark[],
  page: number,
  boxes: readonly Pick<RedactBox, 'page' | 'mark'>[],
): Mark[] {
  const here = boxes.filter((box) => box.page === page).map((box) => box.mark);
  const fresh: Mark[] = [];
  for (const mark of found) {
    if (here.some((other) => sameMark(mark, other)) || fresh.some((other) => sameMark(mark, other)))
      continue;
    fresh.push(mark);
  }
  return fresh;
}

/* ------------------------------------------------------------------------ */
/* Finding text                                                              */
/* ------------------------------------------------------------------------ */

export type SearchKind = 'text' | 'email' | 'ssn' | 'number';
/** The two that look for every kind of personal detail at once, over all pages together. */
export type DetailKind = 'personal' | 'health';
export const isDetailKind = (kind: SearchKind | DetailKind): kind is DetailKind =>
  kind === 'personal' || kind === 'health';

/** Longest text searched for, in UTF-16 units. */
export const MOST_QUERY = 200;
/** Most matches one search marks. */
export const MOST_MATCHES = 500;

const escapeRegExp = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** What a search looks for: a pattern, and for some a second look at what surrounds a match. */
export type Search = {
  pattern: RegExp;
  /** Whether the match of `text` from `from` up to `to` counts. Default: every match does. */
  accept?: (text: string, from: number, to: number) => boolean;
};

const DIGIT_OR_HYPHEN = /[\p{N}-]/u;

/**
 * What a search runs. Text a person types is matched literally, with any run
 * of spaces in it matching any run of spaces in the document (a line rebuilt
 * from a PDF does not keep the spaces as typed). The presets are written to
 * err towards marking: a box too many is seen and removed, one too few is a
 * leak.
 */
export function searchFor(
  kind: SearchKind,
  query: string,
  options: { matchCase?: boolean } = {},
): Search {
  switch (kind) {
    case 'email':
      return { pattern: /[\p{L}\p{N}._%+-]{1,64}@[\p{L}\p{N}-]+(?:\.[\p{L}\p{N}-]+)+/gu };
    case 'ssn':
      return {
        // 123-45-6789, with a hyphen, a dash or a space between the groups.
        pattern: /\p{Nd}{3}[-\u2010-\u2015 ]\p{Nd}{2}[-\u2010-\u2015 ]\p{Nd}{4}/gu,
        // Not the middle of a longer number. Checked here, not with a lookbehind, which
        // older Safari cannot compile.
        accept: (text, from, to) =>
          !DIGIT_OR_HYPHEN.test(text[from - 1] ?? '') && !DIGIT_OR_HYPHEN.test(text[to] ?? ''),
      };
    case 'number':
      // Eight or more digits, with spaces, dots, hyphens, slashes or brackets between them:
      // phone, card, account and reference numbers.
      return { pattern: /\+?\p{Nd}(?:[ .\-/()]{0,2}\p{Nd}){7,}/gu };
    default: {
      const text = query.normalize('NFC').trim();
      if (text === '') throw new ToolError(s.enterQuery);
      if (text.length > MOST_QUERY) throw new ToolError(s.queryTooLong(MOST_QUERY));
      const source = text.split(/\s+/).map(escapeRegExp).join('\\s+');
      return { pattern: new RegExp(source, options.matchCase ? 'gu' : 'giu') };
    }
  }
}

/** Extra room around a match, as shares of the font size: positions inside a run are estimated. */
const PAD_ACROSS = 0.18;
const PAD_UPRIGHT = 0.08;

/** The mark that covers what stands between these edges, with a little room around it. */
function paddedMark(edges: Edges, shown: Size): Mark | null {
  return markFromEdges(
    {
      left: edges.left - PAD_ACROSS * edges.size,
      right: edges.right + PAD_ACROSS * edges.size,
      top: edges.top - PAD_UPRIGHT * edges.size,
      bottom: edges.bottom + PAD_UPRIGHT * edges.size,
    },
    shown,
  );
}

/**
 * Marks over every match of `search` on one page, in fractions of the page
 * as shown. Where a match is part of a run, its left and right edges are
 * placed by measuring the text before and up to it against the whole run
 * (`measure`), then padded; a match across several runs gets one mark from its
 * first edge to its last. Text that does not read left to right on the shown
 * page is marked a whole run at a time, since nothing says where in it a
 * match starts. At most `limit` marks are returned.
 */
export function findMarks(
  runs: readonly PlacedRun[],
  search: Search,
  shown: Size,
  measure: Measure = uniformMeasure,
  limit: number = MOST_MATCHES,
): Mark[] {
  const marks: Mark[] = [];
  const { pattern, accept } = search;
  const global = new RegExp(
    pattern.source,
    pattern.flags.includes('g') ? pattern.flags : `${pattern.flags}g`,
  );
  const add = (edges: Omit<Edges, 'size'>, size: number) => {
    if (marks.length >= limit) return;
    const mark = paddedMark({ ...edges, size }, shown);
    if (mark) marks.push(mark);
  };

  for (const line of linesOf(runs)) {
    for (const match of line.text.matchAll(global)) {
      if (match[0] === '') continue;
      const from = match.index;
      const to = from + match[0].length;
      if (accept && !accept(line.text, from, to)) continue;
      const edges = edgesOf(line, from, to, measure);
      if (edges) add(edges, edges.size);
    }
  }
  for (const run of runs) {
    if (run.horizontal || run.text === '') continue;
    const text = run.text.normalize('NFC');
    const hit = [...text.matchAll(global)].some(
      (match) =>
        match[0] !== '' && (!accept || accept(text, match.index, match.index + match[0].length)),
    );
    if (hit) add({ left: run.x0, top: run.top, right: run.x1, bottom: run.bottom }, run.size);
  }
  return marks;
}

/** One page as the search for personal details reads it. */
export type ReadPage = { page: number; runs: readonly TextRun[]; shown: Size };

/**
 * Boxes over every personal detail on the given pages. The pages are read as one text, so a name
 * that page 1 gives away ("Patient: …") is found on page 7 as well.
 */
export function detailBoxes(
  pages: readonly ReadPage[],
  kind: DetailKind,
  measure: Measure = uniformMeasure,
  year?: number,
): { boxes: Omit<RedactBox, 'id'>[]; left: string[] } {
  const { details, left } = detectPlaced(
    pages.map((page) => page.runs),
    { kinds: kind === 'health' ? HEALTH_KINDS : PERSONAL_KINDS, year },
    measure,
  );
  const boxes = details.flatMap(({ page, edges }) => {
    const on = pages[page];
    const mark = on && paddedMark(edges, on.shown);
    return on && mark ? [{ page: on.page, mark }] : [];
  });
  return { boxes, left };
}

/** Fewer characters than this on a page is a page number or a stamp: the page itself is a scan. */
const LEAST_TEXT = 20;
export const isScan = (runs: readonly TextRun[]): boolean =>
  runs.reduce((sum, run) => sum + run.text.trim().length, 0) < LEAST_TEXT;

/** What a form field or a typed note shows, which a page's own text leaves out. */
export function annotationRuns(annotations: readonly unknown[], transform: Matrix): TextRun[] {
  const runs: TextRun[] = [];
  for (const item of annotations) {
    if (typeof item !== 'object' || item === null) continue;
    const { rect, fieldValue, contentsObj, subtype, hidden } = item as {
      rect?: unknown;
      fieldValue?: unknown;
      contentsObj?: { str?: unknown };
      subtype?: unknown;
      hidden?: unknown;
    };
    const values = Array.isArray(fieldValue) ? fieldValue : [fieldValue];
    const text =
      subtype === 'FreeText'
        ? String(contentsObj?.str ?? '')
        : subtype === 'Widget'
          ? values.filter((value) => typeof value === 'string').join(' ')
          : '';
    if (hidden || text.trim() === '' || !Array.isArray(rect) || rect.length !== 4) continue;
    const [a = 0, b = 0, c = 0, d = 0] = rect as number[];
    const [ma, mb, mc, md, me, mf] = transform;
    const xs = [ma * a + mc * b + me, ma * c + mc * d + me];
    const ys = [mb * a + md * b + mf, mb * c + md * d + mf];
    const [x0, x1] = [Math.min(...xs), Math.max(...xs)];
    const [top, bottom] = [Math.min(...ys), Math.max(...ys)];
    if (!(x1 > x0) || !(bottom > top)) continue;
    // Where in the field its words stand is not known: they are taken to stand in its middle, on
    // one line with the label beside it, or at the top of a tall one.
    const tall = bottom - top > 30;
    const size = Math.min(bottom - top, 12);
    runs.push({
      text: text.replace(/\s+/g, ' ').trim(),
      x0,
      x1,
      top,
      bottom,
      baseline: tall ? top + size : (top + bottom) / 2 + 0.35 * size,
      size,
      horizontal: true,
      rtl: false,
      whole: true,
    });
  }
  return runs;
}

/* ------------------------------------------------------------------------ */
/* Flattening                                                                */
/* ------------------------------------------------------------------------ */

export const DPI_CHOICES = [150, 200, 300] as const;

/** The resolution chosen, as a number; anything else is refused. */
export function chosenDpi(options: Pick<Options, 'dpi'>): number {
  const dpi = Number(options.dpi);
  if (!(DPI_CHOICES as readonly number[]).includes(dpi)) throw new ToolError(s.badResolution);
  return dpi;
}

/**
 * The pages (one-based, ascending) that are drawn and saved as pictures: every
 * page with a box, any page that must be flattened for another reason
 * (`forced`), or all of them.
 */
export function pagesToFlatten(
  boxes: readonly Pick<RedactBox, 'page'>[],
  pageCount: number,
  flattenAll: boolean,
  forced: readonly number[] = [],
): number[] {
  if (flattenAll) return Array.from({ length: pageCount }, (_unused, index) => index + 1);
  const pages = new Set<number>();
  for (const page of [...boxes.map((box) => box.page), ...forced]) {
    if (Number.isInteger(page) && page >= 1 && page <= pageCount) pages.add(page);
  }
  return [...pages].sort((a, b) => a - b);
}

/** Refuses boxes that cannot be applied: too many, or one on a page the document lacks. */
export function checkBoxes(boxes: readonly Pick<RedactBox, 'page'>[], pageCount: number): void {
  if (boxes.length > MOST_BOXES) throw new ToolError(s.tooManyBoxes(MOST_BOXES));
  for (const box of boxes) {
    if (!Number.isInteger(box.page) || box.page < 1 || box.page > pageCount) {
      throw new ToolError(s.noSuchPage(box.page, pageCount));
    }
  }
}

export type PixelRect = { x: number; y: number; width: number; height: number };

/**
 * The whole pixels each mark covers on a page drawn `pixels` large. Every edge
 * is moved outwards, so no sliver of what is under a box is left showing.
 */
export function redactionRects(marks: readonly Mark[], pixels: Size): PixelRect[] {
  return marks
    .map((mark) => markToPixels(clampMark(mark), pixels))
    .filter((rect) => rect.width > 0 && rect.height > 0);
}

const BLACK = code`#000000`;
const WHITE = code`#ffffff`;

/** Fill and text colors for a redaction box, as `#rrggbb`. */
export function fillColors(fill: Options['fill']): { fill: string; text: string } {
  return fill === 'white' ? { fill: WHITE, text: BLACK } : { fill: BLACK, text: WHITE };
}

/** The label as it is painted: one line, trimmed, at most 24 characters. */
export function cleanLabel(label: string): string {
  return [...label.replace(/[\p{Cc}\p{Zl}\p{Zp}]+/gu, ' ').trim()].slice(0, 24).join('');
}

/**
 * The size, in pixels, a label is painted at inside a box, or null when the
 * box is too small to hold it legibly. `widthAt(1)` is the label's width at a
 * font size of one pixel.
 */
export function labelSize(rect: PixelRect, widthPerPixel: number, dpi: number): number | null {
  if (!(widthPerPixel > 0)) return null;
  // Never taller than 60% of the box, never wider than 90% of it, 14 points at most.
  const most = (14 * dpi) / 72;
  const size = Math.min(rect.height * 0.6, (rect.width * 0.9) / widthPerPixel, most);
  // Under 5 points it is noise, not a label.
  return size >= (5 * dpi) / 72 ? size : null;
}

/** "Statement.PDF" to "Statement-redacted.pdf". */
export function redactedName(original: string): string {
  return pdfFileName(original, s.suffix);
}

/* ------------------------------------------------------------------------ */
/* Writing the redacted PDF                                                  */
/* ------------------------------------------------------------------------ */

/** One flattened page: a JPEG that fills a page of the size the original was shown at. */
export type PageImage = {
  /** One-based. */
  page: number;
  /** Points, as shown: the crop box turned by the page's rotation. */
  width: number;
  height: number;
  jpeg: Uint8Array;
};

/**
 * Which of the pages that are to be kept cannot be: a page whose drawing
 * instructions cannot be read in full cannot be checked for parts of other
 * pages, so the tool flattens it instead. Pages are one-based.
 */
export async function unverifiablePages(
  data: Uint8Array | ArrayBuffer,
  keep: readonly number[],
): Promise<number[]> {
  const document = await openPdf(data);
  const lib = await import('pdf-lib');
  const pruner = createPruner(lib, document.context);
  const pages = document.getPages();
  const failed: number[] = [];
  for (const number of keep) {
    const page = pages[number - 1];
    if (!page) continue;
    try {
      pruner.prune(page.node);
    } catch (error) {
      if (!(error instanceof Unverifiable)) throw error;
      failed.push(number);
    }
  }
  return failed;
}

/** What a kept page may carry that describes it or the program that made it. */
const PAGE_PRIVATE = [code`Metadata`, code`PieceInfo`, code`LastModified`, code`Thumb`];

export type RedactResult = {
  bytes: Uint8Array<ArrayBuffer>;
  pageCount: number;
  /** Pages saved as pictures. */
  flattened: number;
  /** Pages copied as they were. */
  kept: number;
};

/**
 * Builds the redacted PDF: a new document holding, in the original order, a
 * picture for every page in `images` and a copy of every other page.
 *
 * Nothing of a flattened page but its picture is in the result. The original
 * is never edited in place (a PDF writer keeps what it no longer points at);
 * the kept pages are copied into an empty document, each with its resources
 * cut down to what it draws, so a picture or form that only a redacted page
 * used does not ride along in a shared list. Links to pages that are now
 * pictures are dropped; bookmarks, attachments, document scripts and the
 * structure tree are not copied at all. With every page flattened the source
 * is not even opened: the result is pictures and nothing else.
 */
export async function buildRedacted(
  data: Uint8Array | ArrayBuffer | null,
  pageCount: number,
  images: readonly PageImage[],
  options: Pick<Options, 'stripMetadata'>,
  hooks: { signal?: AbortSignal } = {},
): Promise<RedactResult> {
  const byPage = new Map<number, PageImage>();
  for (const image of images) {
    if (!Number.isInteger(image.page) || image.page < 1 || image.page > pageCount) {
      throw new ToolError(s.noSuchPage(image.page, pageCount));
    }
    const usable =
      Number.isFinite(image.width) &&
      Number.isFinite(image.height) &&
      image.width > 0 &&
      image.height > 0 &&
      image.jpeg.length > 0;
    if (!usable) throw new ToolError(s.badPicture(image.page));
    byPage.set(image.page, image);
  }
  if (byPage.size === 0) {
    throw new ToolError(s.nothingToRedact, { detail: s.nothingToRedactDetail });
  }
  const lib = await import('pdf-lib');
  hooks.signal?.throwIfAborted();

  const kept: number[] = [];
  for (let number = 1; number <= pageCount; number += 1) {
    if (!byPage.has(number)) kept.push(number);
  }

  let target: Awaited<ReturnType<typeof lib.PDFDocument.create>>;
  if (kept.length === 0) {
    target = await lib.PDFDocument.create({ updateMetadata: false });
  } else {
    if (!data) throw new ToolError(s.missingPage(kept[0] ?? 1));
    const source = await openPdf(data);
    hooks.signal?.throwIfAborted();
    if (source.getPageCount() !== pageCount) {
      throw new ToolError(s.noSuchPage(pageCount, source.getPageCount()));
    }
    const pruner = createPruner(lib, source.context, { stripMetadata: options.stripMetadata });
    const pages = source.getPages();
    for (const number of kept) {
      const page = pages[number - 1];
      if (!page) throw new ToolError(s.noSuchPage(number, pageCount));
      try {
        pruner.prune(page.node);
      } catch (error) {
        if (!(error instanceof Unverifiable)) throw error;
        throw new ToolError(s.cannotVerify(number), { detail: s.cannotVerifyDetail });
      }
      if (options.stripMetadata) {
        for (const key of PAGE_PRIVATE) page.node.delete(lib.PDFName.of(key));
      }
    }
    hooks.signal?.throwIfAborted();
    target = await assemblePages(
      kept.map((number) => ({ document: source, index: number - 1 })),
      { signal: hooks.signal },
    );
  }

  // Kept pages are in place in ascending order, so each picture goes in at its own number.
  for (const number of [...byPage.keys()].sort((a, b) => a - b)) {
    hooks.signal?.throwIfAborted();
    const image = byPage.get(number);
    if (!image) continue;
    const page = target.insertPage(number - 1, [image.width, image.height]);
    const picture = await target.embedJpg(image.jpeg);
    page.drawImage(picture, { x: 0, y: 0, width: image.width, height: image.height });
  }

  if (options.stripMetadata) {
    const info = target.context.lookup(target.context.trailerInfo.Info);
    if (info instanceof lib.PDFDict) {
      for (const [key] of info.entries()) info.delete(key);
    }
  }
  hooks.signal?.throwIfAborted();
  return {
    bytes: await savePdf(target),
    pageCount: target.getPageCount(),
    flattened: byPage.size,
    kept: kept.length,
  };
}
