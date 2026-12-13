import { parseDate, toDayNumber, type CalendarDate } from '@/engines/calendar-date';
import { unwritableCharacters } from '@/engines/ledger-document';
import { ToolError } from '@/lib/errors';
import { charCount } from '@/lib/text';
import { s } from './strings';

/** One block of a document, in reading order. */
export type Block =
  /** `newPage` starts it on a fresh page in the PDF and Word files: a schedule after signing. */
  | { kind: 'title'; text: string; newPage?: boolean }
  | { kind: 'paragraph'; text: string }
  /** Short lines kept apart and left-aligned: an address, a letter's sign-off. */
  | { kind: 'lines'; lines: string[] }
  | {
      kind: 'clause';
      number: number;
      heading: string;
      text?: string;
      items?: string[];
      after?: string;
    }
  /**
   * A place to sign. `role` names the signer's part ("Landlord"); without it the block reads
   * "For <party>". `signer` adds a "Name and title" line, for someone signing for a company.
   */
  | { kind: 'signature'; party: string; signer?: string; role?: string }
  /**
   * A table of figures: a payment schedule, a summary of terms. `foot` is a closing row set in
   * bold, such as totals. Every row has one cell per column.
   */
  | { kind: 'table'; columns: TableColumn[]; rows: string[][]; foot?: string[] };

/**
 * A column of a table. `width` is its share of the page, relative to the other columns (default
 * 1); `align: 'right'` lines figures up on their last digit.
 */
export type TableColumn = { label: string; width?: number; align?: 'left' | 'right' };

/** A column of figures, aligned on the right. */
export const figureColumn = (label: string, width = 1): TableColumn => ({
  label,
  width,
  align: 'right',
});

export type Agreement = { title: string; blocks: Block[] };
export type Clause = Extract<Block, { kind: 'clause' }>;
/** A clause before it has its number. */
export type ClauseDraft = Omit<Clause, 'kind' | 'number'>;
/**
 * The paper a document is laid out on. Letter and A4 are the everyday sizes; Legal is longer
 * (8.5 by 14 inches) and is used only when someone chooses it.
 */
export type PageSize = 'letter' | 'a4' | 'legal';

/** The paper a document uses when nobody chooses: US Letter. */
export const DEFAULT_PAGE_SIZE: PageSize = 'letter';

/** Width and height of each paper size, in PDF points (1/72 inch), portrait. */
export const PAGE_POINTS: Readonly<Record<PageSize, readonly [number, number]>> = {
  letter: [612, 792],
  a4: [595.28, 841.89],
  legal: [612, 1008],
};

/** What stands in for an answer left empty: a line to complete by hand. */
export const BLANK = s.blank;

/** "March 2, 2026": the documents are written in English, so their dates are too. */
export function contractDate(date: CalendarDate): string {
  return new Intl.DateTimeFormat('en-US', { dateStyle: 'long', timeZone: 'UTC' }).format(
    toDayNumber(date) * 86_400_000,
  );
}

/** The trimmed answer, or a blank line when there is none. */
export const filled = (text: string): string => (text.trim() === '' ? s.blank : text.trim());

/** An answer that completes a sentence: one line, no full stop of its own, or a blank. */
export const phrase = (text: string): string =>
  filled(text.replace(/\s+/g, ' ').replace(/[.\s]+$/u, ''));

/** Refuses an answer longer than `max` characters. */
export function checkLength(text: string, label: string, max: number): void {
  if (charCount(text) > max) throw new ToolError(s.tooLong(label, max));
}

/** Refuses a number that is not whole or lies outside `min` to `max`. */
export function checkWhole(value: number, label: string, min: number, max: number): void {
  if (!Number.isInteger(value) || value < min || value > max) {
    throw new ToolError(s.notWholeNumber(label, min, max));
  }
}

/** A YYYY-MM-DD answer as a written date; a blank when empty; an error when it is not a date. */
export function writtenDate(text: string): string {
  if (text.trim() === '') return s.blank;
  try {
    return contractDate(parseDate(text));
  } catch {
    throw new ToolError(s.badDate(text.trim()));
  }
}

/** "Northwind Ltd, of 1 Harbour Road": a party as the opening names it. */
export function partyText(name: string, address: string): string {
  const who = filled(name);
  return address.trim() === '' ? who : s.partyWithAddress(who, address.trim());
}

/** The lines of a free-text answer, trimmed, empty ones dropped, at most `max`. */
export function answerLines(text: string, max = 40): string[] {
  return text
    .split(/\r\n|\r|\n/u)
    .map((line) => line.trim().replace(/^[-*•]\s*/u, ''))
    .filter((line) => line !== '')
    .slice(0, max);
}

