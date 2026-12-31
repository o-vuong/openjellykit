import { describe, expect, it } from 'vitest';
import { edgesOf, linesOf, runsFromRecognition, type TextRun } from './index';

const run = (text: string, x0: number, extra: Partial<TextRun> = {}): TextRun => ({
  text,
  x0,
  x1: x0 + text.length * 10,
  top: 10,
  bottom: 30,
  baseline: 26,
  size: 20,
  horizontal: true,
  rtl: false,
  ...extra,
});

describe('linesOf', () => {
  it('parts columns only when asked to', () => {
    const runs = [run('Name', 0), run('Date', 200)];
    expect(linesOf(runs).map((line) => line.text)).toEqual(['Name Date']);
    expect(linesOf(runs, { columns: true }).map((line) => line.text)).toEqual(['Name   Date']);
  });
});

describe('edgesOf', () => {
  it('covers part of a run, all of a whole one, and nothing for an empty stretch', () => {
    const [line] = linesOf([run('MRN 0048', 100)]);
    const [field] = linesOf([run('0048', 100, { x1: 400, whole: true })]);
    if (!line || !field) throw new Error('no line');
    expect(edgesOf(line, 4, 8)).toEqual({ left: 140, right: 180, top: 10, bottom: 30, size: 20 });
    expect(edgesOf(field, 1, 2)).toMatchObject({ left: 100, right: 400 });
    expect(edgesOf(line, 3, 3)).toBeNull();
  });
});

describe('runsFromRecognition', () => {
  const word = (text: unknown, x0: number, y0: number, x1: number, y1: number) => ({
    text,
    bbox: { x0, y0, x1, y1 },
  });
  const data = (...words: unknown[]) => ({ blocks: [{ paragraphs: [{ lines: [{ words }] }] }] });

  it('gives a run a word, in the units asked for, all on one baseline', () => {
    const runs = runsFromRecognition(
      data(word('Jane', 20, 40, 60, 60), word('Roe', 70, 44, 100, 64)),
      2,
    );
    expect(runs.map((r) => [r.text, r.x0, r.x1, r.top, r.bottom, r.baseline])).toEqual([
      ['Jane', 10, 30, 20, 30, 32],
      ['Roe', 35, 50, 22, 32, 32],
    ]);
    expect(linesOf(runs).map((line) => line.text)).toEqual(['Jane Roe']);
  });

  it('skips what has another shape', () => {
    expect(runsFromRecognition(null)).toEqual([]);
    expect(runsFromRecognition({ blocks: 'no' })).toEqual([]);
    expect(
      runsFromRecognition(
        data(word(7, 0, 0, 9, 9), word('x', 5, 5, 5, 9), word(' ', 0, 0, 9, 9), {}),
      ),
    ).toEqual([]);
  });
});
