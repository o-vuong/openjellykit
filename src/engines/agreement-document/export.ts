import { pdfText, unwritableCharacters, wrapText } from '@/engines/ledger-document';
import { ToolError } from '@/lib/errors';
import { code } from '@/lib/strings';
import { PAGE_POINTS, pdfProblems, type Agreement, type Block, type PageSize } from './document';
import { s } from './strings';

type Signature = Extract<Block, { kind: 'signature' }>;
type TableBlock = Extract<Block, { kind: 'table' }>;

/** Each column's share of the page, as fractions that add up to 1. */
function columnShares(block: TableBlock): number[] {
  const weights = block.columns.map((column) => Math.max(column.width ?? 1, 0.1));
  const total = weights.reduce((sum, weight) => sum + weight, 0);
  return weights.map((weight) => weight / total);
}

/** A stretch of the document: blocks drawn one under another, or signatures set side by side. */
type Run =
  { kind: 'block'; block: Exclude<Block, Signature> } | { kind: 'signatures'; blocks: Signature[] };

/**
 * How the blocks fall on the page. A document with numbered clauses that is signed after them
 * gets a signature page: everything after the last clause starts a new page under its own
 * heading. Letters and notices, which have no clauses, are signed where the text ends.
 */
function plan(agreement: Agreement): { body: Run[]; signing: Run[] | null } {
  const { blocks } = agreement;
  const lastClause = blocks.findLastIndex((block) => block.kind === 'clause');
  const tail = blocks.slice(lastClause + 1);
  const split = lastClause >= 0 && tail.some((block) => block.kind === 'signature');
  const runs = (list: readonly Block[]): Run[] => {
    const out: Run[] = [];
    for (const block of list) {
      const last = out.at(-1);
      if (block.kind !== 'signature') out.push({ kind: 'block', block });
      else if (last?.kind === 'signatures') last.blocks.push(block);
      else out.push({ kind: 'signatures', blocks: [block] });
    }
    return out;
  };
  return split
    ? { body: runs(blocks.slice(0, lastClause + 1)), signing: runs(tail) }
    : { body: runs(blocks), signing: null };
}

/** The lines to sign under a signature block, top to bottom; `value` is written on its line. */
function signatureRules(block: Signature): { label: string; value?: string }[] {
  const named = block.party !== s.blank;
  return [
    { label: s.signatureLabel },
    ...(block.signer !== undefined
      ? [{ label: s.nameAndTitleLabel, value: block.signer === s.blank ? undefined : block.signer }]
      : named
        ? []
        : [{ label: s.printedNameLabel }]),
    { label: s.dateLabel },
  ];
}

/** Capitals, except where the standard PDF fonts cannot draw one: µ and ƒ stay as they are. */
const capitals = (text: string): string =>
  [...text]
    .map((character) => {
      const capital = character.toUpperCase();
      return unwritableCharacters([capital]).length > 0 ? character : capital;
    })
    .join('');

