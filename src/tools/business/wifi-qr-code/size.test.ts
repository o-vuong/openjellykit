import { PDFDocument, PDFName } from 'pdf-lib';
import { describe, expect, it } from 'vitest';
import { labelLayout, MIN_MODULE_MM, moduleMm, type LabelContent } from './layout';
import { labelPdf } from './pdf';
import { rasterFor, shownIn, sideInRange, toMm } from './size';

const INCH = 25.4;
const both: LabelContent = { modules: 29, password: true, open: false };
const at = (widthIn: number, heightIn: number, content = both) => {
  const raster = rasterFor(widthIn * INCH, heightIn * INCH);
  return { raster, layout: labelLayout(content, raster) };
};

describe('units', () => {
  it('converts without binary noise', () => {
    expect(toMm(2.1, 'in')).toBe(53.34);
    expect(toMm(2.125, 'in')).toBe(53.975);
    expect(toMm(50, 'mm')).toBe(50);
    expect(shownIn(50, 'in')).toBe(1.969);
    expect(shownIn(53.975, 'mm')).toBe(53.98);
  });

  it('shows every size typed to a hundredth of an inch unchanged', () => {
    for (let hundredths = 50; hundredths <= 2400; hundredths += 1) {
      const inches = hundredths / 100;
      expect(shownIn(toMm(inches, 'in'), 'in')).toBe(inches);
    }
  });

  it('takes half an inch to two feet, ends included', () => {
    expect(sideInRange(toMm(0.5, 'in'))).toBe(true);
    expect(sideInRange(toMm(24, 'in'))).toBe(true);
    for (const bad of [0, -50, 12.69, 609.61, Number.NaN, Infinity]) {
      expect(sideInRange(bad)).toBe(false);
    }
  });
});

describe('rasterFor', () => {
  it('is within half a pixel of the real size and within an iPhone canvas', () => {
    for (const width of [12.7, 50, 101.6, 215.9, 609.6]) {
      for (const height of [12.7, 62, 142.24, 279.4, 609.6]) {
        const raster = rasterFor(width, height);
        expect(Math.abs((raster.width / raster.dpi) * INCH - width)).toBeLessThan(0.09);
        expect(Math.abs((raster.height / raster.dpi) * INCH - height)).toBeLessThan(0.09);
        expect(raster.width * raster.height).toBeLessThan(16_000_000);
      }
    }
  });
});

describe('labelLayout', () => {
  it('keeps the design of the 4 × 5.6 inch label', () => {
    const { layout, raster } = at(4, 5.6);
    expect(raster).toEqual({ width: 1200, height: 1680, dpi: 300 });
    expect(layout).toMatchObject({ level: 'full', arrangement: 'stacked', unit: 1.2 });
    expect(layout.codeSide / raster.width).toBeGreaterThan(0.68);
  });

  it('puts the text beside the code on a wide label', () => {
    expect(at(7, 4).layout).toMatchObject({ level: 'full', arrangement: 'beside' });
    expect(at(3.5, 2).layout.arrangement).toBe('beside');
  });

  it('leaves out text that would be too small to read', () => {
    expect(at(2, 2).layout.level).toBe('compact');
    expect(at(1, 1).layout.level).toBe('codeOnly');
  });

  it('keeps the code, its quiet border and the text on the label at every size and shape', () => {
    const contents: LabelContent[] = [
      both,
      { modules: 25, password: false, open: true },
      { modules: 25, password: false, open: false },
      { modules: 65, password: true, open: false },
    ];
    for (const content of contents) {
      for (const width of [0.5, 1, 2, 3.5, 4, 8.5, 24]) {
        for (const height of [0.5, 1, 2, 3, 5.6, 11, 24]) {
          const { layout, raster } = at(width, height, content);
          const quiet = layout.cell * 4 - 1;
          expect(layout.cell).toBeGreaterThanOrEqual(1);
          expect(layout.codeX).toBeGreaterThanOrEqual(quiet);
          expect(layout.codeY).toBeGreaterThanOrEqual(quiet);
          expect(layout.codeX + layout.codeSide + quiet).toBeLessThanOrEqual(raster.width);
          expect(layout.codeY + layout.codeSide).toBeLessThanOrEqual(raster.height);
          expect(layout.textCentre + layout.textWidth / 2).toBeLessThanOrEqual(raster.width);
          if (layout.level === 'codeOnly') continue;
          expect(moduleMm(layout, raster)).toBeGreaterThanOrEqual(MIN_MODULE_MM);
          if (layout.arrangement === 'beside') {
            expect(layout.textCentre - layout.textWidth / 2).toBeGreaterThanOrEqual(
              layout.codeX + layout.codeSide + quiet,
            );
          }
        }
      }
    }
  });
});

describe('labelPdf', () => {
  it('writes one page of exactly the label size', async () => {
    const png = Uint8Array.from(
      atob(
        'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
      ),
      (character) => character.charCodeAt(0),
    );
    const pdf = await PDFDocument.load(await labelPdf(png, 62, 101.6));
    expect(pdf.getPageCount()).toBe(1);
    const { width, height } = pdf.getPage(0).getSize();
    expect(width).toBeCloseTo((62 / 25.4) * 72, 3);
    expect(height).toBeCloseTo(288, 6);
    expect(pdf.getPage(0).node.Resources()?.has(PDFName.of('XObject'))).toBe(true);
  });
});
