import { describe, expect, it } from 'vitest';
import { strFromU8, unzipSync } from 'fflate';
import { ToolError } from '@/lib/errors';
import {
  BLANK,
  DEFAULT_PAGE_SIZE,
  PAGE_POINTS,
  agreementToDocx,
  agreementToPdf,
  agreementToText,
  answerLines,
  checkLength,
  checkWhole,
  contractDate,
  figureColumn,
  filled,
  numberClauses,
  partyText,
  pdfProblemMessage,
  pdfProblems,
  phrase,
  signatureLines,
  tableToText,
  writtenDate,
  type Agreement,
} from './index';

const sample = (party = 'Northwind Ltd'): Agreement => ({
  title: 'Sample Agreement',
  blocks: [
    { kind: 'title', text: 'Sample Agreement' },
    { kind: 'lines', lines: [party, '1 Harbour Road', 'Bristol'] },
    { kind: 'paragraph', text: 'This agreement is made between the parties.' },
    ...numberClauses([
      { heading: 'Services', text: 'The work is:', items: ['design', 'build'], after: 'No more.' },
      false,
      { heading: 'Law', text: 'The law of England applies.' },
    ]),
    { kind: 'signature', party, signer: 'Ada Byron, Director' },
    { kind: 'signature', party: 'Sam Lee', role: 'Tenant' },
  ],
});

describe('answers', () => {
  it('turns empty answers into blanks and tidies phrases', () => {
    expect(filled('  ')).toBe(BLANK);
    expect(filled(' x ')).toBe('x');
    expect(phrase('  a\n joint venture.  ')).toBe('a joint venture');
    expect(phrase('')).toBe(BLANK);
    expect(partyText('Northwind', ' 1 Road ')).toBe('Northwind, of 1 Road');
    expect(partyText('', '')).toBe(BLANK);
  });

  it('splits lines, dropping bullets and empty lines', () => {
    expect(answerLines('- one\n\n• two\r\n  three ')).toEqual(['one', 'two', 'three']);
    expect(answerLines('a\nb\nc', 2)).toEqual(['a', 'b']);
  });

  it('writes dates in long English form whatever the time zone', () => {
    expect(contractDate({ year: 2026, month: 1, day: 1 })).toBe('January 1, 2026');
    expect(contractDate({ year: 2024, month: 2, day: 29 })).toBe('February 29, 2024');
    expect(writtenDate('2026-03-02')).toBe('March 2, 2026');
    expect(writtenDate(' ')).toBe(BLANK);
    expect(() => writtenDate('2026-02-30')).toThrow(
      new ToolError('“2026-02-30” is not a date. Write it as YYYY-MM-DD, or leave it empty.'),
    );
  });

  it('refuses answers that are too long or out of range', () => {
    expect(() => checkLength('x'.repeat(5), 'Name', 4)).toThrow(
      new ToolError('Name is longer than 4 characters.'),
    );
    expect(() => checkLength('🚀🚀', 'Name', 2)).not.toThrow();
    expect(() => checkWhole(1.5, 'Term', 1, 20)).toThrow(
      new ToolError('Term must be a whole number from 1 to 20.'),
    );
    expect(() => checkWhole(21, 'Term', 1, 20)).toThrow(ToolError);
    expect(() => checkWhole(20, 'Term', 1, 20)).not.toThrow();
  });
});

describe('blocks', () => {
  it('numbers clauses in order and leaves out the ones switched off', () => {
    expect(numberClauses([{ heading: 'A' }, null, false, { heading: 'B' }])).toEqual([
      { kind: 'clause', number: 1, heading: 'A' },
      { kind: 'clause', number: 2, heading: 'B' },
    ]);
  });

  it('writes signature blocks for companies and for people', () => {
    expect(signatureLines({ kind: 'signature', party: 'Acme', signer: 'Ada' })).toEqual([
      'For Acme',
      'Signature: ____________________',
      'Name and title: Ada',
      'Date: ____________________',
    ]);
    expect(signatureLines({ kind: 'signature', party: 'Sam Lee', role: 'Tenant' })).toEqual([
      'Tenant: Sam Lee',
      'Signature: ____________________',
      'Date: ____________________',
    ]);
  });

  it('writes plain text', () => {
    expect(agreementToText(sample())).toBe(
      [
        'SAMPLE AGREEMENT',
        'Northwind Ltd\n1 Harbour Road\nBristol',
        'This agreement is made between the parties.',
        '1. Services\nThe work is:\n   (a) design\n   (b) build\nNo more.',
        '2. Law\nThe law of England applies.',
        'For Northwind Ltd\nSignature: ____________________\nName and title: Ada Byron, Director\nDate: ____________________',
        'Tenant: Sam Lee\nSignature: ____________________\nDate: ____________________',
        '',
      ]
        .join('\n\n')
        .replace(/\n\n$/, '\n'),
    );
  });
});