/** The agreement as a PDF: Times text, Helvetica headings, a footer on every page. */
export async function agreementToPdf(
  agreement: Agreement,
  pageSize: PageSize,
): Promise<Uint8Array> {
  const problems = pdfProblems(agreement);
  if (problems.length > 0) throw new ToolError(s.cannotWritePdf(problems.join(' ')));
  const { PDFDocument, StandardFonts, rgb, setCharacterSpacing, setWordSpacing } =
    await import('pdf-lib');
  const pdf = await PDFDocument.create();
  pdf.setTitle(agreement.title);
  const serif = await pdf.embedFont(StandardFonts.TimesRoman);
  const serifBold = await pdf.embedFont(StandardFonts.TimesRomanBold);
  const serifItalic = await pdf.embedFont(StandardFonts.TimesRomanItalic);
  const sans = await pdf.embedFont(StandardFonts.Helvetica);
  const sansBold = await pdf.embedFont(StandardFonts.HelveticaBold);
  type Font = typeof serif;

  const [width, height] = PAGE_POINTS[pageSize];
  const margin = 72;
  const textWidth = width - margin * 2;
  const ink = rgb(0.067, 0.067, 0.067);
  const grey = rgb(0.267, 0.267, 0.267);
  const BODY = 12;
  const LEADING = BODY * 1.4;
  const SMALL = 9;
  const HEADING = 10.5;
  /** Where a clause's heading, its text, an item's letter and an item's text start. */
  const AT = { heading: 30, text: 45, letter: 63, item: 90 } as const;

  let page = pdf.addPage([width, height]);
  let y = height - margin;
  const newPage = () => {
    page = pdf.addPage([width, height]);
    y = height - margin;
  };
  const ensure = (needed: number) => {
    if (y - needed < margin) newPage();
  };
  const gap = (points: number) => {
    y -= points;
  };

  type Style = {
    font?: Font;
    size?: number;
    leading?: number;
    indent?: number;
    color?: typeof ink;
    align?: 'left' | 'center' | 'justify';
    /** Extra space after every character, for capitals set apart. */
    tracking?: number;
  };
  const measure = (text: string, font: Font, size: number, tracking = 0) =>
    font.widthOfTextAtSize(text, size) + tracking * Math.max(0, [...text].length - 1);
  const wrap = (text: string, font: Font, size: number, room: number, tracking = 0) =>
    wrapText(text, room, size, (line, at) => measure(line, font, at, tracking)).map((line) =>
      line.trimEnd(),
    );
  /** Draws one line with its baseline at `y`. */
  const draw = (text: string, x: number, style: Style & { wordSpace?: number } = {}) => {
    const font = style.font ?? serif;
    const size = style.size ?? BODY;
    const spaced = Boolean(style.tracking) || Boolean(style.wordSpace);
    if (spaced) {
      page.pushOperators(
        setCharacterSpacing(style.tracking ?? 0),
        setWordSpacing(style.wordSpace ?? 0),
      );
    }
    page.drawText(text, { x, y, size, font, color: style.color ?? ink });
    if (spaced) page.pushOperators(setCharacterSpacing(0), setWordSpacing(0));
  };
  /** Writes wrapped text downwards from `y`, moving to a new page when one fills. */
  const write = (text: string, style: Style = {}) => {
    const font = style.font ?? serif;
    const size = style.size ?? BODY;
    const leading = style.leading ?? size * 1.4;
    const indent = style.indent ?? 0;
    const room = textWidth - indent;
    for (const paragraph of pdfText(text).split(/\r\n|\r|\n/)) {
      const lines = wrap(paragraph, font, size, room, style.tracking);
      lines.forEach((line, index) => {
        // No line of a paragraph is left alone at the foot or the head of a page.
        const pair = lines.length > 1 && (index === 0 || index === lines.length - 2);
        ensure(pair ? leading * 2 : leading);
        y -= leading;
        const lineWidth = measure(line, font, size, style.tracking);
        if (style.align === 'center') {
          draw(line, margin + indent + (room - lineWidth) / 2, style);
          return;
        }
        const spaces = line.split(' ').length - 1;
        const stretch = spaces > 0 ? (room - lineWidth) / spaces : 0;
        // The last line of a paragraph stays ragged, and so does one that would gape.
        const justified =
          style.align === 'justify' &&
          index < lines.length - 1 &&
          stretch > 0 &&
          stretch <= size * 0.5;
        draw(line, margin + indent, { ...style, wordSpace: justified ? stretch : 0 });
      });
    }
  };
  const rule = (x: number, length: number, thickness: number) => {
    page.drawLine({ start: { x, y }, end: { x: x + length, y }, thickness, color: ink });
  };

  const drawTitle = (text: string, leads: boolean) => {
    if (!leads) {
      // A subject line inside a letter.
      gap(4);
      write(text, { font: serifBold, size: 13, align: 'center' });
      gap(10);
      return;
    }
    write(capitals(text), {
      font: serifBold,
      size: 16.5,
      leading: 22,
      align: 'center',
      tracking: 1.9,
    });
    gap(13);
    rule(margin, textWidth, 1.5);
    gap(6);
  };

  /** A schedule's heading: on a new page, in capitals over a rule, as the title is. */
  const drawScheduleTitle = (text: string) => {
    newPage();
    write(capitals(text), {
      font: serifBold,
      size: 13,
      leading: 18,
      align: 'center',
      tracking: 1.2,
    });
    gap(10);
    rule(margin, textWidth, 1);
    gap(10);
  };

  const CELL = 10;
  const CELL_LEADING = 13;
  const HEAD_LEADING = SMALL * 1.35;
  const PAD = 4;
  const hairline = rgb(0.733, 0.733, 0.733);
  const drawTable = (block: TableBlock) => {
    const widths = columnShares(block).map((share) => share * textWidth);
    const starts = widths.map(
      (_, at) => margin + widths.slice(0, at).reduce((sum, width) => sum + width, 0),
    );
    const linesOf = (cells: readonly string[], font: Font, size: number) =>
      block.columns.map((_, at) => wrap(cells[at] ?? '', font, size, (widths[at] ?? 0) - PAD * 2));
    const heightOf = (lines: readonly string[][], leading: number) =>
      Math.max(1, ...lines.map((cell) => cell.length)) * leading + PAD * 2;
    const drawRow = (
      lines: readonly string[][],
      font: Font,
      size: number,
      leading: number,
      color = ink,
    ) => {
      const top = y;
      lines.forEach((cell, at) => {
        y = top - PAD;
        for (const text of cell) {
          y -= leading;
          const right = block.columns[at]?.align === 'right';
          const x = right
            ? (starts[at] ?? margin) + (widths[at] ?? 0) - PAD - measure(text, font, size)
            : (starts[at] ?? margin) + PAD;
          // Leave room under the baseline for descenders before the row's rule.
          y += 2.5;
          draw(text, x, { font, size, color });
          y -= 2.5;
        }
      });
      y = top - heightOf(lines, leading);
    };
    const line = (thickness: number, color: typeof ink) => {
      page.drawLine({
        start: { x: margin, y },
        end: { x: margin + textWidth, y },
        thickness,
        color,
      });
    };
    const head = linesOf(
      block.columns.map((column) => capitals(pdfText(column.label))),
      sansBold,
      SMALL,
    );
    const headHeight = heightOf(head, HEAD_LEADING);
    const drawHead = () => {
      drawRow(head, sansBold, SMALL, HEAD_LEADING, grey);
      line(0.75, ink);
    };
    const body = block.rows.map((cells) => linesOf(cells, serif, CELL));
    // The header never sits alone at the foot of a page.
    ensure(headHeight + heightOf(body[0] ?? [[]], CELL_LEADING) + 4);
    gap(2);
    drawHead();
    body.forEach((lines, index) => {
      const height = heightOf(lines, CELL_LEADING);
      if (y - height < margin) {
        newPage();
        drawHead();
      }
      drawRow(lines, serif, CELL, CELL_LEADING);
      if (index < body.length - 1) line(0.25, hairline);
    });
    if (block.foot) {
      const foot = linesOf(block.foot, serifBold, CELL);
      const height = heightOf(foot, CELL_LEADING);
      if (y - height < margin) {
        newPage();
        drawHead();
      }
      line(0.75, ink);
      drawRow(foot, serifBold, CELL, CELL_LEADING);
    }
    line(0.75, ink);
    gap(14);
  };

  const drawClause = (block: Extract<Block, { kind: 'clause' }>) => {
    const headingStyle = { font: sansBold, size: HEADING, leading: 16.5 };
    const headingLines = wrap(block.heading, sansBold, HEADING, textWidth - AT.heading);
    // Keep a heading with at least two lines of its clause.
    ensure(headingLines.length * 16.5 + LEADING * 2 + 6);
    y -= 16.5;
    draw(String(block.number), margin, headingStyle);
    y += 16.5;
    write(block.heading, { ...headingStyle, indent: AT.heading });
    gap(1.5);
    if (block.text) write(block.text, { indent: AT.text, align: 'justify' });
    block.items?.forEach((item, index) => {
      gap(index === 0 ? 3 : 2.25);
      // The letter shares the item's first line: keep the room `write` will ask for.
      const wraps = wrap(item, serif, BODY, textWidth - AT.item).length > 1;
      ensure(wraps ? LEADING * 2 : LEADING);
      y -= LEADING;
      draw(s.itemLetter(index), margin + AT.letter);
      y += LEADING;
      write(item, { indent: AT.item });
    });
    if (block.after) {
      gap(3);
      write(block.after, { indent: AT.text, align: 'justify' });
    }
    gap(10.5);
  };

  const SIGN_GAP = 43.5;
  const LINE_GAP = 24;
  const LABEL = SMALL * 1.4;
  const columnGap = 36;
  const column = (textWidth - columnGap) / 2;
  const nameLines = (block: Signature) =>
    block.party === s.blank ? [] : wrap(block.party, serifBold, BODY, column);
  /** The height of a block's heading: its role and name, as tall as the tallest in its row. */
  const labelled = (row: readonly Signature[]) => row.some((block) => block.role);
  const headHeight = (row: readonly Signature[]) =>
    (labelled(row) ? LABEL : 0) +
    Math.max(...row.map((block) => nameLines(block).length)) * LEADING;
  /** What is already written on a line to sign, wrapped to the column. */
  const written = (value: string | undefined) => (value ? wrap(value, serif, BODY, column) : []);
  /** The room a written answer needs above its line beyond the usual gap. */
  const extra = (value: string | undefined) => Math.max(0, written(value).length - 1) * LEADING;
  const rulesHeight = (block: Signature) =>
    SIGN_GAP +
    (signatureRules(block).length - 1) * LINE_GAP +
    signatureRules(block).length * (LABEL + 2) +
    signatureRules(block).reduce((sum, line) => sum + extra(line.value), 0);
  /** Draws a signature block with its top at `y`, its lines to sign `head` below; `y` is kept. */
  const drawSignature = (block: Signature, x: number, head: number, roles: boolean) => {
    const top = y;
    // A block without a role still leaves the line its neighbour's role takes.
    if (roles) y -= LABEL;
    if (block.role) {
      draw(capitals(pdfText(block.role)), x, {
        font: sansBold,
        size: SMALL,
        color: grey,
        tracking: 0.9,
      });
    }
    for (const line of nameLines(block)) {
      y -= LEADING;
      draw(line, x, { font: serifBold });
    }
    y = top - head;
    signatureRules(block).forEach((line, index) => {
      y -= (index === 0 ? SIGN_GAP : LINE_GAP) + extra(line.value);
      const answer = written(line.value);
      answer.forEach((text, at) => {
        const lift = 5 + (answer.length - 1 - at) * LEADING;
        y += lift;
        draw(text, x);
        y -= lift;
      });
      rule(x, column, 0.75);
      y -= LABEL + 2;
      draw(line.label, x, { font: sans, size: SMALL, color: grey });
    });
    y = top;
  };
  const drawSignatures = (blocks: readonly Signature[]) => {
    for (let index = 0; index < blocks.length; index += 2) {
      const row = blocks.slice(index, index + 2);
      const head = headHeight(row);
      const tall = head + Math.max(...row.map(rulesHeight));
      gap(index === 0 ? 12 : 22);
      ensure(tall);
      row.forEach((block, at) =>
        drawSignature(block, margin + at * (column + columnGap), head, labelled(row)),
      );
      gap(tall);
    }
    gap(16);
  };

  const drawRuns = (runs: readonly Run[], first: boolean) => {
    runs.forEach((run, index) => {
      if (run.kind === 'signatures') drawSignatures(run.blocks);
      else if (run.block.kind === 'title') {
        if (run.block.newPage) drawScheduleTitle(run.block.text);
        else drawTitle(run.block.text, first && index === 0);
      } else if (run.block.kind === 'clause') drawClause(run.block);
      else if (run.block.kind === 'table') drawTable(run.block);
      else if (run.block.kind === 'paragraph') {
        write(run.block.text, { align: 'justify' });
        gap(9);
      } else {
        for (const line of run.block.lines) write(line);
        gap(9);
      }
    });
  };

  const { body, signing } = plan(agreement);
  drawRuns(body, true);
  if (signing) {
    // Said only where it fits: a full page needs no note that the next one follows.
    if (y - (27 + LEADING + 4 + LABEL) >= margin) {
      gap(27 - 10.5);
      write(s.signatureFollows, { font: serifItalic, align: 'center' });
      gap(4);
      write(s.pageLeftBlank, { font: sans, size: SMALL, color: grey, align: 'center' });
    }
    newPage();
    write(capitals(s.signaturePage), {
      font: serifBold,
      align: 'center',
      tracking: 1.5,
    });
    gap(3);
    write(s.signaturePageOf(agreement.title), { font: serifItalic, align: 'center' });
    gap(13);
    rule(margin, textWidth, 1.5);
    gap(12);
    drawRuns(signing, false);
  }

  const pages = pdf.getPages();
  const footer = { font: sans, size: SMALL, color: grey };
  pages.forEach((each, index) => {
    page = each;
    const label = s.pageNumber(index + 1, pages.length);
    const labelWidth = sans.widthOfTextAtSize(label, SMALL);
    const room = textWidth - labelWidth - 24;
    let title = pdfText(agreement.title).replace(/\s+/g, ' ');
    if (sans.widthOfTextAtSize(title, SMALL) > room) {
      while (title !== '' && sans.widthOfTextAtSize(`${title}…`, SMALL) > room) {
        title = title.slice(0, -1);
      }
      title = `${title.trimEnd()}…`;
    }
    y = 46;
    rule(margin, textWidth, 0.75);
    y = 34;
    draw(title, margin, footer);
    draw(label, width - margin - labelWidth, footer);
  });
  return pdf.save();
}

