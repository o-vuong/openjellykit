import { expect, openTool, test, watchPage } from '@e2e/support';

test('fills the policy with the business name', async ({ page }) => {
  const watch = watchPage(page);
  await openTool(page, 'business/terms-of-service-generator');
  await page.getByRole('textbox', { name: 'Business or site name', exact: true }).fill('Café Zoë');
  const preview = page.getByRole('article', { name: 'Terms of Service preview' });
  await expect(preview).toContainText('These terms are an agreement between you and Café Zoë');

  watch.assertClean();
});
