import { expect, openTool, test, watchPage } from '@e2e/support';

test('fills the policy with the business name', async ({ page }) => {
  const watch = watchPage(page);
  await openTool(page, 'business/refund-policy-generator');
  await page.getByRole('textbox', { name: 'Business or site name', exact: true }).fill('Café Zoë');
  const preview = page.getByRole('article', { name: 'Refund Policy preview' });
  await expect(preview).toContainText('This policy explains when Café Zoë gives refunds');

  watch.assertClean();
});