describe('tables', () => {
  const table: Agreement = {
    title: 'Schedule',
    blocks: [
      { kind: 'title', text: 'Schedule' },
      ...numberClauses([{ heading: 'Terms', text: 'See the schedule.' }]),
      { kind: 'signature', party: 'Sam Lee', role: 'Lender' },
      { kind: 'title', text: 'Schedule A: Payments', newPage: true },
      {
        kind: 'table',
        columns: [{ label: 'Due' }, figureColumn('Payment'), figureColumn('Balance', 1.2)],
        rows: Array.from({ length: 90 }, (_, at) => [`Month ${at + 1}`, '1,000.00', '9.00']),
        foot: ['Total', '90,000.00', ''],
      },
    ],
  };

  it('writes a table as aligned plain text', () => {
    expect(
      tableToText({
        kind: 'table',
        columns: [{ label: 'Due' }, figureColumn('Payment')],
        rows: [
          ['Jan 1', '5.00'],
          ['Feb 1', '1,000.00'],
        ],
        foot: ['Total', '1,005.00'],
      }),
    ).toBe(
      'Due     Payment\n-----  --------\nJan 1      5.00\nFeb 1  1,000.00\n-----  --------\nTotal  1,005.00',
    );
    expect(pdfProblems(table)).toEqual([]);
  });

  it('draws a long table across pages in the PDF and as a Word table', async () => {
    const { PDFDocument } = await import('pdf-lib');
    const pdf = await PDFDocument.load(await agreementToPdf(table, 'letter'));
    // The clause page, the signature page, then the schedule over more than one page.
    expect(pdf.getPageCount()).toBeGreaterThanOrEqual(4);
    const files = unzipSync(await agreementToDocx(table));
    const xml = strFromU8(files['word/document.xml'] ?? new Uint8Array());
    expect(xml).toContain('<w:tblHeader');
    expect(xml).toContain('Month 90');
    expect(xml).toContain('<w:pageBreakBefore');
  });
});

describe('PDF', () => {
  it('builds a PDF on the chosen page size', async () => {
    const { PDFDocument } = await import('pdf-lib');
    for (const [size, width, height] of [
      ['letter', 612, 792],
      ['a4', 595.28, 841.89],
      ['legal', 612, 1008],
    ] as const) {
      const bytes = await agreementToPdf(sample(), size);
      expect(new TextDecoder().decode(bytes.slice(0, 5))).toBe('%PDF-');
      const pdf = await PDFDocument.load(bytes);
      expect(pdf.getPageCount()).toBeGreaterThan(0);
      for (const page of pdf.getPages()) {
        expect(page.getWidth()).toBeCloseTo(width, 1);
        expect(page.getHeight()).toBeCloseTo(height, 1);
      }
      expect(pdf.getTitle()).toBe('Sample Agreement');
    }
  });

  it('defaults to US Letter and offers Legal only as a choice', () => {
    expect(DEFAULT_PAGE_SIZE).toBe('letter');
    // 8.5 x 11 in, 210 x 297 mm and 8.5 x 14 in, in points.
    expect(PAGE_POINTS.letter).toEqual([8.5 * 72, 11 * 72]);
    expect(PAGE_POINTS.a4[0]).toBeCloseTo((210 / 25.4) * 72, 1);
    expect(PAGE_POINTS.a4[1]).toBeCloseTo((297 / 25.4) * 72, 1);
    expect(PAGE_POINTS.legal).toEqual([8.5 * 72, 14 * 72]);
  });

  it('accepts Western European accents and reports other scripts', async () => {
    expect(pdfProblems(sample('Société Générale'))).toEqual([]);
    const agreement = sample('Łódź 株式会社 🚀');
    expect(pdfProblems(agreement)).toEqual(['Ł', 'ź', '株', '式', '会', '社', '🚀']);
    expect(pdfProblemMessage(['Ł', '株'])).toBe(
      'The PDF can only use Western European letters, so it cannot include Ł 株. The Word and text downloads keep every character.',
    );
    await expect(agreementToPdf(agreement, 'letter')).rejects.toThrow(ToolError);
  });
});

describe('Word', () => {
  it('builds a .docx that holds every block, Unicode included', async () => {
    const files = unzipSync(await agreementToDocx(sample('Łódź 株式会社 & <Co>')));
    const xml = strFromU8(files['word/document.xml'] ?? new Uint8Array());
    expect(xml).toContain('Sample Agreement');
    expect(xml).toContain('Łódź 株式会社 &amp; &lt;Co&gt;');
    expect(xml).toContain('1 Harbour Road');
    expect(xml).toContain('Sam Lee');
    expect(xml).toContain('Signature page');
    expect(xml).toContain('Name and title');
  });

  const paper = async (...size: [] | [Parameters<typeof agreementToDocx>[1]]) => {
    const files = unzipSync(await agreementToDocx(sample(), ...size));
    const xml = strFromU8(files['word/document.xml'] ?? new Uint8Array());
    const footer = Object.entries(files)
      .filter(([name]) => /^word\/footer\d*\.xml$/.test(name))
      .map(([, bytes]) => strFromU8(bytes))
      .join('');
    return {
      width: Number(/<w:pgSz[^>]*w:w="(\d+)"/.exec(xml)?.[1]),
      height: Number(/<w:pgSz[^>]*w:h="(\d+)"/.exec(xml)?.[1]),
      margins: /<w:pgMar[^>]*>/.exec(xml)?.[0] ?? '',
      tab: Number(/<w:tab w:val="right"[^>]*w:pos="(\d+)"/.exec(footer)?.[1]),
    };
  };

  it('lays the Word file out on US Letter unless another size is chosen', async () => {
    // Twips: 20 to the point, 1440 to the inch. docx alone would write A4.
    expect(await paper()).toMatchObject({ width: 12240, height: 15840 });
    for (const [size, width, height] of [
      ['letter', 12240, 15840],
      ['a4', 11906, 16838],
      ['legal', 12240, 20160],
    ] as const) {
      const page = await paper(size);
      expect(page).toMatchObject({ width, height });
      for (const side of ['top', 'right', 'bottom', 'left']) {
        expect(page.margins).toContain(`w:${side}="1440"`);
      }
      // The page number sits at the right margin of this paper, not of A4.
      expect(page.tab).toBe(width - 2 * 1440);
    }
  });
});
