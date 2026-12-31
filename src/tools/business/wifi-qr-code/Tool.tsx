'use client';

import { drawQr, layoutQr, qrToSvg, type QrMatrix } from '@/engines/qr-matrix';
import { ToolError } from '@/lib/errors';
import { bytesToBlob, canvasToBlob, releaseCanvas } from '@/lib/files';
import { VisualShell } from '@/shells';
import { Notice } from '@/ui';
import { drawLabel, INK } from './draw';
import { labelLayout, MIN_MODULE_MM, moduleMm } from './layout';
import { networkMatrix } from './logic';
import { fields, type Options } from './options';
import { labelPdf } from './pdf';
import { rasterFor, shownIn, sideInRange } from './size';
import { SizeFields } from './SizeFields';
import { s } from './strings';

const matrixOf = (values: Options): QrMatrix => networkMatrix(values, values.errorCorrection);

/** The code, or null while the details cannot make one. The preview says why. */
function matrixOrNull(values: Options): QrMatrix | null {
  try {
    return matrixOf(values);
  } catch {
    return null;
  }
}

const sizeInRange = (values: Options) => sideInRange(values.width) && sideInRange(values.height);

/** Everything about how a label prints, or an error in words where it cannot. */
function planLabel(values: Options, matrix: QrMatrix) {
  if (!sizeInRange(values)) throw new ToolError(s.sizeRange);
  const raster = rasterFor(values.width, values.height);
  const open = values.security === 'nopass';
  const layout = labelLayout(
    { modules: matrix.size, password: values.showPassword && !open, open },
    raster,
  );
  return { raster, layout };
}

function paintLabel(context: CanvasRenderingContext2D, values: Options): void {
  const matrix = matrixOf(values);
  const { raster, layout } = planLabel(values, matrix);
  drawLabel(context, values, matrix, layout, raster);
}

async function buildPdf(values: Options): Promise<Blob> {
  const { width, height } = rasterFor(values.width, values.height);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  try {
    const context = canvas.getContext('2d');
    if (!context) throw new ToolError(s.pdfFailed);
    paintLabel(context, values);
    const png = await canvasToBlob(canvas, 'image/png');
    const bytes = new Uint8Array(await png.arrayBuffer());
    return bytesToBlob(await labelPdf(bytes, values.width, values.height), 'application/pdf');
  } finally {
    releaseCanvas(canvas);
  }
}

/** What the label leaves out or risks at this size, and how to print it true to size. */
function LabelNotes({ values }: { values: Options }) {
  const matrix = matrixOrNull(values);
  if (!matrix || !sizeInRange(values)) return null;
  const { raster, layout } = planLabel(values, matrix);
  const square = moduleMm(layout, raster);
  return (
    <>
      {square < MIN_MODULE_MM ? (
        <Notice tone="warn">{s.codeTooFine(square.toFixed(2))}</Notice>
      ) : null}
      {layout.level === 'codeOnly' ? <Notice tone="warn">{s.textLeftOut}</Notice> : null}
      {layout.level === 'compact' ? <Notice tone="info">{s.titleLeftOut}</Notice> : null}
      <Notice tone="info">{s.printTip}</Notice>
    </>
  );
}

export default function WifiQrCode() {
  return (
    <VisualShell
      fields={fields}
      // The password must never reach the address bar or the browser history.
      persist="none"
      controls={(values, patch) =>
        values.layout === 'label' ? <SizeFields size={values} onChange={patch} /> : null
      }
      canvas={{
        size: (values) => {
          if (values.layout === 'label') {
            return sizeInRange(values)
              ? rasterFor(values.width, values.height)
              : { width: 1, height: 1 };
          }
          const { pixels } = layoutQr(matrixOrNull(values)?.size ?? 21, 4, values.size);
          return { width: pixels, height: pixels };
        },
        dpi: (values) =>
          values.layout === 'label' ? rasterFor(values.width, values.height).dpi : undefined,
        filename: (values) => (values.layout === 'label' ? 'wifi-label' : 'wifi-qr-code'),
        formats: ['png', 'jpeg'],
        alt: (values) => (values.ssid ? s.alt(values.ssid) : s.altEmpty),
        draw: (context, values, { width, height }) => {
          if (values.layout === 'label') {
            paintLabel(context, values);
            return;
          }
          context.fillStyle = '#ffffff';
          context.fillRect(0, 0, width, height);
          const matrix = matrixOf(values);
          const { cell, offset } = layoutQr(matrix.size, 4, values.size);
          drawQr(context, matrix, { x: offset, y: offset, cell, color: INK });
        },
      }}
      headline={(values) =>
        values.layout === 'label'
          ? s.labelReady(
              shownIn(values.width, 'in'),
              shownIn(values.height, 'in'),
              shownIn(values.width, 'mm'),
              shownIn(values.height, 'mm'),
            )
          : s.codeReady
      }
      exports={(values) => [
        ...(values.layout === 'label'
          ? [
              {
                label: s.downloadPdf,
                filename: 'wifi-label.pdf',
                mime: 'application/pdf',
                build: () => buildPdf(values),
              },
            ]
          : []),
        {
          label: s.downloadSvg,
          filename: 'wifi-qr-code.svg',
          mime: 'image/svg+xml',
          build: () => qrToSvg(matrixOf(values), { margin: 4, pixels: values.size }),
        },
      ]}
      footer={(values) => (
        <>
          {values.layout === 'label' ? <LabelNotes values={values} /> : null}
          <Notice tone="info">{s.privacyNote}</Notice>
        </>
      )}
    />
  );
}
