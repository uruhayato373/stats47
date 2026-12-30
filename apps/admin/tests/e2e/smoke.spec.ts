import { expect, test, type Page } from "@playwright/test";

/**
 * 管理コンソール全画面の疎通確認。
 * - 200 表示 + 共通ナビで相互遷移できること
 * - console error / pageerror が 0 件であること (リソース 404 は対象外)
 * - 横スクロールが発生しないこと (desktop / mobile 両プロジェクトで実行)
 */

const PAGES = [
  { path: "/", heading: "管理コンソール" },
  { path: "/strategy/growth", heading: "収益と施策の進捗" },
  { path: "/strategy/expansion", heading: "展開状況" },
  { path: "/site/rankings", heading: "ランキング" },
  { path: "/site/themes", heading: "テーマ" },
  { path: "/site/blog", heading: "ブログ" },
  { path: "/channel/status", heading: "note・Kindle の状態" },
  { path: "/channel/x", heading: "X運用" },
  { path: "/channel/instagram", heading: "Instagram運用" },
  { path: "/channel/note", heading: "note運用" },
  { path: "/channel/kindle", heading: "Kindle運用" },
  { path: "/data/references", heading: "参考文献の活用・展開管理" },
  { path: "/channel", heading: "SNS 投稿台帳" },
  { path: "/channel/buzz-map", heading: null },
  { path: "/data/research", heading: "調査カタログ" },
  { path: "/strategy/revenue", heading: "収益" },
  { path: "/ads/results", heading: "アフィリエイト 成果" },
  { path: "/ads/placements", heading: "アフィリエイト 掲載先" },
  { path: "/ads/programs", heading: "アフィリエイト 提携・案件" },
  { path: "/strategy/status", heading: "経営状況" },
  { path: "/ops/quality", heading: "品質" },
  { path: "/ops/workflows", heading: "CI ワークフロー" },
  { path: "/ops/agents", heading: "エージェントとモデル" },
  { path: "/plan/status", heading: "いまの状況" },
  { path: "/plan/backlog", heading: "TODO" },
] as const;

function collectPageErrors(page: Page) {
  const errors: string[] = [];
  page.on("pageerror", (err) => errors.push(`pageerror: ${err.message}`));
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(`console.error: ${msg.text()}`);
  });
  return errors;
}

/**
 * 左メニュー (shadcn 公式 Sidebar)。デスクトップは常時表示、md 未満は Sheet なので開いてから使う。
 * 画面を移ると Sheet は閉じる (CloseSidebarOnNavigate) ので、遷移のたびにこれを呼ぶ。
 */
async function sidebarOf(page: import("@playwright/test").Page) {
  const sidebar = page.locator('[data-slot="sidebar"]:visible').first();
  const isMobile = (page.viewportSize()?.width ?? 1280) < 768;
  if (isMobile) {
    // hydration 前のクリックは効かないので、開くまで押し直す
    await expect(async () => {
      if ((await sidebar.count()) === 0) await page.locator('[data-sidebar="trigger"]').first().click({ timeout: 2000 });
      await expect(sidebar).toBeVisible({ timeout: 1500 });
    }).toPass({ timeout: 20_000 });
  }
  await expect(sidebar).toBeVisible();
  return sidebar;
}

/** 領域は普段は畳んである。見出しを押して開く (hydration 前のクリックは効かないので、開くまで押し直す) */
async function openDomain(page: Page, name: string) {
  const sidebar = await sidebarOf(page);
  const domain = sidebar.getByRole("button", { name, exact: true });
  await expect(async () => {
    if ((await domain.getAttribute("aria-expanded")) !== "true") await domain.click();
    await expect(domain).toHaveAttribute("aria-expanded", "true", { timeout: 1_000 });
  }).toPass();
  return sidebar;
}

