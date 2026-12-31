import { mmToPoints } from './size';

/** A one-page PDF exactly the size of the label, for printing at 100%. */
export async function labelPdf(
  png: Uint8Array,
  widthMm: number,
  heightMm: number,
): Promise<Uint8Array> {
  const { PDFDocument } = await import('pdf-lib');
  const pdf = await PDFDocument.create();
  pdf.setCreator('');
  pdf.setProducer('');
  const image = await pdf.embedPng(png);
  const width = mmToPoints(widthMm);
  const height = mmToPoints(heightMm);
  pdf.addPage([width, height]).drawImage(image, { x: 0, y: 0, width, height });
  return pdf.save();
}
