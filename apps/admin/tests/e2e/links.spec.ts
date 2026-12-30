import { expect, test } from "@playwright/test";

/**
 * 画面の間のリンクが行き先を正しく指すこと。
 * - 領域の概要のカード ID は、やること (/plan/backlog?id=) でそのカード 1 枚だけを開く (ADMIN-TODO-ID-LINK-01)
 * - カタログ監査のテーマ名は、管理画面に無い /themes ではなく、ローカルの公開サイトのテーマを開く (ADMIN-CATALOG-AUDIT-THEME-LINK-01)
 */

test("領域の概要のカード ID は、やることでそのカードだけを表示する", async ({ page }) => {
  await page.goto("/domains/ops");
  const cardLink = page.locator("main").getByRole("link", { name: /^[A-Z0-9]+(-[A-Z0-9]+)+$/ }).first();
  const id = (await cardLink.textContent())?.trim() ?? "";
  expect(id).not.toBe("");
  await expect(cardLink).toHaveAttribute("href", `/plan/backlog?id=${encodeURIComponent(id)}`);

  await cardLink.click();
  await expect(page).toHaveURL(new RegExp(`/plan/backlog\\?id=${id}$`));
  await expect(page.getByText(`ID ${id} の 1 枚だけを表示しています。`)).toBeVisible();
  // 表示中のカードは 1 枚 (同じ ID のカードだけ)
  await expect(page.locator("main").getByText(id, { exact: true })).toHaveCount(1);
});

test("台帳に無い ID は、見つからないことを示す", async ({ page }) => {
  await page.goto("/plan/backlog?id=NO-SUCH-CARD-99");
  await expect(page.getByText("ID NO-SUCH-CARD-99 のカードはこの台帳にありません", { exact: false })).toBeVisible();
});

test("カタログ監査のテーマ名は、ローカルの公開サイトのテーマのページを開く", async ({ page }) => {
  await page.goto("/data/catalog-audit?showAll=1");
  const themeLinks = page.locator('main a[href*="/themes/"]');
  await expect(themeLinks.first()).toBeVisible();
  const hrefs = await themeLinks.evaluateAll((as) => as.map((a) => a.getAttribute("href") ?? ""));
  for (const href of hrefs) expect(href).toMatch(/^http:\/\/localhost:3000\/themes\/[^/]+$/);
});

// 意図: 表には狙いの 1 文だけを置き、条件・関連カード・出典は領域名を押すと開くパネルに出す (2026-12-03 オーナー指摘)
test("領域と構えの表は ID を出さず、領域名を押すと詳細のパネルが開いて関連カードを題名のリンクで出す", async ({ page }) => {
  await page.goto("/strategy/lanes");
  const table = page.locator("main table").first();
  await expect(table.getByText(/\b[A-Z][A-Z0-9]*(?:-[A-Z0-9]+)+\b/)).toHaveCount(0);

  const open = page.locator("main").getByRole("button", { name: "広告", exact: true });
  await expect(async () => {
    await open.click();
    await expect(page.getByRole("dialog")).toBeVisible({ timeout: 1_000 });
  }).toPass();
  const panel = page.getByRole("dialog");
  await expect(panel.getByRole("heading", { name: "構えを変える条件" })).toBeVisible();
  // 関連は、カードなら「やること」か年間計画、実装を終えた施策なら「効果の判定待ち」を指す。台帳から消えた ID は残さない
  await expect(panel.locator('a[href^="/plan/"], a[href^="/strategy/effects"]').first()).toBeVisible();
  await expect(panel.getByText("(台帳に無い)", { exact: false })).toHaveCount(0);
  await expect(panel.getByRole("link", { name: /^事業戦略/ })).toBeVisible();
});
