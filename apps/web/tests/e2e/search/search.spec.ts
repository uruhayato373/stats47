import { expect, test } from "@playwright/test";

const getSearchInput = (page: import("@playwright/test").Page) =>
  page.getByPlaceholder("ランキング・ブログ記事を検索...");

const submitSearch = async (page: import("@playwright/test").Page) => {
  await page.getByRole("button", { name: "検索", exact: true }).click();
};

/**
 * 検索ページのE2Eテスト
 *
 * /search ページのキーワード検索・フィルター・URL パラメータ連携をテストします。
 */
test.describe("検索ページ", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/search", { waitUntil: "domcontentloaded" });
  });

  test("ページが正常に表示される", async ({ page }) => {
    await expect(page).toHaveURL(/\/search/);

    // 見出しが表示される
    const heading = page.getByRole("heading", { level: 1 });
    await expect(heading).toBeVisible({ timeout: 10000 });
    await expect(heading).toHaveText("サイト内検索");

    // 検索入力フィールドが表示される
    const searchInput = getSearchInput(page);
    await expect(searchInput).toBeVisible({ timeout: 10000 });
  });

  test("キーワードで検索できる", async ({ page }) => {
    const searchInput = getSearchInput(page);
    await expect(searchInput).toBeVisible({ timeout: 10000 });

    await searchInput.fill("人口");
    await submitSearch(page);

    // URL パラメータに q=人口 が含まれる
    await expect(page).toHaveURL(/[?&]q=%E4%BA%BA%E5%8F%A3/, { timeout: 5000 });

    // 検索結果が表示される（件数テキスト or 結果カード）
    const resultsText = page.getByText(/件/);
    const resultCards = page.locator("[class*='card'], [class*='Card']");

    const hasResults =
      (await resultsText.isVisible({ timeout: 10000 }).catch(() => false)) ||
      (await resultCards.first().isVisible({ timeout: 10000 }).catch(() => false));

    expect(hasResults).toBe(true);
  });

  test("URLパラメータから初期検索結果が表示される", async ({ page }) => {
    await page.goto("/search?q=%E4%BA%BA%E5%8F%A3", { waitUntil: "domcontentloaded" }); // q=人口

    const searchInput = getSearchInput(page);
    await expect(searchInput).toBeVisible({ timeout: 10000 });

    // 検索ボックスに「人口」がプリフィルされている
    await expect(searchInput).toHaveValue("人口");

    // 検索結果が表示される
    const resultsText = page.getByText(/件/);
    const resultCards = page.locator("[class*='card'], [class*='Card']");

    const hasResults =
      (await resultsText.isVisible({ timeout: 10000 }).catch(() => false)) ||
      (await resultCards.first().isVisible({ timeout: 10000 }).catch(() => false));

    expect(hasResults).toBe(true);
  });

  test("検索結果をクリックしてページに遷移できる", async ({ page }) => {
    const searchInput = getSearchInput(page);
    await expect(searchInput).toBeVisible({ timeout: 10000 });

    await searchInput.fill("人口");
    await submitSearch(page);

    // 検索結果の最初のリンクをクリック
    const firstResultLink = page.locator("a[href^='/']").filter({ hasText: /人口|ランキング|ダッシュボード|ブログ/i }).first();

    if (await firstResultLink.isVisible({ timeout: 10000 }).catch(() => false)) {
      const href = await firstResultLink.getAttribute("href");
      await firstResultLink.click();
      await expect(page).not.toHaveURL(/\/search/);
      expect(href).toBeTruthy();
    }
  });

  test("該当なしの場合にメッセージが表示される", async ({ page }) => {
    const searchInput = getSearchInput(page);
    await expect(searchInput).toBeVisible({ timeout: 10000 });

    await searchInput.fill("xyzxyzxyz_notfound_12345");
    await submitSearch(page);

    // 「見つかりませんでした」または空件数のメッセージが表示される
    const noResultText = page.getByText(/見つかりませんでした|0件|結果がありません/i);
    await expect(noResultText.first()).toBeVisible({ timeout: 10000 });
  });

  test("直接開いた検索結果で、最初の絞り込みから URL・件数・結果がそろい、戻る・進むでも一致する", async ({ page }) => {
    await page.goto("/search?q=%E4%BA%BA%E5%8F%A3", { waitUntil: "networkidle" }); // q=人口
    const summary = page.getByText(/「人口」の検索結果: \d+件/);
    const allCount = await summary.textContent();

    await page.getByRole("radio", { name: "ブログ記事" }).click();
    await expect(page).toHaveURL(/type=blog/);
    await expect(summary).not.toHaveText(allCount ?? "");
    const blogCount = await summary.textContent();
    // 見出しの下の件数 (サーバーが描く) と一覧の件数が同じで、ランキングの結果が混ざらない
    await expect(page.getByText((blogCount ?? "").replace(": ", " ").replace("件", " 件"))).toBeVisible();
    await expect(page.locator("#main-content a[href^='/ranking/']")).toHaveCount(0);

    // 解除
    await page.getByRole("radio", { name: "すべて" }).click();
    await expect(page).not.toHaveURL(/type=/);
    await expect(summary).toHaveText(allCount ?? "");

    await page.goBack();
    await expect(page).toHaveURL(/type=blog/);
    await expect(summary).toHaveText(blogCount ?? "");
    await expect(page.getByRole("radio", { name: "ブログ記事" })).toBeChecked();

    await page.goForward();
    await expect(page).not.toHaveURL(/type=/);
    await expect(summary).toHaveText(allCount ?? "");
  });

  test("検索語を替えたあとに戻ると、入力欄も前の検索語に戻る", async ({ page }) => {
    await page.goto("/search?q=%E4%BA%BA%E5%8F%A3", { waitUntil: "networkidle" });
    await getSearchInput(page).fill("病院");
    await submitSearch(page);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("「病院」の検索結果");
    await page.goBack();
    await expect(getSearchInput(page)).toHaveValue("人口");
    await expect(page.getByText(/「人口」の検索結果: \d+件/)).toBeVisible();
  });
});
