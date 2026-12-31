import { drawQr, type QrMatrix } from '@/engines/qr-matrix';
import { code } from '@/lib/strings';
import type { LabelLayout } from './layout';
import { fitText } from './logic';
import type { Options } from './options';
import type { Raster } from './size';
import { s } from './strings';

export const INK = '#111111';
const SOFT = '#555555';
const FONT = 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, monospace';

/** One line of text. `gap` is the distance in units from the baseline above to this one. */
type Row = { text: string; font: string; color: string; gap: number };

/** Paints the label: a white ground, the code and as much text as the layout has room for. */
export function drawLabel(
  context: CanvasRenderingContext2D,
  values: Options,
  matrix: QrMatrix,
  layout: LabelLayout,
  { width, height }: Raster,
): void {
  const { unit, textWidth, textCentre, level } = layout;
  context.fillStyle = '#ffffff';
  context.fillRect(0, 0, width, height);
  drawQr(context, matrix, { x: layout.codeX, y: layout.codeY, cell: layout.cell, color: INK });
  if (level === 'codeOnly') return;

  context.textAlign = 'center';
  context.textBaseline = 'alphabetic';
  const font = (weight: number, size: number, family = FONT) =>
    code`${weight} ${size * unit}px ${family}`;
  const rows: Row[] = [];
  const fitted = (text: string, sizes: number[], weight: number, color: string, family = FONT) => {
    const { size, lines } = fitText(text, textWidth, sizes, (part, at) => {
      context.font = font(weight, at, family);
      return context.measureText(part).width;
    });
    return lines.map((line, index) => ({
      text: line,
      font: font(weight, size, family),
      color,
      gap: index === 0 ? 58 : size * 1.2,
    }));
  };
  const block = (label: string, value: string, family: string) => {
    rows.push({ text: label, font: font(500, 30), color: SOFT, gap: rows.length === 0 ? 0 : 90 });
    rows.push(...fitted(value, [52, 44, 36, 30], 600, INK, family));
  };
  block(s.cardNetwork, values.ssid, FONT);
  if (values.security === 'nopass') {
    rows.push({ text: s.cardOpen, font: font(600, 40), color: INK, gap: 90 });
  } else if (values.showPassword) {
    block(s.cardPassword, values.password, MONO);
  }

  const title: Row = { text: s.cardTitle, font: font(700, 72), color: INK, gap: 0 };
  const hint = fitted(s.cardScan, [28, 24, 20], 400, SOFT);
  const put = (row: Row, y: number) => {
    context.font = row.font;
    context.fillStyle = row.color;
    context.fillText(row.text, textCentre, y);
  };

  let y = layout.textTop;
  if (layout.arrangement === 'beside') {
    if (level === 'full') {
      if (rows[0]) rows[0].gap = 80;
      rows.unshift(title);
      if (hint[0]) hint[0].gap = 80;
      rows.push(...hint);
    }
    // Centred on the code: from the top of the first line's capitals to the last baseline.
    const capital = (level === 'full' ? 52 : 22) * unit;
    const drop = rows.reduce((sum, row) => sum + row.gap, 0) * unit;
    y = (height - capital - drop) / 2 + capital;
  } else if (level === 'full') {
    put(title, layout.titleY);
    hint.forEach((row, index) =>
      put(row, layout.textTop + (320 + (index - hint.length + 1) * 30) * unit),
    );
  }
  for (const row of rows) {
    y += row.gap * unit;
    put(row, y);
  }
}
