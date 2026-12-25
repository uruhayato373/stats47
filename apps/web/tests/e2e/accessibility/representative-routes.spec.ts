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

  for (const path of ["/areas/23000/cities/23211", "/category/population/compare?areas=13000,27000"]) {
    test(`幅 320px で横に動かす表へキーボードで届く ${path}`, async ({ page }) => {
      await page.setViewportSize({ width: 320, height: 800 });
      await page.goto(path, { waitUntil: "load" });
      await expect(page.locator("[data-slot=table-container]").first()).toBeVisible({ timeout: 15_000 });
      const results = await new AxeBuilder({ page }).withRules(["scrollable-region-focusable"]).analyze();
      expect(results.violations.flatMap((violation) => violation.nodes.map((node) => node.html))).toEqual([]);
    });
  }

  // 「スマホかどうか」の判定が急ぎの更新だと、React は読み込み中の章のサーバーの表示を捨てて描き直し、
  // 図が一度消えて下の内容が動く (packages/components の useIsMobile。2026-12-25)
  test("スマホのテーマページで、サーバーが描いた人口移動の図を消して描き直さない", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 800 });
    await page.addInitScript(() => {
      const state = window as unknown as { __removed: number };
      state.__removed = 0;
      new MutationObserver((records) => {
        for (const record of records) {
          if (!(record.target as Element).matches("[data-embedded-section='migration-flow']")) continue;
          state.__removed += [...record.removedNodes].filter((node) => (node as Element).id === "theme-migration-flow").length;
        }
      }).observe(document, { childList: true, subtree: true });
    });
    await page.goto("/themes/population-dynamics", { waitUntil: "networkidle" });
    await expect(page.locator("#theme-migration-flow svg").first()).toBeVisible();
    expect(await page.evaluate(() => (window as unknown as { __removed: number }).__removed)).toBe(0);
  });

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
