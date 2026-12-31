import { PDFDocument } from 'pdf-lib';
import { expect, openTool, savedFile, test, watchPage } from '@e2e/support';

test('links inches and millimetres and saves a PDF of that size', async ({ page }) => {
  const watch = watchPage(page);
  await openTool(page, 'business/wifi-qr-code');
  const widthIn = page.getByLabel('Width (in)');
  const widthMm = page.getByLabel('Width (mm)');
  const heightIn = page.getByLabel('Height (in)');
  const heightMm = page.getByLabel('Height (mm)');
  await expect(widthIn).toHaveValue('4');
  await expect(heightMm).toHaveValue('142.24');

  await widthIn.fill('3.5');
  await expect(widthMm).toHaveValue('88.9');
  await expect(heightIn).toHaveValue('5.6');

  // What was typed stays as typed, and leaving the field does not convert it back.
  await heightMm.fill('50');
  await expect(heightIn).toHaveValue('1.969');
  await heightIn.focus();
  await heightIn.blur();
  await expect(heightMm).toHaveValue('50');
  await widthIn.fill('3.12345');
  await widthIn.blur();
  await expect(widthIn).toHaveValue('3.12345');
  await widthIn.fill('3.5');

  await expect(page.getByText('Label ready: 3.5 × 1.969 in (88.9 × 50 mm)')).toBeVisible();
  await page.getByRole('button', { name: 'More ways to save' }).click();
  const pdf = await savedFile(page, () =>
    page.getByRole('menuitem', { name: 'Save as PDF at label size' }).click(),
  );
  const { width, height } = (await PDFDocument.load(pdf.bytes)).getPage(0).getSize();
  expect(width).toBeCloseTo(3.5 * 72, 3);
  expect(height).toBeCloseTo((50 / 25.4) * 72, 3);

  await widthIn.fill('0.2');
  await expect(page.getByText(/^Each side of the label can be 0\.5 to 24 inches/)).toBeVisible();
  watch.assertClean();
});
