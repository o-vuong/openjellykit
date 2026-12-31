import { expect, openTool, pngSize, savedFile, test, watchPage } from '@e2e/support';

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

test('puts a photo of a signature into the email signature, without its paper', async ({
  page,
}) => {
  const watch = watchPage(page);
  await openTool(page, 'business/email-signature-generator');
  // A sheet of shaded paper with a pen line that loops across it.
  const dataUrl = await page.evaluate(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 1200;
    canvas.height = 800;
    const context = canvas.getContext('2d')!;
    const paper = context.createLinearGradient(0, 0, 1200, 800);
    paper.addColorStop(0, '#f6f3ec');
    paper.addColorStop(1, '#b9b4aa');
    context.fillStyle = paper;
    context.fillRect(0, 0, 1200, 800);
    context.strokeStyle = '#1b2a6b';
    context.lineWidth = 9;
    context.lineCap = 'round';
    context.beginPath();
    for (let t = 0; t <= 1; t += 0.002)
      context.lineTo(250 + 700 * t + 60 * Math.sin(t * 50), 400 + 110 * Math.cos(t * 50) * (1 - t));
    context.stroke();
    return canvas.toDataURL('image/jpeg', 0.8);
  });
  const slot = page.getByRole('group', { name: 'Handwritten signature' });
  await slot.locator('input[type="file"]').setInputFiles({
    name: 'my-signature.jpg',
    mimeType: 'image/jpeg',
    buffer: Buffer.from(dataUrl.split(',')[1]!, 'base64'),
  });
  const preview = page.getByRole('group', { name: /^Preview of the email signature/ });
  const image = preview.getByRole('img', { name: 'Handwritten signature' });
  await expect(image).toBeVisible();
  const read = await image.evaluate((element: HTMLImageElement) => {
    const canvas = document.createElement('canvas');
    canvas.width = element.naturalWidth;
    canvas.height = element.naturalHeight;
    const context = canvas.getContext('2d')!;
    context.drawImage(element, 0, 0);
    const data = context.getImageData(0, 0, canvas.width, canvas.height).data;
    let clear = 0;
    for (let at = 3; at < data.length; at += 4) if (data[at] === 0) clear += 1;
    return { width: canvas.width, length: element.src.length, clear: clear / (data.length / 4) };
  });
  expect(read.width).toBe(360);
  expect(read.clear).toBeGreaterThan(0.5);
  // Small enough to leave room for the rest under Gmail's 10,000 characters.
  expect(read.length).toBeLessThan(7000);
  await expect(page.getByText('Gmail saves up to')).toHaveCount(0);

  await page.getByText('Centered', { exact: true }).click();
  await expect(image).toBeVisible();
  const file = await savedFile(page, () =>
    slot.getByRole('button', { name: 'Save image' }).click(),
  );
  expect(pngSize(file.bytes).width).toBe(360);

  await slot.getByRole('switch', { name: 'Remove the paper' }).click();
  await expect(image).toHaveAttribute('src', /^data:image\/jpeg/);
  await slot.getByRole('button', { name: 'Remove', exact: true }).click();
  await expect(image).toHaveCount(0);
  watch.assertClean();
});
