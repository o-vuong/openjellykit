import { expect, openTool, savedFile, test, watchPage } from '@e2e/support';

test('fills the document and downloads it as PDF and Word', async ({ page }) => {
  const watch = watchPage(page);
  await openTool(page, 'business/bill-of-sale-generator');
  await page.getByRole('textbox', { name: 'Seller', exact: true }).fill('Ada Byron');
  const preview = page.getByRole('article', { name: 'Bill of sale preview' });
  await expect(preview).toContainText('Ada Byron (the “Seller”)');

  const pdf = await savedFile(page, () =>
    page.getByRole('button', { name: 'Download PDF' }).click(),
  );
  expect(pdf.name).toBe('bill-of-sale.pdf');
  expect(pdf.bytes.subarray(0, 5).toString('latin1')).toBe('%PDF-');

  const word = await savedFile(page, () =>
    page.getByRole('button', { name: 'Download Word (.docx)' }).click(),
  );
  expect(word.name).toBe('bill-of-sale.docx');
  expect(word.bytes.subarray(0, 2).toString('latin1')).toBe('PK');
  watch.assertClean();
});
