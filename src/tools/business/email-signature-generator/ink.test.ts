import { unzlibSync } from 'fflate';
import { describe, expect, it } from 'vitest';
import { fitWithin, inkPng, keepInk } from './ink';
import { s } from './strings';

type Color = [number, number, number, number];

function picture(width: number, height: number, paint: (x: number, y: number) => Color) {
  const data = new Uint8ClampedArray(width * height * 4);
  for (let y = 0; y < height; y += 1)
    for (let x = 0; x < width; x += 1) data.set(paint(x, y), (y * width + x) * 4);
  return data;
}

const at = (data: Uint8ClampedArray, width: number, x: number, y: number) => [
  ...data.subarray((y * width + x) * 4, (y * width + x) * 4 + 4),
];
/** A blue stroke 80 × 6 at (60, 57). */
const inStroke = (x: number, y: number) => x >= 60 && x < 140 && y >= 57 && y < 63;

describe('keepInk', () => {
  it('finds the stroke on paper with a shadow across it and clears the rest', () => {
    const data = picture(200, 120, (x, y) => {
      const paper = 245 - x * 0.6;
      return inStroke(x, y) ? [20, 30, 90, 255] : [paper, paper, paper - 8, 255];
    });
    expect(keepInk(data, 200, 120)).toEqual({ x: 60, y: 57, width: 80, height: 6 });
    expect(at(data, 200, 100, 60)).toEqual([20, 30, 90, 255]);
    for (const x of [5, 100, 195]) expect(at(data, 200, x, 10)[3]).toBe(0);
  });

  it('ignores a speck of dust far from the stroke', () => {
    const data = picture(700, 300, (x, y) =>
      (x >= 200 && x < 500 && y >= 140 && y < 150) || (x === 20 && y === 20)
        ? [10, 10, 10, 255]
        : [240, 240, 240, 255],
    );
    expect(keepInk(data, 700, 300)).toEqual({ x: 200, y: 140, width: 300, height: 10 });
  });

  it('takes a signature that already has a clear background', () => {
    const data = picture(200, 120, (x, y) => (inStroke(x, y) ? [0, 0, 0, 255] : [0, 0, 0, 0]));
    expect(keepInk(data, 200, 120)).toEqual({ x: 60, y: 57, width: 80, height: 6 });
  });

  it('says so when there is no ink', () => {
    const data = picture(60, 40, () => [250, 250, 250, 255]);
    expect(() => keepInk(data, 60, 40)).toThrow(s.noInk);
  });
});

describe('inkPng', () => {
  it('writes a small PNG of one color in four steps of opacity', async () => {
    const data = picture(6, 1, (x) => [20, 30, 90, [0, 90, 170, 255, 255, 0][x]!]);
    const png = await inkPng(data, { width: 6, height: 1 });
    expect([...png.subarray(1, 4)].map((byte) => String.fromCharCode(byte)).join('')).toBe('PNG');
    const bytes = new TextDecoder('latin1').decode(png);
    const body = (name: string, length: number) => {
      const start = bytes.indexOf(name) + 4;
      return [...png.subarray(start, start + length)];
    };
    expect(body('IHDR', 13)).toEqual([0, 0, 0, 6, 0, 0, 0, 1, 2, 3, 0, 0, 0]);
    expect(body('PLTE', 3)).toEqual([20, 30, 90]);
    expect(body('tRNS', 4)).toEqual([0, 85, 170, 255]);
    const start = bytes.indexOf('IDAT');
    const length = new DataView(png.buffer).getUint32(start - 4);
    const rows = unzlibSync(png.subarray(start + 4, start + 4 + length));
    expect([...rows]).toEqual([0, 0b00_01_10_11, 0b11_00_00_00]);
  });
});

describe('fitWithin', () => {
  it('keeps the shape and never enlarges', () => {
    expect(fitWithin({ width: 1200, height: 300 }, 360, 160)).toEqual({ width: 360, height: 90 });
    expect(fitWithin({ width: 300, height: 600 }, 360, 160)).toEqual({ width: 80, height: 160 });
    expect(fitWithin({ width: 90, height: 40 }, 360, 160)).toEqual({ width: 90, height: 40 });
  });
});