/** Clauses numbered from 1 in the order given; `false` and `null` entries are left out. */
export function numberClauses(drafts: readonly (ClauseDraft | false | null)[]): Clause[] {
  return drafts
    .filter((draft): draft is ClauseDraft => Boolean(draft))
    .map((draft, index) => ({ kind: 'clause', number: index + 1, ...draft }));
}

/**
 * A requirement that the signatures be notarized in a named place: the clause that makes it a
 * condition, and the certificate the notary completes, which goes after the signature blocks.
 * `document` is how the document names itself ("This Note"). An empty place becomes a blank.
 */
export function notarization(
  document: string,
  state: string,
  county: string,
): { clause: ClauseDraft; blocks: Block[] } {
  const place = county.trim() === '' ? filled(state) : s.notaryPlace(county.trim(), filled(state));
  return {
    clause: { heading: s.notaryHeading, text: s.notaryClause(document, place) },
    blocks: [
      { kind: 'lines', lines: [s.notaryTitle, s.notaryPlaceLine(place)] },
      { kind: 'paragraph', text: s.notaryCertificate },
      { kind: 'signature', party: s.blank, role: s.notaryRole },
      { kind: 'lines', lines: [s.notaryCommission, s.notarySeal] },
    ],
  };
}

export const clauseLabel = (number: number): string => s.clauseNumber(number);
export const itemLabel = (index: number): string => s.itemLetter(index);

/** The lines of a signature block. */
export function signatureLines(block: Extract<Block, { kind: 'signature' }>): string[] {
  return [
    block.role ? s.signatureRole(block.role, block.party) : s.signatureFor(block.party),
    s.signatureLine,
    ...(block.signer === undefined ? [] : [s.signatureName(block.signer)]),
    s.signatureDate,
  ];
}

/** The document as plain text, wrapped by the reader's editor. */
export function agreementToText(agreement: Agreement): string {
  const parts: string[] = [];
  for (const block of agreement.blocks) {
    if (block.kind === 'title') parts.push(block.text.toUpperCase());
    else if (block.kind === 'paragraph') parts.push(block.text);
    else if (block.kind === 'lines') parts.push(block.lines.join('\n'));
    else if (block.kind === 'signature') parts.push(signatureLines(block).join('\n'));
    else if (block.kind === 'table') parts.push(tableToText(block));
    else {
      const lines = [`${s.clauseNumber(block.number)} ${block.heading}`];
      if (block.text) lines.push(block.text);
      block.items?.forEach((item, index) => lines.push(`   ${s.itemLetter(index)} ${item}`));
      if (block.after) lines.push(block.after);
      parts.push(lines.join('\n'));
    }
  }
  return `${parts.join('\n\n')}\n`;
}

/**
 * A table as plain text: columns padded to their widest cell, figures aligned on the right, a rule
 * under the header and above the foot. Meant to be read in a fixed-width font.
 */
export function tableToText(block: Extract<Block, { kind: 'table' }>): string {
  const all = [
    block.columns.map((column) => column.label),
    ...block.rows,
    ...(block.foot ? [block.foot] : []),
  ];
  const widths = block.columns.map((_, at) =>
    Math.max(...all.map((row) => charCount(row[at] ?? ''))),
  );
  const pad = (text: string, at: number) => {
    const room = ' '.repeat(Math.max(0, (widths[at] ?? 0) - charCount(text)));
    return block.columns[at]?.align === 'right' ? room + text : text + room;
  };
  const row = (cells: readonly string[]) =>
    block.columns
      .map((_, at) => pad(cells[at] ?? '', at))
      .join('  ')
      .trimEnd();
  const rule = widths.map((width) => '-'.repeat(width)).join('  ');
  return [
    row(block.columns.map((column) => column.label)),
    rule,
    ...block.rows.map(row),
    ...(block.foot ? [rule, row(block.foot)] : []),
  ].join('\n');
}

/** Every piece of text the PDF would draw. */
function agreementTexts(agreement: Agreement): string[] {
  const texts = agreement.blocks.flatMap((block) => {
    if (block.kind === 'signature') return signatureLines(block);
    if (block.kind === 'lines') return block.lines;
    if (block.kind === 'table') {
      return [
        ...block.columns.map((column) => column.label),
        ...block.rows.flat(),
        ...(block.foot ?? []),
      ];
    }
    if (block.kind === 'clause') {
      return [block.heading, block.text ?? '', ...(block.items ?? []), block.after ?? ''];
    }
    return [block.text];
  });
  // The title is drawn too: in the footer and on the signature page.
  return [agreement.title, ...texts];
}

/** Characters the PDF's standard fonts cannot draw. Empty when the PDF can be made. */
export function pdfProblems(agreement: Agreement): string[] {
  return unwritableCharacters(agreementTexts(agreement));
}

/** The sentence that says which characters keep the PDF from being made. */
export const pdfProblemMessage = (problems: readonly string[]): string =>
  s.cannotWritePdf(problems.join(' '));
