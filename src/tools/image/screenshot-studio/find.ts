/*
 * Finding personal details in the screenshot: its text is read on the device, and what the shared
 * detector recognises gets a hidden area. Fetched when asked for: nobody else pays for it.
 */

import { maxCanvasPixels, releaseCanvas } from '@/engines/image-canvas';
import { detectPlaced, HEALTH_KINDS, PERSONAL_KINDS } from '@/engines/personal-details';
import { createPictureReader, type PlacedRun } from '@/engines/placed-text';
import { ToolError } from '@/lib/errors';
import type { DetailKind, Marks, Rect, Size } from './logic';
import { nextId } from './marks';
import { s } from './strings';

/** Room around a found word, as a part of its height: the recogniser cuts close to the letters. */
const PAD = 0.2;

/** Whole-pixel areas over every detail in the words read from a screenshot. */
export function detailRects(
  runs: readonly PlacedRun[],
  kind: DetailKind,
  bounds: Size,
  year?: number,
): { rects: Rect[]; left: string[] } {
  const kinds = kind === 'health' ? HEALTH_KINDS : PERSONAL_KINDS;
  const { details, left } = detectPlaced([runs], { kinds, year });
  const rects = details.flatMap(({ edges }) => {
    const pad = Math.max(2, PAD * edges.size);
    const x = Math.max(0, Math.floor(edges.left - pad));
    const y = Math.max(0, Math.floor(edges.top - pad));
    const width = Math.min(bounds.width, Math.ceil(edges.right + pad)) - x;
    const height = Math.min(bounds.height, Math.ceil(edges.bottom + pad)) - y;
    return width > 0 && height > 0 ? [{ x, y, width, height }] : [];
  });
  return { rects, left };
}

/** The marks with a hidden area for each rectangle that none of them covers already. */
export function hideRects(marks: Marks, rects: readonly Rect[]): Marks {
  const covered = (rect: Rect) =>
    marks.some(
      (mark) =>
        mark.kind === 'redact' &&
        mark.rect.x <= rect.x &&
        mark.rect.y <= rect.y &&
        mark.rect.x + mark.rect.width >= rect.x + rect.width &&
        mark.rect.y + mark.rect.height >= rect.y + rect.height,
    );
  const first = nextId(marks);
  const fresh = rects.filter((rect) => !covered(rect));
  return [
    ...marks,
    ...fresh.map((rect, index) => ({ id: first + index, kind: 'redact' as const, rect })),
  ];
}

/** Reads the screenshot and says where its details are. `words` is how many words were read. */
export async function findDetails(
  bitmap: ImageBitmap,
  kind: DetailKind,
  signal: AbortSignal,
  onLabel: (label: string) => void,
): Promise<{ rects: Rect[]; left: string[]; words: number }> {
  const reader = await createPictureReader(signal, (_part, label) => {
    if (label && !signal.aborted) onLabel(label);
  });
  const canvas = document.createElement('canvas');
  try {
    onLabel(s.readingPicture);
    // Text on a screen is small for a recogniser trained on print, so it is read at twice the size
    // where the browser can draw that.
    const pixels = bitmap.width * bitmap.height;
    const scale = bitmap.width <= 3000 && pixels * 4 <= maxCanvasPixels() ? 2 : 1;
    canvas.width = bitmap.width * scale;
    canvas.height = bitmap.height * scale;
    const context = canvas.getContext('2d');
    if (!context) throw new ToolError(s.noDrawing);
    context.fillStyle = '#ffffff';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.imageSmoothingQuality = 'high';
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const runs = await reader.read(canvas, scale);
    return { ...detailRects(runs, kind, bitmap), words: runs.length };
  } finally {
    reader.close();
    releaseCanvas(canvas);
  }
}
