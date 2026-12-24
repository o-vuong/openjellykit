import { expect, expectAccessible, openTool, test, watchPage } from '@e2e/support';

// Every person, number and address here is made up.
const NOTE =
  'Patient: Jane Kowalczyk, DOB 03/14/1961, MRN 00482913, SSN 412-55-9083. Seen 11/02/2026 in Springfield, IL 62704.';

test('hides health record identifiers, asks for a review and claims nothing more', async ({
  page,
}) => {
  const watch = watchPage(page);
  await openTool(page, 'security/text-redactor');
  await page.locator('[data-tool] select').first().selectOption('health');
  const input = page.locator('[data-tool] textarea:not([readonly]):not([maxlength])').first();
  await input.fill(NOTE);
  const output = page.locator('[data-tool] textarea[readonly]');
  await expect(output).not.toHaveValue(/Kowalczyk/);
  const value = await output.inputValue();
  for (const secret of [
    'Jane',
    '1961',
    '00482913',
    '412-55',
    '9083',
    '11/02',
    'Springfield',
    '62704',
  ])
    expect(value).not.toContain(secret);
  await expect(page.locator('[data-tool]')).toContainText('not de-identified under HIPAA until');

  // What is pasted here may not be handed to a spelling service, kept, or put in the address.
  await expect(input).toHaveAttribute('spellcheck', 'false');
  expect(page.url()).not.toContain('Kowalczyk');
  const kept = await page.evaluate(() => JSON.stringify({ ...localStorage, ...sessionStorage }));
  expect(kept).not.toContain('Kowalczyk');
  await expectAccessible(page, 'the redactor on health identifiers');
  watch.assertClean();
});