test.describe("smoke: 管理画面の疎通", () => {
  // 画像の実体は private R2 にあり、CI には R2 の認証情報が無い (2026-10-18 オーナー判断: 画像は R2)。
  // 疎通テストでは private R2 から画像を読む 3 経路 (画像ライブラリ・note カバー・SNS 素材) だけを 1px PNG で代替し、
  // 画面の描画と console error の有無を見る。経路は R2 を外した起動で /assets の 5xx を記録して特定した。
  test.beforeEach(async ({ page }) => {
    await page.route(/\/(api\/media-library\/[^/]+\/file|note-cover\/[^/?]+|sns-asset\/[^/]+\/[^/?]+)(\?|$)/, (route) =>
      route.fulfill({
        status: 200,
        contentType: "image/png",
        body: Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=", "base64"),
      }),
    );
  });

  for (const { path } of PAGES) {
    test(`${path} は 200 で表示され console error が無い`, async ({ page }) => {
      const errors = collectPageErrors(page);
      const response = await page.goto(path, { waitUntil: "load" });
      expect(response?.status()).toBe(200);
      await expect(page.locator("body")).toBeVisible();
      // networkidle は定期取得を持つ運用画面で完了しないため、描画完了を契約にする。
      await expect(page.locator("main")).toBeVisible();
      expect(errors, `console/page errors on ${path}: ${errors.join("; ")}`).toEqual([]);
    });
  }

  for (const { path } of PAGES) {
    test(`${path} は横スクロールが発生しない`, async ({ page }) => {
      await page.goto(path, { waitUntil: "load" });
      await expect(page.locator("main")).toBeVisible();
      const { scrollWidth, clientWidth } = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth,
      }));
      expect(
        scrollWidth,
        `${path}: scrollWidth=${scrollWidth} clientWidth=${clientWidth}`,
      ).toBeLessThanOrEqual(clientWidth + 1);
    });
  }

  test("メニュー検索で枝内の画面へ直接進み、施策を原票番号で絞り込める", async ({ page }) => {
    await page.goto("/strategy/growth");
    const nav = await sidebarOf(page);
    const search = nav.getByRole("searchbox", {name:"メニュー検索"});
    await expect(async () => {
      await search.fill("Kindle");
      await expect(nav.getByRole("link",{name:"Kindle",exact:true})).toBeVisible({timeout:1000});
    }).toPass({timeout:15000});
    await search.fill("検索不可のテスト");
    await expect(nav.getByRole("status")).toHaveText("該当する画面はありません");
    await search.fill("収益と施策");
    await nav.getByRole("link",{name:"収益と施策の進捗"}).click();
    await page.getByLabel("施策とURLの検索").fill("A41");
    await page.getByRole("button",{name:"絞り込む"}).click();
    await expect(page).toHaveURL(/q=A41/);
    const detail = page.getByRole("button",{name:/A41/});
    await expect(async () => {
      if ((await detail.getAttribute("aria-expanded")) !== "true") await detail.click();
      await expect(page.getByText("GEO-UNUSED-DATA-CONTENT-01",{exact:true})).toBeVisible({timeout:1000});
    }).toPass({timeout:15000});
  });

  test("共通ナビで相互遷移できる", async ({ page }) => {
    // 1 本で 9 画面を順に開く。開発サーバーが初回に各画面を組み立てる時間を含めると 30 秒では足りない
    test.setTimeout(120_000);
    await page.goto("/");
    await expect(page.getByRole("heading", { name: "管理コンソール" })).toBeVisible();

    // 左メニューは shadcn 公式の Sidebar。旧 aside/nav ではない (2026-09-30)

    await (await openDomain(page, "戦略")).getByRole("link", { name: "展開状況", exact: true }).click();
    await expect(page).toHaveURL(/\/strategy\/expansion$/);

    await (await openDomain(page, "チャネル")).getByRole("link", { name: "note・Kindle の状態", exact: true }).click();
    await expect(page).toHaveURL(/\/channel\/status$/);

    // チャネルは「note・Kindle」の枝 (折りたたみ) の中。現在地を含まない枝は閉じているので開いてから押す
    // /channel/status は作業の入口にもあるので、領域は畳んだまま。開いてから枝を押す
    let sidebar = await openDomain(page, "チャネル");
    // 2026-10-27: 枝は <details> から公式の Collapsible (ボタン) に変わった。Collapsible は画面の準備 (hydration) の後にしか
    // 開かないので、開いた状態 (aria-expanded) になるまで押し直す
    const branch = sidebar.getByRole("button", { name: "note・Kindle" }).first();
    const kindle = sidebar.getByRole("link", { name: "Kindle", exact: true });
    await expect(async () => {
      if ((await branch.getAttribute("aria-expanded")) !== "true") await branch.click();
      await expect(kindle).toBeVisible({ timeout: 1_000 });
    }).toPass();
    await kindle.click();
    await expect(page).toHaveURL(/\/channel\/kindle$/);
    // 現在地を含む枝は開いた状態で描かれる
    sidebar = await sidebarOf(page);
    await expect(sidebar.getByRole("link", { name: "Kindle", exact: true })).toHaveAttribute("aria-current", "page");

    await (await sidebarOf(page)).getByRole("link", { name: "投稿状況", exact: true }).click();
    await expect(page).toHaveURL(/\/channel$/);

    // 2026-10-18: 「画像資産」「SVG カタログ」は画像ライブラリと型の見本に置き換わった (/assets・/svg は互換の転送)
    // 2026-12-07: コンテンツの項目は枝にまとめた。「図と画像」の枝を開いてから押す
    sidebar = await sidebarOf(page);
    const figures = sidebar.getByRole("button", { name: "図と画像" }).first();
    const templates = sidebar.getByRole("link", { name: "型の見本", exact: true });
    await expect(async () => {
      if ((await figures.getAttribute("aria-expanded")) !== "true") await figures.click();
      await expect(templates).toBeVisible({ timeout: 1_000 });
    }).toPass();
    await templates.click();
    await expect(page).toHaveURL(/\/channel\/image-templates$/);

    await (await sidebarOf(page)).getByRole("link", { name: "画像ライブラリ", exact: true }).click();
    await expect(page).toHaveURL(/\/channel\/image-library$/);

    await (await openDomain(page, "データ")).getByRole("link", { name: "調査カタログ", exact: true }).click();
    await expect(page).toHaveURL(/\/data\/research$/);

    await (await openDomain(page, "戦略")).getByRole("link", { name: "経営状況", exact: true }).click();
    await expect(page).toHaveURL(/\/strategy\/status$/);

    await (await sidebarOf(page)).getByRole("link", { name: "今日の判断", exact: true }).click();
    await expect(page).toHaveURL(/\/$/);
  });

  test("計画グループ (旧 TODO) から各台帳へ遷移できる", async ({ page }) => {
    await page.goto("/");
    let sidebar = await sidebarOf(page);

    // 領域は畳んで始まり、開くと台帳が並ぶ
    await expect(sidebar.getByRole("link", { name: "今月の計画", exact: true })).toBeHidden();
    sidebar = await openDomain(page, "計画");
    await expect(sidebar.getByRole("link", { name: "やること（未着手）", exact: true })).toBeVisible();
    await expect(sidebar.getByRole("link", { name: "今月の計画", exact: true })).toBeVisible();
    await expect(sidebar.getByRole("link", { name: "週次レビュー記録", exact: true })).toBeVisible();
    await expect(sidebar.getByRole("link", { name: "月次レビュー記録", exact: true })).toBeVisible();

    await sidebar.getByRole("link", { name: "今週の計画", exact: true }).click();
    await expect(page).toHaveURL(/\/plan\/week$/);
    await expect(page.getByRole("heading", { name: /計画 — 今週/ })).toBeVisible();
    sidebar = await sidebarOf(page);
    await expect(sidebar.getByRole("link", { name: "今週の計画", exact: true })).toHaveAttribute(
      "aria-current",
      "page",
    );

    // 効果の判定待ちは戦略グループのリンク (計画グループには無い)
    sidebar = await openDomain(page, "戦略");
    await sidebar.getByRole("link", { name: "効果の判定待ち", exact: true }).click();
    await expect(page).toHaveURL(/\/strategy\/effects$/);
    await expect(page.getByRole("heading", { name: /効果の判定待ち/ }).first()).toBeVisible();
  });

  test("やることは内部の実行分類を表示しない", async ({ page }) => {
    await page.goto("/plan/backlog");

    await expect(page.getByRole("heading", { name: "実行", exact: true })).toHaveCount(0);
    await expect(page.getByText(/^実行:/)).toHaveCount(0);
    await expect(page.getByText("確認が必要", { exact: true }).first()).toBeVisible();
    // 外部作業のカードが 1 ページ目 (20 件) に来るかは実物の backlog の並びで変わる
    // (2026-11-28 に週次レビューのカードが前に入り、最初の外部作業のカードが 12 番目から 23 番目へずれて落ちた)。
    // 表示件数を最大にして、並びに依らず「外部作業あり」が表示に使われることを確かめる
    // 表示件数の切り替えは狭い画面では出さない (DataGrid の hidden sm:flex)。mobile ではこの確認を省く
    const pageSize = page.getByLabel("表示件数", { exact: true });
    if (!(await pageSize.isVisible())) return;
    await pageSize.selectOption("100");
    await expect(page.getByText("外部作業あり", { exact: true }).first()).toBeVisible();
  });
});
