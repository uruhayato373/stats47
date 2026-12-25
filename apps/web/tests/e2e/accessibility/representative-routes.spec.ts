import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const routes = [
  { name: "home", path: "/" },
  { name: "ranking-list", path: "/ranking" },
  { name: "area-list", path: "/areas" },
  { name: "blog-list", path: "/blog" },
  { name: "static-content", path: "/privacy" },
  // 2026-12-21 の UI・CLS 改修で変えた画面 (検索の一部一致と絞り込みの要約・ランキングの答えの 1 行と補足・地域間比較の色・出典の札)
  { name: "search-multi-word", path: "/search?q=" + encodeURIComponent("製造品出荷額 市区町村") },
  { name: "ranking-detail", path: "/ranking/avg-height-high-school-2nd-male" },
  { name: "municipality-ranking", path: "/municipalities/ranking/manufacturing-shipment-amount/37000" },
  { name: "region-compare", path: "/category/population/compare" },
  { name: "about", path: "/about" },
] as const;

test.describe("代表routeのアクセシビリティ", () => {
  test.setTimeout(90_000);

  for (const route of routes) {
    test(`${route.name} に重大なaxe違反がない`, async ({ page }) => {
      await page.goto(route.path, { waitUntil: "domcontentloaded" });
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible({ timeout: 15_000 });
      // 出現のフェードの途中で測ると、文字色が背景と混ざって出そろった後と違う比になる
      await page.addStyleTag({ content: "*, *::before, *::after { animation: none !important; transition: none !important; }" });

      const results = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
        .analyze();

      const serious = results.violations.filter(
        (violation) => violation.impact === "critical" || violation.impact === "serious",
      );
      expect(serious, JSON.stringify(serious, null, 2)).toEqual([]);
    });
  }

  test("スマホの検索で、絞り込みを開くボタンが状態を伝え、開くと条件の選択肢に Tab で進める", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/search?q=" + encodeURIComponent("人口"), { waitUntil: "domcontentloaded" });
    const toggle = page.getByRole("button", { name: "条件を変える" });
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    // 閉じている間の選択肢は Tab の順に入らない (見えないままフォーカスを受けない)
    await expect(page.getByRole("radio").first()).toBeHidden();
    await toggle.focus();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("button", { name: "閉じる" })).toHaveAttribute("aria-expanded", "true");
    await page.keyboard.press("Tab");
    await expect(page.locator(":focus")).toBeVisible();
  });

  test("ランキングの共有メニューはキーボードで開いて閉じられ、閉じるとボタンへフォーカスが戻る", async ({ page }) => {
    await page.goto("/ranking/total-population", { waitUntil: "domcontentloaded" });
    const share = page.getByRole("button", { name: "共有" });
    await share.focus();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("menuitem", { name: "リンクをコピー" })).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("menu")).toBeHidden();
    await expect(share).toBeFocused();
  });

  test("キーボード操作で本文へ到達できる", async ({ page }) => {
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await page.keyboard.press("Tab");
    const focused = page.locator(":focus");
    await expect(focused).toBeVisible();
    await expect(focused).toHaveAttribute("href", /#(?:main|content)/);
  });
});
