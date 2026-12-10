import { expect, openTool, savedFile, test, watchPage } from '@e2e/support';

test('fills the document and downloads it as PDF and Word', async ({ page }) => {
  const watch = watchPage(page);
  await openTool(page, 'business/lease-agreement-generator');
  await page.getByRole('textbox', { name: 'Landlord', exact: true }).fill('Northwind Homes');
  const preview = page.getByRole('article', { name: 'Agreement preview' });
  await expect(preview).toContainText('between Northwind Homes (the “Landlord”)');

  const pdf = await savedFile(page, () =>
    page.getByRole('button', { name: 'Download PDF' }).click(),
  );
  expect(pdf.name).toBe('lease-agreement.pdf');
  expect(pdf.bytes.subarray(0, 5).toString('latin1')).toBe('%PDF-');

  const word = await savedFile(page, () =>
    page.getByRole('button', { name: 'Download Word (.docx)' }).click(),
  );
  expect(word.name).toBe('lease-agreement.docx');
  expect(word.bytes.subarray(0, 2).toString('latin1')).toBe('PK');
  watch.assertClean();
});
