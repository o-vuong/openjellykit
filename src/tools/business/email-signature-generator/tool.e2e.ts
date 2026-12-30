import { expect, openTool, test, watchPage } from '@e2e/support';

test('previews the signature and writes escaped HTML', async ({ page }) => {
  const watch = watchPage(page);
  await openTool(page, 'business/email-signature-generator');
  await page.getByRole('textbox', { name: 'Full name' }).fill('Zoë <Test>');
  const preview = page.getByRole('group', {
    name: 'Preview of the email signature for Zoë <Test>',
  });
  await expect(preview.getByText('Zoë <Test>')).toBeVisible();
  await expect(page.getByText('Zoë &lt;Test&gt;').first()).toBeAttached();
  watch.assertClean();
});

test('fills the form from a pasted signature', async ({ page }) => {
  const watch = watchPage(page);
  await openTool(page, 'business/email-signature-generator');
  await page.getByText('Already have a signature? Edit it here').click();
  await page
    .getByRole('textbox', { name: 'Your signature’s HTML' })
    .fill(
      '<table><tr><td><b>Ada Byron</b><br>Analyst | Engine Works<br><a href="mailto:ada@engine.test">ada@engine.test</a><script>window.pwned = 1</script></td></tr></table>',
    );
  await page.getByRole('button', { name: 'Fill in the form' }).click();
  await expect(page.getByText('Filled in 4 details from your signature.')).toBeVisible();
  await expect(page.getByRole('textbox', { name: 'Full name' })).toHaveValue('Ada Byron');
  await expect(page.getByRole('textbox', { name: 'Company' })).toHaveValue('Engine Works');
  await expect(page.getByRole('textbox', { name: 'Phone' })).toHaveValue('');
  await expect(
    page.getByRole('group', { name: 'Preview of the email signature for Ada Byron' }),
  ).toBeVisible();
  expect(await page.evaluate(() => 'pwned' in window)).toBe(false);
  watch.assertClean();
});

test('changes the template from the gallery and keeps what was typed', async ({ page }) => {
  const watch = watchPage(page);
  await openTool(page, 'business/email-signature-generator');
  await page.getByRole('textbox', { name: 'Full name' }).fill('Ada Byron');
  const templates = page.getByRole('group', { name: 'Template', exact: true });
  await expect(templates.getByRole('radio')).toHaveCount(11);
  await expect(templates.getByRole('radio', { name: 'Photo and divider' })).toBeChecked();
  const preview = page.getByRole('group', {
    name: 'Preview of the email signature for Ada Byron',
  });
  await expect(preview.getByText('AB', { exact: true })).toBeVisible();
  await templates.getByText('Text only').click();
  await expect(templates.getByRole('radio', { name: 'Text only' })).toBeChecked();
  await expect(preview.getByText('Ada Byron')).toBeVisible();
  await expect(preview.getByText('AB', { exact: true })).toHaveCount(0);
  watch.assertClean();
});
