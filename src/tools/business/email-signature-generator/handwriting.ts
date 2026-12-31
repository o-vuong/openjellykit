import {
  decodeBitmap,
  drawSmooth,
  encodeCanvas,
  hasTransparency,
  releaseCanvas,
} from '@/engines/image-canvas';
import { context2d, createCanvas } from '@/lib/files';
import { code } from '@/lib/strings';
import { fitWithin, inkPng, keepInk, OUTPUT_HEIGHT, OUTPUT_WIDTH, WORK_SIDE } from './ink';

/** A picture of a handwritten signature, small enough to travel inside an email signature. */
export type Handwriting = {
  /** The whole picture as a data: address. */
  src: string;
  width: number;
  height: number;
  /** The same picture as a file, to save. */
  blob: Blob;
};

function dataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error ?? new Error(code`FileReader`));
    reader.readAsDataURL(blob);
  });
}

/** Reads a photo, scan or PNG of a signature. `clearPaper` keeps only the ink, trimmed. */
export async function readHandwriting(file: File, clearPaper: boolean): Promise<Handwriting> {
  const bitmap = await decodeBitmap(file);
  const work = fitWithin(bitmap, WORK_SIDE, WORK_SIDE);
  const canvas = createCanvas(work.width, work.height);
  try {
    const context = context2d(canvas);
    drawSmooth(context, bitmap, 0, 0, work.width, work.height);
    let box = { x: 0, y: 0, ...work };
    if (clearPaper) {
      const pixels = context.getImageData(0, 0, work.width, work.height);
      box = keepInk(pixels.data, work.width, work.height);
      context.putImageData(pixels, 0, 0);
    }
    const size = fitWithin(box, OUTPUT_WIDTH, OUTPUT_HEIGHT);
    const out = createCanvas(size.width, size.height);
    try {
      const target = context2d(out);
      const scale = size.width / box.width;
      drawSmooth(
        target,
        canvas,
        -box.x * scale,
        -box.y * scale,
        work.width * scale,
        work.height * scale,
      );
      let blob: Blob;
      if (clearPaper) {
        const pixels = target.getImageData(0, 0, size.width, size.height);
        blob = new Blob([await inkPng(pixels.data, size)], { type: 'image/png' });
      } else {
        const type = hasTransparency(out) ? 'image/png' : 'image/jpeg';
        blob = await encodeCanvas(out, { type, quality: 80 });
      }
      return { src: await dataUrl(blob), ...size, blob };
    } finally {
      releaseCanvas(out);
    }
  } finally {
    bitmap.close();
    releaseCanvas(canvas);
  }
}
