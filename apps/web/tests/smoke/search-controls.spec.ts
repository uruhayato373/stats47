import { expect, test } from './fixtures';

test('検索欄と消去・送信ボタンは重ならず、消去後に再入力できる', async ({ page }) => {
  await page.goto('/search?q=人口', { waitUntil: 'load' });
  const form = page.locator('main form[action="/search"]');
  const input = form.getByRole('textbox', { name: '検索語', exact: true });
  const clear = form.getByRole('button', { name: '検索語を消す' });
  const submit = form.getByRole('button', { name: '検索', exact: true });
  await expect(input).toHaveValue('人口');
  for (const width of [320, 390, 640, 768, 992, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 850 });
    const [field, reset, send] = await Promise.all([input.boundingBox(), clear.boundingBox(), submit.boundingBox()]);
    expect(field!.x + field!.width).toBeLessThanOrEqual(reset!.x);
    expect(reset!.x + reset!.width).toBeLessThanOrEqual(send!.x);
    expect(send!.x + send!.width).toBeLessThanOrEqual(width);
    expect(reset!.height).toBeGreaterThanOrEqual(44);
  }
  await clear.click();
  await expect(input).toHaveValue('');
  await expect(input).toBeFocused();
  await expect.poll(() => new URL(page.url()).searchParams.get('q')).toBeFalsy();
  await input.fill('  家賃  ');
  await submit.click();
  await expect.poll(() => new URL(page.url()).searchParams.get('q')).toBe('家賃');
});
