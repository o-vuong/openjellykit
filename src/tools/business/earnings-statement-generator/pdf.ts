import { pdfText, wrapText } from '@/engines/ledger-document';
import { assertWritable, type StatementView, type ViewRow } from './logic';
import { s } from './strings';

/*
 * The statement on paper. Deliberately quiet: near-black ink, one soft grey
 * for labels, hairline rules and no filled shapes anywhere, so it prints the
 * same on any printer and reads as a record, not a poster. Net pay is the one
 * emphasised line, set between two rules.
 */

const PAGE_SIZES = { a4: [595.28, 841.89], letter: [612, 792] } as const;
const MARGIN = 54;
const FOOTER = 26;
// Figure columns, measured from the right edge of the page content. Each is at
// least this wide and grows, out of the description's share, for a longer figure.
const HOURS_WIDTH = 58;
const RATE_WIDTH = 72;
const AMOUNT_WIDTH = 92;
const YTD_WIDTH = 92;
const GUTTER = 10;

/**
 * Lays the statement out on A4 or Letter pages with the standard Helvetica
 * fonts. Tables run on to further pages with their column labels repeated, and
 * every page is numbered. pdf-lib is synchronous inside: call this from a worker.
 */
export async function buildStatementPdf(view: StatementView): Promise<Uint8Array> {
  assertWritable(view);
  const { PDFDocument, StandardFonts, rgb } = await import('pdf-lib');
  const pdf = await PDFDocument.create();
  pdf.setTitle(pdfText(view.title));
  const regular = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const ink = rgb(0.1, 0.1, 0.12);
  const soft = rgb(0.42, 0.42, 0.46);
  const hairline = rgb(0.84, 0.84, 0.87);
  const [pageWidth, pageHeight] = PAGE_SIZES[view.pageSize];
  const left = MARGIN;
  const right = pageWidth - MARGIN;
  const contentWidth = right - left;
  const bottom = MARGIN + FOOTER;

  type Font = typeof regular;
  // The width as it is drawn. pdf-lib's own widthOfTextAtSize takes kerning
  // pairs off, but drawText sets the glyphs unkerned, so measuring a whole
  // string comes out short ("AVA", "P.O.") and text would pass the margin.
  const widthOf = (font: Font, value: string, size: number) => {
    let width = 0;
    for (const character of value) width += font.widthOfTextAtSize(character, size);
    return width;
  };
  const measure = (font: Font) => (value: string, size: number) => widthOf(font, value, size);

  let page = pdf.addPage([pageWidth, pageHeight]);
  const pages = [page];
  let y = pageHeight - MARGIN;

  const text = (value: string, x: number, at: number, size: number, font: Font, color = ink) => {
    if (value !== '') page.drawText(pdfText(value), { x, y: at, size, font, color });
  };
  const textRight = (value: string, x: number, at: number, size: number, font: Font, color = ink) =>
    text(value, x - widthOf(font, pdfText(value), size), at, size, font, color);
  const rule = (at: number, color = hairline, thickness = 0.5) =>
    page.drawLine({ start: { x: left, y: at }, end: { x: right, y: at }, thickness, color });
  const newPage = () => {
    page = pdf.addPage([pageWidth, pageHeight]);
    pages.push(page);
    y = pageHeight - MARGIN;
  };

  // Who pays, on the left; what this is and when it was paid, on the right.
  const top = y;
  const employerWidth = contentWidth * 0.6;
  for (const line of wrapText(view.employer, employerWidth, 15, measure(bold))) {
    y -= 18;
    text(line, left, y, 15, bold);
  }
  y -= 3;
  for (const line of wrapText(view.address, employerWidth, 9.5, measure(regular))) {
    y -= 12.5;
    text(line, left, y, 9.5, regular, soft);
  }
  textRight(view.title, right, top - 18, 11, bold);
  textRight(view.payDate, right, top - 32, 9.5, regular, soft);
  y = Math.min(y, top - 32) - 14;
  rule(y);
  y -= 20;

  // The facts, side by side: a small grey label over each value.
  // Each fact gets the room its own words need (a date range is wider than a
  // date) and the spare room is shared out; only a fact too long for an even
  // share wraps.
  if (view.facts.length > 0) {
    const FACT_GAP = 12;
    const share = contentWidth / view.facts.length;
    const natural = view.facts.map(
      (fact) =>
        FACT_GAP +
        Math.max(
          widthOf(regular, pdfText(fact.label), 8),
          ...pdfText(fact.value)
            .split(/\r\n|\r|\n/)
            .map((line) => widthOf(regular, line, 10)),
        ),
    );
    const fitting = natural.filter((width) => width <= share);
    const spare = contentWidth - fitting.reduce((sum, width) => sum + width, 0);
    const long = natural.length - fitting.length;
    const widths = natural.map((width) =>
      long === 0 ? width + spare / natural.length : width <= share ? width : spare / long,
    );
    let lowest = y;
    let x = left;
    view.facts.forEach((fact, index) => {
      const width = widths[index] ?? share;
      let at = y;
      text(fact.label, x, at, 8, regular, soft);
      for (const line of wrapText(fact.value, width - FACT_GAP, 10, measure(regular))) {
        at -= 13;
        text(line, x, at, 10, regular);
      }
      lowest = Math.min(lowest, at);
      x += width;
    });
    y = lowest - 26;
  }

  // A column is as wide as its widest figure needs, so a very large figure
  // takes room from the description and never prints over its neighbour.
  const lines = [...view.earnings, ...view.deductions];
  const totals = [view.gross, view.totalDeductions];
  const columnWidth = (least: number, label: string, cell: (row: ViewRow) => string) =>
    Math.max(
      least,
      GUTTER +
        Math.max(
          widthOf(regular, pdfText(label), 8),
          ...lines.map((row) => widthOf(regular, pdfText(cell(row)), 9.5)),
          ...totals.map((row) => widthOf(bold, pdfText(cell(row)), 10)),
        ),
    );
  const hoursWidth = columnWidth(HOURS_WIDTH, view.columns.hours, (row) => row.hours);
  const rateWidth = columnWidth(RATE_WIDTH, view.columns.rate, (row) => row.rate);
  const amountWidth = columnWidth(AMOUNT_WIDTH, view.columns.amount, (row) => row.amount);
  const ytdWidth = columnWidth(YTD_WIDTH, view.columns.ytd, (row) => row.ytd);

  const ytdRight = right;
  const amountRight = view.showYtd ? right - ytdWidth : right;
  const rateRight = amountRight - amountWidth;
  const hoursRight = rateRight - rateWidth;

  const figures = (row: ViewRow, at: number, size: number, font: Font) => {
    textRight(row.hours, hoursRight, at, size, font);
    textRight(row.rate, rateRight, at, size, font);
    textRight(row.amount, amountRight, at, size, font);
    if (view.showYtd) textRight(row.ytd, ytdRight, at, size, font);
  };

  const table = (title: string, rows: ViewRow[], total: ViewRow, withHours: boolean) => {
    const descriptionRight = withHours ? hoursRight - hoursWidth : amountRight - amountWidth;
    const descriptionWidth = descriptionRight - left - GUTTER;
    const header = (continued: boolean) => {
      y -= 12;
      text(continued ? s.continued(title) : title, left, y, 10.5, bold);
      y -= 17;
      text(view.columns.description, left, y, 8, regular, soft);
      figures(
        {
          label: '',
          hours: withHours ? view.columns.hours : '',
          rate: withHours ? view.columns.rate : '',
          amount: view.columns.amount,
          ytd: view.columns.ytd,
        },
        y,
        8,
        regular,
      );
      y -= 6;
      rule(y, soft, 0.6);
    };
    const nextPage = () => {
      newPage();
      header(true);
    };

    // A heading is never left alone at the foot of a page.
    if (y - 80 < bottom) newPage();
    header(false);
    for (const row of rows) {
      const lines = wrapText(row.label, descriptionWidth, 9.5, measure(regular));
      if (y - 21 < bottom) nextPage();
      y -= 14;
      figures(row, y, 9.5, regular);
      lines.forEach((line, index) => {
        if (index > 0) {
          if (y - 19 < bottom) {
            nextPage();
            y -= 14;
          } else y -= 12;
        }
        text(line, left, y, 9.5, regular);
      });
      y -= 7;
      rule(y);
    }
    if (y - 24 < bottom) nextPage();
    y -= 16;
    text(total.label, left, y, 10, bold);
    figures(total, y, 10, bold);
    y -= 8;
  };

  table(view.earningsTitle, view.earnings, view.gross, true);
  y -= 16;
  table(view.deductionsTitle, view.deductions, view.totalDeductions, false);
  y -= 14;

  // Net pay: the one line that stands out, between two rules.
  const netHeight = view.net.ytd ? 58 : 46;
  if (y - netHeight < bottom) newPage();
  rule(y, ink, 0.8);
  y -= 27;
  text(view.net.label, left, y, 12, bold);
  textRight(view.net.amount, right, y - 1, 17, bold);
  if (view.net.ytd) {
    y -= 14;
    text(view.net.ytd, left, y, 9, regular, soft);
  }
  y -= 14;
  rule(y, ink, 0.8);

  if (view.notes !== '') {
    y -= 26;
    if (y - 26 < bottom) {
      newPage();
      // Step down so the label sits below the top margin, not on it.
      y -= 8;
    }
    text(view.notesLabel, left, y, 8, regular, soft);
    y -= 2;
    for (const line of wrapText(view.notes, contentWidth, 9, measure(regular))) {
      if (y - 12 < bottom) newPage();
      y -= 12;
      text(line, left, y, 9, regular, soft);
    }
  }

  pages.forEach((numbered, index) => {
    const label = s.pageOf(index + 1, pages.length);
    numbered.drawText(label, {
      x: (pageWidth - widthOf(regular, label, 8)) / 2,
      y: MARGIN / 2,
      size: 8,
      font: regular,
      color: soft,
    });
  });

  return pdf.save();
}
