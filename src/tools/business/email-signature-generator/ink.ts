import { crc32 } from '@/engines/image-density';
import { ToolError } from '@/lib/errors';
import { code } from '@/lib/strings';
import { s } from './strings';

/**
 * Turns a photo or scan of a handwritten signature into ink on nothing. Pure, on RGBA bytes.
 *
 * Email needs a very small file, because Gmail counts an embedded picture against its limit for
 * the whole signature. So the ink becomes one color in a few steps of opacity, which a PNG packs
 * into two or three kilobytes, where the grain of a photo would take fifty.
 */

/** Longest side the ink is looked for at. */
export const WORK_SIDE = 1400;
/** The picture that goes in the signature: about twice the size it is usually shown at. */
export const OUTPUT_WIDTH = 360;
export const OUTPUT_HEIGHT = 160;
/** How much darker than the paper around it a pixel must be to count as ink. */
const DARKER = 0.15;
const OPACITY_STEPS = 3;

export type Size = { width: number; height: number };
export type Box = Size & { x: number; y: number };

/** The same shape within a width and a height, never enlarged. */
export function fitWithin(size: Size, width: number, height: number): Size {
  const scale = Math.min(1, width / size.width, height / size.height);
  return {
    width: Math.max(1, Math.round(size.width * scale)),
    height: Math.max(1, Math.round(size.height * scale)),
  };
}

/** Sums of everything above and to the left, so the sum of any rectangle takes four reads. */
function areaSums(values: Uint8Array, width: number, height: number) {
  const stride = width + 1;
  const sums = new Uint32Array(stride * (height + 1));
  for (let y = 0; y < height; y += 1) {
    let row = 0;
    for (let x = 0; x < width; x += 1) {
      row += values[y * width + x]!;
      sums[(y + 1) * stride + x + 1] = sums[y * stride + x + 1]! + row;
    }
  }
  /** The mean of the square reaching `radius` each way, cut to the picture. */
  return (x: number, y: number, radius: number): number => {
    const left = Math.max(0, x - radius);
    const right = Math.min(width, x + radius + 1);
    const top = Math.max(0, y - radius);
    const bottom = Math.min(height, y + radius + 1);
    const total =
      sums[bottom * stride + right]! -
      sums[top * stride + right]! -
      sums[bottom * stride + left]! +
      sums[top * stride + left]!;
    return total / ((right - left) * (bottom - top));
  };
}

/**
 * Clears everything but the ink, in place, paints the ink its own average color and returns the
 * box around it. Each pixel is compared with the mean of its surroundings, not with one level, so
 * a shadow across the paper stays paper. Transparent areas count as white.
 */
export function keepInk(data: Uint8ClampedArray, width: number, height: number): Box {
  const count = width * height;
  const light = new Uint8Array(count);
  for (let i = 0; i < count; i += 1) {
    const at = i * 4;
    const luma = 0.299 * data[at]! + 0.587 * data[at + 1]! + 0.114 * data[at + 2]!;
    const alpha = data[at + 3]! / 255;
    light[i] = Math.round(luma * alpha + 255 * (1 - alpha));
  }
  const around = areaSums(light, width, height);
  const reach = Math.max(7, Math.round(Math.min(width, height) / 8));
  const ink = new Uint8Array(count);
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const threshold = around(x, y, reach) * (1 - DARKER);
      const value = light[y * width + x]!;
      // Solid once a quarter darker than the threshold; partly see-through before, for smooth edges.
      if (value < threshold)
        ink[y * width + x] = Math.min(255, Math.round(((threshold - value) * 1020) / threshold));
    }
  }

  // Dust and paper grain are dots alone in their surroundings; a stroke is not.
  const density = areaSums(ink, width, height);
  const near = Math.max(2, Math.round(Math.max(width, height) / 140));
  const box = { left: width, top: height, right: -1, bottom: -1 };
  const total = [0, 0, 0];
  let weight = 0;
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const i = y * width + x;
      if (!ink[i]) continue;
      if (density(x, y, near) < 255 * 0.06) {
        ink[i] = 0;
        continue;
      }
      box.left = Math.min(box.left, x);
      box.right = Math.max(box.right, x);
      box.top = Math.min(box.top, y);
      box.bottom = Math.max(box.bottom, y);
      if (ink[i]! < 200) continue;
      for (let c = 0; c < 3; c += 1) total[c] = total[c]! + data[i * 4 + c]!;
      weight += 1;
    }
  }
  if (box.right < 0 || weight === 0) throw new ToolError(s.noInk, { detail: s.noInkDetail });

  const color = total.map((sum) => Math.round(sum / weight));
  for (let i = 0; i < count; i += 1) data.set([...color, ink[i]!], i * 4);
  return {
    x: box.left,
    y: box.top,
    width: box.right - box.left + 1,
    height: box.bottom - box.top + 1,
  };
}

/**
 * The ink as a PNG of one color in a few steps of opacity: a palette with two bits to a pixel. The
 * browser's own encoder writes four bytes to a pixel, which comes out several times larger.
 */
export async function inkPng(
  data: Uint8ClampedArray,
  { width, height }: Size,
): Promise<Uint8Array<ArrayBuffer>> {
  let solid = 0;
  for (let at = 0; at < data.length; at += 4) if (data[at + 3]! > data[solid + 3]!) solid = at;
  const stride = Math.ceil(width / 4) + 1;
  // Each row starts with a filter byte, left at 0 for none.
  const rows = new Uint8Array(stride * height);
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const step = Math.round((data[(y * width + x) * 4 + 3]! / 255) * OPACITY_STEPS);
      rows[y * stride + 1 + (x >> 2)]! |= step << (6 - (x & 3) * 2);
    }
  }
  const { zlibSync } = await import('fflate');
  const steps = Array.from({ length: OPACITY_STEPS + 1 }, (_, step) => step);
  const header = new Uint8Array([0, 0, 0, 0, 0, 0, 0, 0, 2, 3, 0, 0, 0]);
  const view = new DataView(header.buffer);
  view.setUint32(0, width);
  view.setUint32(4, height);
  const parts = [
    Uint8Array.of(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a),
    chunk(code`IHDR`, header),
    chunk(code`PLTE`, Uint8Array.from(steps.flatMap(() => [...data.subarray(solid, solid + 3)]))),
    chunk(code`tRNS`, Uint8Array.from(steps.map((step) => (step / OPACITY_STEPS) * 255))),
    chunk(code`IDAT`, zlibSync(rows, { level: 9 })),
    chunk(code`IEND`, new Uint8Array(0)),
  ];
  const file = new Uint8Array(parts.reduce((sum, part) => sum + part.length, 0));
  let at = 0;
  for (const part of parts) {
    file.set(part, at);
    at += part.length;
  }
  return file;
}

/** One block of a PNG: its length, its name, its bytes and a checksum over the last two. */
function chunk(name: string, body: Uint8Array): Uint8Array {
  const bytes = new Uint8Array(body.length + 12);
  const view = new DataView(bytes.buffer);
  view.setUint32(0, body.length);
  for (let i = 0; i < 4; i += 1) bytes[4 + i] = name.charCodeAt(i);
  bytes.set(body, 8);
  view.setUint32(body.length + 8, crc32(bytes, 4, body.length + 8));
  return bytes;
}