/** The agreement as a Word document, laid out as the PDF is and on the same paper. */
export async function agreementToDocx(
  agreement: Agreement,
  pageSize: PageSize,
): Promise<Uint8Array> {
  const {
    AlignmentType,
    BorderStyle,
    Document,
    Footer,
    Packer,
    PageNumber,
    Paragraph,
    Tab,
    TabStopType,
    Table,
    TableCell,
    TableRow,
    TextRun,
    WidthType,
  } = await import('docx');
  // Word measures in twips, 20 to the point. Without a size, docx writes A4 whatever was chosen.
  const twips = (points: number) => Math.round(points * 20);
  const pageWidth = twips(PAGE_POINTS[pageSize][0]);
  const pageHeight = twips(PAGE_POINTS[pageSize][1]);
  const MARGIN = 1440;
  const INK = '111111';
  const GREY = '444444';
  const SANS = code`Arial`;
  const line = (size: number) => ({ style: BorderStyle.SINGLE, size, color: INK, space: 2 });
  const none = { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' };
  const noBorders = { top: none, bottom: none, left: none, right: none };
  const small = (text: string, extra: { bold?: boolean; caps?: boolean } = {}) =>
    new TextRun({
      text,
      font: SANS,
      size: 18,
      color: GREY,
      bold: extra.bold,
      allCaps: extra.caps,
      characterSpacing: extra.caps ? 18 : undefined,
    });
  const body = (text: string, extra: { indent?: number; after?: number; ragged?: boolean } = {}) =>
    new Paragraph({
      children: [new TextRun({ text })],
      spacing: { after: extra.after ?? 180 },
      indent: extra.indent ? { left: extra.indent } : undefined,
      alignment: extra.ragged ? AlignmentType.LEFT : AlignmentType.JUSTIFIED,
    });

  const signatureCell = (block: Signature | undefined) =>
    new TableCell({
      width: { size: 50, type: WidthType.PERCENTAGE },
      borders: noBorders,
      margins: { left: 0, right: 360 },
      children: block
        ? [
            ...(block.role
              ? [new Paragraph({ children: [small(block.role, { bold: true, caps: true })] })]
              : []),
            ...(block.party === s.blank
              ? []
              : [new Paragraph({ children: [new TextRun({ text: block.party, bold: true })] })]),
            ...signatureRules(block).flatMap((rule, index) => [
              new Paragraph({
                children: [new TextRun({ text: rule.value ?? '' })],
                spacing: { before: index === 0 ? 560 : 160, after: 0 },
                keepNext: true,
              }),
              new Paragraph({
                children: [small(rule.label)],
                border: { top: line(6) },
                spacing: { after: 0 },
              }),
            ]),
          ]
        : [new Paragraph({})],
    });
  const signatures = (blocks: readonly Signature[]) => {
    const rows: InstanceType<typeof TableRow>[] = [];
    for (let index = 0; index < blocks.length; index += 2) {
      rows.push(
        new TableRow({
          cantSplit: true,
          children: [signatureCell(blocks[index]), signatureCell(blocks[index + 1])],
        }),
        new TableRow({
          children: [signatureCell(undefined), signatureCell(undefined)],
        }),
      );
    }
    return [
      new Paragraph({ spacing: { after: 120 } }),
      new Table({
        rows,
        width: { size: 100, type: WidthType.PERCENTAGE },
        borders: { ...noBorders, insideHorizontal: none, insideVertical: none },
      }),
      new Paragraph({ spacing: { after: 120 } }),
    ];
  };

  const scheduleTitle = (text: string) =>
    new Paragraph({
      children: [new TextRun({ text, bold: true, size: 26, allCaps: true, characterSpacing: 24 })],
      alignment: AlignmentType.CENTER,
      pageBreakBefore: true,
      border: { bottom: { ...line(8), space: 10 } },
      spacing: { after: 240 },
    });
  const hair = { style: BorderStyle.SINGLE, size: 2, color: 'BBBBBB' };
  const table = (block: TableBlock) => {
    const shares = columnShares(block);
    const cell = (text: string, at: number, kind: 'head' | 'body' | 'foot', last: boolean) =>
      new TableCell({
        width: { size: Math.round((shares[at] ?? 0) * 100), type: WidthType.PERCENTAGE },
        borders: {
          top: kind === 'foot' ? line(6) : none,
          left: none,
          right: none,
          bottom: kind === 'head' || last ? line(6) : hair,
        },
        margins: { top: 50, bottom: 50, left: 80, right: 80 },
        children: [
          new Paragraph({
            alignment:
              block.columns[at]?.align === 'right' ? AlignmentType.RIGHT : AlignmentType.LEFT,
            children: [
              kind === 'head'
                ? small(text, { bold: true, caps: true })
                : new TextRun({ text, size: 20, bold: kind === 'foot' }),
            ],
          }),
        ],
      });
    const row = (cells: readonly string[], kind: 'head' | 'body' | 'foot', last = false) =>
      new TableRow({
        tableHeader: kind === 'head',
        cantSplit: true,
        children: block.columns.map((_, at) => cell(cells[at] ?? '', at, kind, last)),
      });
    return [
      new Table({
        rows: [
          row(
            block.columns.map((column) => column.label),
            'head',
          ),
          ...block.rows.map((cells, index) =>
            row(cells, 'body', !block.foot && index === block.rows.length - 1),
          ),
          ...(block.foot ? [row(block.foot, 'foot', true)] : []),
        ],
        width: { size: 100, type: WidthType.PERCENTAGE },
        borders: { ...noBorders, insideHorizontal: none, insideVertical: none },
      }),
      new Paragraph({ spacing: { after: 180 } }),
    ];
  };

  const title = (text: string, leads: boolean) =>
    leads
      ? new Paragraph({
          children: [
            new TextRun({ text, bold: true, size: 33, allCaps: true, characterSpacing: 38 }),
          ],
          alignment: AlignmentType.CENTER,
          border: { bottom: { ...line(12), space: 12 } },
          spacing: { after: 300 },
        })
      : new Paragraph({
          children: [new TextRun({ text, bold: true, size: 26 })],
          alignment: AlignmentType.CENTER,
          spacing: { before: 120, after: 240 },
        });
  const clause = (block: Extract<Block, { kind: 'clause' }>) => [
    new Paragraph({
      children: [
        new TextRun({ text: String(block.number), bold: true, font: SANS, size: 21 }),
        new TextRun({ children: [new Tab(), block.heading], bold: true, font: SANS, size: 21 }),
      ],
      tabStops: [{ type: TabStopType.LEFT, position: 600 }],
      indent: { left: 600, hanging: 600 },
      spacing: { before: 120, after: 30 },
      keepNext: true,
    }),
    ...(block.text ? [body(block.text, { indent: 900, after: block.items ? 60 : 180 })] : []),
    ...(block.items ?? []).map(
      (item, index, all) =>
        new Paragraph({
          children: [
            new TextRun({ text: s.itemLetter(index) }),
            new TextRun({ children: [new Tab(), item] }),
          ],
          tabStops: [{ type: TabStopType.LEFT, position: 1800 }],
          indent: { left: 1800, hanging: 540 },
          spacing: { after: index === all.length - 1 && !block.after ? 180 : 45 },
        }),
    ),
    ...(block.after ? [body(block.after, { indent: 900 })] : []),
  ];
  const render = (runs: readonly Run[], first: boolean) =>
    runs.flatMap((run, index) => {
      if (run.kind === 'signatures') return signatures(run.blocks);
      const { block } = run;
      if (block.kind === 'title') {
        return [
          block.newPage ? scheduleTitle(block.text) : title(block.text, first && index === 0),
        ];
      }
      if (block.kind === 'clause') return clause(block);
      if (block.kind === 'table') return table(block);
      if (block.kind === 'paragraph') return [body(block.text)];
      return block.lines.map((text, at, all) =>
        body(text, { after: at === all.length - 1 ? 180 : 0, ragged: true }),
      );
    });

  const { body: main, signing } = plan(agreement);
  const children = [
    ...render(main, true),
    ...(signing
      ? [
          new Paragraph({
            children: [new TextRun({ text: s.signatureFollows, italics: true })],
            alignment: AlignmentType.CENTER,
            spacing: { before: 420, after: 60 },
          }),
          new Paragraph({
            children: [small(s.pageLeftBlank)],
            alignment: AlignmentType.CENTER,
          }),
          new Paragraph({
            children: [
              new TextRun({
                text: s.signaturePage,
                bold: true,
                allCaps: true,
                characterSpacing: 30,
              }),
            ],
            alignment: AlignmentType.CENTER,
            pageBreakBefore: true,
            spacing: { after: 60 },
          }),
          new Paragraph({
            children: [new TextRun({ text: s.signaturePageOf(agreement.title), italics: true })],
            alignment: AlignmentType.CENTER,
            border: { bottom: { ...line(12), space: 12 } },
            spacing: { after: 300 },
          }),
          ...render(signing, false),
        ]
      : []),
  ];
  const footer = new Footer({
    children: [
      new Paragraph({
        children: [
          small(agreement.title),
          new TextRun({
            children: [
              new Tab(),
              s.pageBefore,
              PageNumber.CURRENT,
              s.pageBetween,
              PageNumber.TOTAL_PAGES,
            ],
            font: SANS,
            size: 18,
            color: GREY,
          }),
        ],
        tabStops: [{ type: TabStopType.RIGHT, position: pageWidth - MARGIN * 2 }],
        border: { top: { ...line(6), space: 6 } },
      }),
    ],
  });
  const document = new Document({
    title: agreement.title,
    styles: {
      default: { document: { run: { font: 'Times New Roman', size: 24, color: INK } } },
    },
    sections: [
      {
        properties: {
          page: {
            size: { width: pageWidth, height: pageHeight },
            margin: { top: MARGIN, right: MARGIN, bottom: MARGIN, left: MARGIN },
          },
        },
        footers: { default: footer },
        children,
      },
    ],
  });
  return new Uint8Array(await Packer.toArrayBuffer(document));
}
