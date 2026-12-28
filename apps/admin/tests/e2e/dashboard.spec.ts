import { expect, test } from "@playwright/test";

/**
 * /strategy/status (経営状況) の E2E。
 * - 実データで、今週の判断のリンクと週次メトリクスが表示される
 * - 施策の同時進行のカードから効果の判定待ちの台帳 (/strategy/effects) へ移れる
 * - 欠損耐性: /api/dashboard/summary を mock し、メトリクスだけ {error} にしても PSI・カバレッジは表示される
 *
 * 2026-10-27: 旧「プロジェクト現況」(効果測定・戦略の区画) を前提にしたテストを、今の画面に合わせて書き直した
 * (旧区画は /plan/backlog と /strategy へ移っており、以前から落ちていた)。
 */

test.describe("/strategy/status 経営状況", () => {
  test("今週の判断と週次メトリクスが表示される", async ({ page }) => {
    await page.goto("/strategy/status");
    await expect(page.getByRole("heading", { name: "経営状況", level: 1 })).toBeVisible();
    await expect(page.getByRole("heading", { name: "今週の判断" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "メトリクス (週次)" })).toBeVisible();
    // 判断ゲートの表にも 実験と pilot へのリンクがあるので、カード (見出し + 判定待ちの件数) に絞る
    await expect(page.locator("main").getByRole("link", { name: /^実験と pilot 判定待ち/ })).toHaveAttribute("href", "/strategy/pilots");
  });

  test("施策の同時進行から効果の判定待ちの台帳へ移れる", async ({ page }) => {
    await page.goto("/strategy/status");
    const link = page.locator("main").getByRole("link", { name: /施策の同時進行/ });
    await expect(link).toHaveAttribute("href", "/strategy/effects");
    await link.click();
    await expect(page).toHaveURL(/\/strategy\/effects$/);
  });

  test("欠損耐性: メトリクスが取得失敗でも PSI・カバレッジは表示される", async ({ page }) => {
    await page.route("**/api/dashboard/summary", async (route) => {
      const res = await route.fetch();
      const json = await res.json();
      json.metrics = { error: "mock: メトリクスの読込に失敗しました" };
      await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(json) });
    });

    await page.goto("/strategy/status");
    const metrics = page.locator("section#metrics");
    await expect(metrics.getByText("メトリクス (取得失敗)")).toBeVisible();
    await expect(metrics.getByText("PSI 違反 error/warning")).toBeVisible();
  });
});

test("収益の判断から公開ページ・回遊・施策の実測を開ける", async ({ page }) => {
  await page.goto("/strategy/revenue");
  const nav=page.getByRole("navigation",{name:"収益改善"});
  await expect(nav).toBeVisible();
  await nav.getByRole("link",{name:"ページ別実績"}).click();
  await expect(page.getByRole("heading",{name:"公開ページ別の集客と収益",level:1})).toBeVisible();
  await page.goto("/site/page-audit?tab=impact");
  await expect(page.getByText("関連記事カードの表示とクリック",{exact:true})).toBeVisible();
  await page.goto("/strategy/effects?id=RELATED-ARTICLES-EFFECT-01");
  await expect(page.getByRole("heading",{name:/^選んだ施策の判定記録/})).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
});

test("作業と施策判定を分け、期限超過の原票を全件参照できる", async ({ page }) => {
  await page.goto("/plan/status");
  await expect(page.getByText("効果判定の期限超過", { exact: true })).toBeVisible();
  await expect(page.getByText("作業の期限超過", { exact: true })).toBeVisible();
  for (const label of ["期限を過ぎたバックログ", "確認日を過ぎた年間計画"]) {
    const button = page.getByRole("button", { name: new RegExp(label) });
    if (!(await button.count())) continue;
    const count = Number((await button.innerText()).match(/（(\d+)件）/)?.[1]);
    await button.click();
    const target = await button.getAttribute("aria-controls");
    expect(target).toBeTruthy();
    await expect(page.locator(`[id="${target}"] tbody tr`)).toHaveCount(count);
  }
});
