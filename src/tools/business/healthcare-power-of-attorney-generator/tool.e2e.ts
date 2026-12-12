import { expect, openTool, savedFile, test, watchPage } from '@e2e/support';

test('fills the document and downloads it as PDF and Word', async ({ page }) => {
  const watch = watchPage(page);
  await openTool(page, 'business/healthcare-power-of-attorney-generator');
  await page
    .getByRole('textbox', { name: 'Your name (the principal)', exact: true })
    .fill('Ada Byron');
  const preview = page.getByRole('article', { name: 'Health care power of attorney preview' });
  await expect(preview).toContainText('I, Ada Byron (the “Principal”)');

  const pdf = await savedFile(page, () =>
    page.getByRole('button', { name: 'Download PDF' }).click(),
  );
  expect(pdf.name).toBe('health-care-power-of-attorney.pdf');
  expect(pdf.bytes.subarray(0, 5).toString('latin1')).toBe('%PDF-');

  const word = await savedFile(page, () =>
    page.getByRole('button', { name: 'Download Word (.docx)' }).click(),
  );
  expect(word.name).toBe('health-care-power-of-attorney.docx');
  expect(word.bytes.subarray(0, 2).toString('latin1')).toBe('PK');
  watch.assertClean();
});
