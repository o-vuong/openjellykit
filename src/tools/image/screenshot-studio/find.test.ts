import { describe, expect, it } from 'vitest';
import type { PlacedRun } from '@/engines/placed-text';
import { detailRects, hideRects } from './find';

const word = (text: string, x0: number, bottom = 60): PlacedRun => ({
  text,
  x0,
  x1: x0 + text.length * 10,
  top: bottom - 20,
  bottom,
  baseline: bottom,
  size: 20,
  horizontal: true,
  rtl: false,
});
const bounds = { width: 400, height: 200 };

// Every person and number here is made up.
describe('detailRects', () => {
  it('covers a detail with room around it, in whole pixels of the screenshot', () => {
    const { rects } = detailRects(
      [word('Email', 0), word('jo@example.com', 60)],
      'personal',
      bounds,
    );
    expect(rects).toEqual([{ x: 56, y: 36, width: 148, height: 28 }]);
  });

  it('stays inside the picture', () => {
    const { rects } = detailRects([word('jo@example.com', 0, 20)], 'personal', {
      width: 140,
      height: 20,
    });
    expect(rects).toEqual([{ x: 0, y: 0, width: 140, height: 20 }]);
  });

  it('looks for dates only when asked for health identifiers, and names what it left', () => {
    const runs = [word('Seen', 0), word('11/02/2026', 50), word('code', 160), word('58213', 210)];
    expect(detailRects(runs, 'personal', bounds, 2026)).toEqual({ rects: [], left: ['58213'] });
    expect(detailRects(runs, 'health', bounds, 2026).rects).toHaveLength(1);
  });
});

describe('hideRects', () => {
  it('adds areas after the marks there are, but not over one already hidden', () => {
    const inside = { x: 10, y: 10, width: 20, height: 10 };
    const other = { x: 100, y: 10, width: 20, height: 10 };
    const marks = [{ id: 4, kind: 'redact' as const, rect: { x: 0, y: 0, width: 50, height: 50 } }];
    expect(hideRects(marks, [inside, other])).toEqual([
      ...marks,
      { id: 5, kind: 'redact', rect: other },
    ]);
  });
});
