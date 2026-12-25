/** Words read from a picture of a page, with their places, by the site's own copy of Tesseract. */
import type { PlacedRun } from '@/engines/pdf-text';
import { abortError } from '@/lib/errors';
import { canvasToBlob, readBytes } from '@/lib/files';
import type { OcrWorker } from '@/lib/vendor/tesseract';

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;
const list = (value: unknown): unknown[] => (Array.isArray(value) ? value : []);

/** Most words taken from one picture. */
const MOST_WORDS = 20_000;

/**
 * The words the recogniser found as runs, one a word, in units of `scale` pixels. Its answer is
 * read piece by piece and anything of another shape is skipped.
 */
export function runsFromRecognition(data: unknown, scale = 1): PlacedRun[] {
  const runs: PlacedRun[] = [];
  const lines = list(isObject(data) ? data.blocks : null)
    .flatMap((block) => list(isObject(block) ? block.paragraphs : null))
    .flatMap((paragraph) => list(isObject(paragraph) ? paragraph.lines : null));
  for (const line of lines) {
    const words = list(isObject(line) ? line.words : null).flatMap((word) => {
      if (!isObject(word) || typeof word.text !== 'string' || !isObject(word.bbox)) return [];
      const text = word.text.replace(/[\p{Cc}\p{Cf}]/gu, '').trim();
      const { x0, y0, x1, y1 } = word.bbox;
      const sound = [x0, y0, x1, y1].every((n) => typeof n === 'number' && Number.isFinite(n));
      if (text === '' || !sound) return [];
      const box = { x0: Number(x0), y0: Number(y0), x1: Number(x1), y1: Number(y1) };
      return box.x1 > box.x0 && box.y1 > box.y0 ? [{ text, ...box }] : [];
    });
    if (words.length === 0) continue;
    // All words of a line share its middle, so a scan that is a little askew keeps its lines.
    const top = Math.min(...words.map((word) => word.y0));
    const bottom = Math.max(...words.map((word) => word.y1));
    for (const word of words) {
      if (runs.length >= MOST_WORDS) return runs;
      runs.push({
        text: word.text,
        x0: word.x0 / scale,
        x1: word.x1 / scale,
        top: word.y0 / scale,
        bottom: word.y1 / scale,
        baseline: bottom / scale,
        size: Math.min(bottom - top, 1.6 * (word.y1 - word.y0)) / scale,
        horizontal: true,
        rtl: false,
      });
    }
  }
  return runs;
}

export type PictureReader = {
  /** Reads one picture. `scale` is how many of its pixels make one unit of the result. */
  read: (canvas: HTMLCanvasElement, scale?: number) => Promise<PlacedRun[]>;
  close: () => void;
};

/**
 * Starts the recogniser. The picture stays on the device: the engine and its English model are
 * fetched from this site the first time and run in a worker. Aborting stops it mid-picture.
 */
export async function createPictureReader(
  signal: AbortSignal,
  onProgress?: (fraction: number, label: string) => void,
): Promise<PictureReader> {
  signal.throwIfAborted();
  const { createOcrWorker } = await import('@/lib/vendor/tesseract');
  const worker: OcrWorker = await createOcrWorker({ onProgress });
  let closed = false;
  const close = () => {
    if (closed) return;
    closed = true;
    signal.removeEventListener('abort', close);
    void worker.terminate();
  };
  if (signal.aborted) {
    close();
    throw abortError();
  }
  signal.addEventListener('abort', close, { once: true });
  return {
    close,
    async read(canvas, scale = 1) {
      const image = await readBytes(await canvasToBlob(canvas, 'image/png'));
      signal.throwIfAborted();
      // A stopped engine never answers, so the signal has to.
      const stopped = new Promise<never>((_resolve, reject) => {
        signal.addEventListener('abort', () => reject(abortError()), { once: true });
      });
      const { data } = await Promise.race([
        worker.recognize(image as Buffer, {}, { blocks: true, text: false }),
        stopped,
      ]);
      return runsFromRecognition(data, scale);
    },
  };
}
