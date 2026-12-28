import { expect, test } from "@playwright/test";

/**
 * 守る意図: スクリプトが動かない画面でも、本文と表が読める。
 * 長いページの本文は body の末尾の hidden の箱で届き、スクリプトが読み込み中の枠と差し替える。
 * globals.css の @media (scripting: none) が無いと、見出しも本文も表も 1 文字も出ない (2026-12-25 に本番と同じ作りで確認)。
 */
test.use({ javaScriptEnabled: false });

const routes = [
  { name: "ランキング", path: "/ranking/total-population", text: "東京都", rows: 47 },
  { name: "県", path: "/areas/13000", text: "データブック", rows: 1 },
  { name: "市", path: "/areas/23000/cities/23211", text: "総人口", rows: 50 },
  { name: "ブログ", path: "/blog/childcare-friendly-prefecture-ranking", text: "データ", rows: 0 },
] as const;

for (const width of [390, 1280]) {
  for (const route of routes) {
    test(`JavaScript なしで ${route.name} の本文が見える (${width}px)`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(route.path, { waitUntil: "load" });

      await expect(page.locator("h1:visible")).toHaveCount(1);
      await expect(page.getByText(route.text).locator("visible=true").first()).toBeVisible();
      expect(await page.locator("tr:visible").count()).toBeGreaterThanOrEqual(route.rows);
      // 差し替わらない読み込み中の枠と、本文を覆う左のメニューを残さない
      await expect(page.locator(".animate-pulse:visible")).toHaveCount(0);
      await expect(page.locator("[data-slot=sidebar]:visible")).toHaveCount(0);
    });
  }
}
