import { expect, openTool, savedFile, test, watchPage } from '@e2e/support';

test('fills the document and downloads it as PDF and Word', async ({ page }) => {
  const watch = watchPage(page);
  await openTool(page, 'business/contract-amendment-generator');
  await page.getByRole('textbox', { name: 'First party', exact: true }).fill('Northwind Ltd');
  const preview = page.getByRole('article', { name: 'Agreement preview' });
  await expect(preview).toContainText('between Northwind Ltd and');

  const pdf = await savedFile(page, () =>
    page.getByRole('button', { name: 'Download PDF' }).click(),
  );
  expect(pdf.name).toBe('contract-amendment.pdf');
  expect(pdf.bytes.subarray(0, 5).toString('latin1')).toBe('%PDF-');

  const word = await savedFile(page, () =>
    page.getByRole('button', { name: 'Download Word (.docx)' }).click(),
  );
  expect(word.name).toBe('contract-amendment.docx');
  expect(word.bytes.subarray(0, 2).toString('latin1')).toBe('PK');
  watch.assertClean();
});
