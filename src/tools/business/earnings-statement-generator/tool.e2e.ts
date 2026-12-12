import { expect, openTool, savedFile, test, watchPage } from '@e2e/support';

const ID = 'business/earnings-statement-generator';

test('works a statement out as it is typed and builds the PDF', async ({ page }) => {
  const watch = watchPage(page);
  await openTool(page, ID);
  await expect(page.getByText('No earnings yet')).toBeVisible();

  const wages = page.getByRole('group', { name: 'Earnings row 1' });
  await wages.getByLabel('Hours').fill('30');
  await wages.getByLabel('Rate per hour').fill('16.90');

  const statement = page.getByRole('article', { name: 'Earnings statement' });
  await expect(statement.getByRole('row', { name: /Gross pay 30\.00 507\.00/ })).toBeVisible();
  await expect(
    statement.getByRole('row', { name: /Social Security \(6\.2%\) 31\.43/ }),
  ).toBeVisible();
  await expect(statement.getByRole('row', { name: /Medicare \(1\.45%\) 7\.35/ })).toBeVisible();
  await expect(statement.getByRole('row', { name: /Total deductions 38\.78/ })).toBeVisible();
  await expect(page.getByText('Net pay 468.22 USD')).toBeVisible();

  await page.getByRole('group', { name: 'Deduction row 3' }).getByLabel('Percent').fill('1.3');
  await expect(statement.getByRole('row', { name: /Total deductions 45\.37/ })).toBeVisible();
  await expect(page.getByText('Net pay 461.63 USD')).toBeVisible();
  // Names and pay never go into the page address.
  expect(new URL(page.url()).hash).toBe('');

  await page.getByRole('textbox', { name: 'Pay date' }).fill('2026-11-20');
  const pdf = await savedFile(page, () =>
    page.getByRole('button', { name: 'Download PDF' }).click(),
  );
  expect(pdf.name).toBe('earnings-statement-2026-11-20.pdf');
  expect(pdf.bytes.subarray(0, 5).toString('latin1')).toBe('%PDF-');
  watch.assertClean();
});

test('loads the sample with its year-to-date column', async ({ page }) => {
  const watch = watchPage(page);
  await openTool(page, ID);
  await page.getByRole('button', { name: 'Load a sample statement' }).click();
  const statement = page.getByRole('article', { name: 'Earnings statement' });
  await expect(statement.getByText('Northwind Ltd')).toBeVisible();
  await expect(
    statement.getByRole('row', { name: /Gross pay 30\.00 549\.00 6,979\.00/ }),
  ).toBeVisible();
  await expect(page.getByText('Net pay 450.36 USD')).toBeVisible();
  watch.assertClean();
});

test('says which row is wrong, and refuses deductions above gross pay', async ({ page }) => {
  const watch = watchPage(page);
  await openTool(page, ID);
  await page.getByRole('group', { name: 'Earnings row 1' }).getByLabel('Hours').fill('30');
  const problem = page.getByRole('region', { name: 'Statement' }).getByRole('alert');
  await expect(problem).toContainText(
    'Earnings row 1: hours need a rate per hour, or type the amount.',
  );

  await page.getByRole('group', { name: 'Earnings row 1' }).getByLabel('Rate per hour').fill('10');
  const tax = page.getByRole('group', { name: 'Deduction row 4' });
  await tax.getByLabel('Percent').fill('10');
  await tax.getByLabel('Amount').fill('30');
  await expect(problem).toContainText('Deduction row 4: give a percent or an amount, not both.');

  await tax.getByLabel('Percent').fill('');
  await tax.getByLabel('Amount').fill('300');
  await expect(problem).toContainText('Net pay cannot be below zero.');
  await expect(page.getByRole('button', { name: 'Download PDF' })).toHaveCount(0);
  watch.assertClean();
});
