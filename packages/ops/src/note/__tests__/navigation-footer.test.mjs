import assert from "node:assert/strict";
import test from "node:test";
import { fileURLToPath } from "node:url";
import {
  applyNavigationFooter,
  collapseDuplicateFooterHeadings,
  applyPublishedLinkRepairs,
  applyVisibleNavigationBeforeSeparator,
  assertCleanCardUrl,
  includesExactUrl,
  buildNoteProductCardUrl,
  canonicalizeNoteEditorBody,
  externalCard,
  normalizeLegacyStats47Links,
  resolveProductCardText,
  datasetCardLead,
  rewriteLegacyDatasetCardWording,
  removeDeletedNoteReferences,
} from "../lib/navigation-footer.mjs";

// apps/web/src/features/products/storefront.generated.ts の実商品 (kindle-k-s1-01) と
// packages 側のマガジン名 (s47-economy: 「都道府県ランキング｜家計・所得・物価」) は別物。
// 是正対象のバグは productTitle にマガジン名が入ってしまうことなので、実商品側の値を
// 直接ハードコードせず「実商品の値であること」「マガジン名でないこと」の両方を確認する。
const REAL_PRODUCT_TARGET = "/products/kindle-k-s1-01";
// resolveProductCardText が読む storefront.generated.ts (呼ぶ側が渡す。実物と同じパス)
const STOREFRONT_PATH = fileURLToPath(new URL("../../../../../apps/web/src/features/products/storefront.generated.ts", import.meta.url));
const WRONG_MAGAZINE_DERIVED_TITLE = "都道府県ランキング｜家計・所得・物価の商品・書籍";
const WRONG_GENERIC_DESCRIPTION = "無料の数値に加え、テーマ別に編集したKindle本または再利用しやすいデータ集を確認できます。";

const plan = {
  nextNoteUrl: "https://note.com/stats47/n/n023501038bd5",
  nextNoteKey: "n023501038bd5",
  nextNoteLead: "日照時間の差が生まれる理由を地形から読み解きます。",
  magazineUrl: "https://note.com/stats47/m/me574f67ac47f",
  magazineName: "都道府県ランキング｜気候・自然",
  magazineDescription: "気候と自然の地域差をまとめています。",
  siteUrl: "https://stats47.jp/ranking/annual-sunshine-duration",
  siteTitle: "年間日照時間の都道府県データ",
  siteDescription: "47都道府県の順位とグラフを確認できます。",
  productUrl: "https://stats47.jp/products/kindle-k-s1-01",
  productTitle: "実質手取りの地図",
  productDescription: "同じテーマをKindle本でまとめて読めます。",
};

function ids() {
  let count = 0;
  return () => `00000000-0000-4000-8000-${String(++count).padStart(12, "0")}`;
}

test("an existing versioned magazine or site card is not appended again", () => {
  const original = applyNavigationFooter('<p>本文</p>', plan, { idFactory: ids() }).body;
  const versioned = original.replaceAll(plan.magazineUrl, `${plan.magazineUrl}?s47_ogp=abcdef012345`)
    .replaceAll(plan.siteUrl, `${plan.siteUrl}?s47_ogp=abcdef012345`);
  const result = applyNavigationFooter(versioned, plan, { idFactory: ids() });
  assert.equal(result.changed, false);
  assert.equal(result.body, versioned);
});

test("an unrelated query does not count as the canonical footer destination", () => {
  const body = externalCard(`${plan.siteUrl}?different=1`, '別ページ', '', ids());
  const result = applyNavigationFooter(body, { siteUrl: plan.siteUrl }, { idFactory: ids() });
  assert.equal(result.addedSite, true);
});

test("obsolete cards can be repaired after image URL versioning", () => {
  const body = externalCard(`${plan.siteUrl}?s47_ogp=abcdef012345`, '旧カード', '', ids());
  const result = applyPublishedLinkRepairs(body, [{ mode: 'replace-card', fromUrl: plan.siteUrl,
    toUrl: 'https://stats47.jp/themes/climate', linkText: '気候' }]);
  assert.equal(result.changed, true);
  assert.doesNotMatch(result.body, /annual-sunshine-duration|s47_ogp/);
  assert.match(result.body, /themes\/climate/);
});

test("the homepage card is not duplicated before or after image versioning", () => {
  for (const url of ['https://stats47.jp', 'https://stats47.jp/?s47_ogp=abcdef012345']) {
    const body = externalCard(url, 'stats47', '', ids());
    const result = applyNavigationFooter(body, { siteUrl: 'https://stats47.jp' }, { idFactory: ids() });
    assert.equal(result.body, body);
    assert.equal(result.addedSite, false);
  }
});

test("homepage card repair recognizes the slash added by URL serialization", () => {
  const body = externalCard('https://stats47.jp/?s47_ogp=abcdef012345', '旧カード', '', ids());
  const result = applyPublishedLinkRepairs(body, [{ mode: 'replace-card', fromUrl: 'https://stats47.jp',
    toUrl: 'https://stats47.jp/themes/climate', linkText: '気候' }]);
  assert.equal(result.changed, true);
  assert.doesNotMatch(result.body, /s47_ogp|旧カード/);
});

test("clean note URL accepts a query-free HTTPS card URL", () => {
  assert.equal(
    assertCleanCardUrl("https://note.com/stats47/n/n023501038bd5", "note.com"),
    "https://note.com/stats47/n/n023501038bd5",
  );
});

test("card URL rejects query attribution because note cards require clean URLs", () => {
  assert.throws(
    () => assertCleanCardUrl("https://note.com/stats47/n/n023501038bd5?utm_source=note", "note.com"),
    /query\/hash/,
  );
});

test("product card encodes article attribution in a clean path", () => {
  assert.equal(
    buildNoteProductCardUrl(
      "/products/kindle-k-s1-02",
      "https://note.com/stats47/n/n68f5e09c8d62",
    ),
    "https://stats47.jp/products/kindle-k-s1-02/from/note/n68f5e09c8d62",
  );
  assert.throws(() =>
    buildNoteProductCardUrl(
      "/products/kindle-k-s1-02?utm_source=note",
      "https://note.com/stats47/n/n68f5e09c8d62",
    ),
  );
});

test("footer adds note, magazine, site and product cards without UTM", () => {
  const result = applyNavigationFooter("<p>本文</p>", plan, { idFactory: ids() });
  assert.equal(result.addedNextNote, true);
  assert.equal(result.addedMagazine, true);
  assert.equal(result.addedSite, true);
  assert.equal(result.addedProduct, true);
  assert.match(result.body, /embedded-service="note"/);
  assert.match(result.body, /embedded-service="external-article"/);
  assert.doesNotMatch(result.body, /utm_/);
});

test("an existing stats47 link does not suppress the catalog-selected site card", () => {
  const result = applyNavigationFooter(
    '<p><a href="https://stats47.jp/ranking/another">既存リンク</a></p>',
    plan,
    { idFactory: ids() },
  );
  assert.equal(result.addedSite, true);
  assert.equal(result.addedProduct, true);
  assert.match(result.body, /annual-sunshine-duration/);
});

test("the exact catalog-selected site URL remains idempotent", () => {
  const result = applyNavigationFooter(
    `<p><a href="${plan.siteUrl}">既存の主着地</a></p>`,
    plan,
    { idFactory: ids() },
  );
  assert.equal(result.addedSite, false);
  assert.equal(result.addedProduct, true);
});

test("plain stats47 text is not mistaken for a clickable site link", () => {
  const result = applyNavigationFooter("<p>詳しくは https://stats47.jp を参照</p>", plan, { idFactory: ids() });
  assert.equal(result.addedSite, true);
});

test("footer supports a site-only plan", () => {
  const result = applyNavigationFooter("<p>本文</p>", {
    siteUrl: "https://stats47.jp",
    siteTitle: "統計で見る都道府県",
    siteDescription: "47都道府県のデータを探せます。",
  }, { idFactory: ids() });
  assert.equal(result.addedNextNote, false);
  assert.equal(result.addedMagazine, false);
  assert.equal(result.addedSite, true);
  assert.equal(result.addedProduct, false);
  assert.match(result.body, /<em>stats47\.jp<\/em>/);
});

test("footer application is idempotent for navigation URLs", () => {
  const first = applyNavigationFooter("<p>本文</p>", plan, { idFactory: ids() });
  const second = applyNavigationFooter(first.body, plan, { idFactory: ids() });
  assert.equal(second.changed, false);
  assert.equal(second.body, first.body);
});

test("legacy free preview receives missing navigation before its separator", () => {
  const separator = "11111111-1111-4111-8111-111111111111";
  const publicBody = `<p>公開本文</p><hr name="${separator}" id="${separator}">`;
  const fullBody = `${publicBody}<p>境界後本文</p>`;
  const result = applyVisibleNavigationBeforeSeparator(fullBody, publicBody, separator, plan, { idFactory: ids() });
  assert.equal(result.changed, true);
  assert.ok(result.body.indexOf(plan.nextNoteUrl) < result.body.indexOf(separator));
  assert.match(result.body, /境界後本文/);
});

test("legacy stats47 HTTP links are normalized to HTTPS", () => {
  assert.equal(
    normalizeLegacyStats47Links('<a href="http://stats47.jp/ranking/a">a</a><a href="http://www.stats47.jp/blog">b</a>'),
    '<a href="https://stats47.jp/ranking/a">a</a><a href="https://stats47.jp/blog">b</a>',
  );
});

test("editor-only card metadata drift does not masquerade as an authored draft", () => {
  const published = '<p name="a" id="a"><a href="https://stats47.jp" rel="nofollow" target="_blank">本文</a></p><figure name="b" data-src="https://stats47.jp/ranking/a" embedded-service="external-article"><strong>旧タイトル</strong><em>旧説明</em></figure>';
  const draft = '<p id="c" name="c"><a href="https://stats47.jp" target="_blank" rel="nofollow">本文</a></p><figure id="d" data-src="https://stats47.jp/ranking/a" embedded-content-key="emb1" embedded-service="external-article"><strong>新タイトル</strong><em>新説明</em></figure>';
  assert.equal(canonicalizeNoteEditorBody(published), canonicalizeNoteEditorBody(draft));
});

test("adjacent identical links from the public API equal the editor's merged link", () => {
  const published = '<p><a href="https://stats47.jp/blog/aomori-food-culture">青森県の食</a><a href="https://stats47.jp/blog/aomori-food-culture">卓</a></p>';
  const editor = '<p><a href="https://stats47.jp/blog/aomori-food-culture">青森県の食卓</a></p>';
  assert.equal(canonicalizeNoteEditorBody(published), canonicalizeNoteEditorBody(editor));
});

test("published link repair replaces every exact legacy URL", () => {
  const result = applyPublishedLinkRepairs(
    '<p><a href="https://stats47.jp/ranking/population">人口</a></p>',
    [{
      mode: "replace-url",
      fromUrl: "https://stats47.jp/ranking/population",
      toUrl: "https://stats47.jp/ranking/total-population",
    }],
  );
  assert.equal(result.changed, true);
  assert.doesNotMatch(result.body, /ranking\/population/);
  assert.match(result.body, /ranking\/total-population/);
});

test("published link repair leaves longer URLs that only share the prefix", () => {
  // 2026-11-13 の実例: d-engel-coefficient-income の本文は置換元を前方一致で含む別の正常なリンクを 6 か所持つ。
  const body = '<p><a href="https://stats47.jp/ranking/food-expenditure">食料費</a>'
    + '<a href="https://stats47.jp/ranking/food-expenditure?s47_ogp=863bf50747b3">カード</a>'
    + '<a href="https://stats47.jp/ranking/food-expenditure-ratio-multi-person-households">エンゲル係数</a></p>';
  const repairs = [{
    mode: "replace-url",
    fromUrl: "https://stats47.jp/ranking/food-expenditure",
    toUrl: "https://stats47.jp/ranking/food-expenditure-total",
  }];
  const result = applyPublishedLinkRepairs(body, repairs);
  assert.equal(result.changed, true);
  assert.match(result.body, /href="https:\/\/stats47\.jp\/ranking\/food-expenditure-total"/);
  assert.match(result.body, /food-expenditure-total\?s47_ogp=863bf50747b3/);
  assert.match(result.body, /food-expenditure-ratio-multi-person-households"/);
  assert.doesNotMatch(result.body, /food-expenditure-total-ratio/);
  // 置換先が置換元を前方一致で含んでも、直した後の本文は「修復済み」と読める (流し直しで止まらない)。
  assert.equal(includesExactUrl(result.body, repairs[0].fromUrl), false);
  assert.equal(includesExactUrl(result.body, repairs[0].toUrl), true);
  assert.equal(applyPublishedLinkRepairs(result.body, repairs).changed, false);
});

test("published card repair removes stale embed metadata and keeps a clean link", () => {
  const result = applyPublishedLinkRepairs(
    '<h3 name="h" id="h">バイオマス発電施設数</h3><figure name="f" id="f" data-src="https://stats47.jp/ranking/biomass-power-station-count" embedded-service="external-article"><a href="https://stats47.jp/ranking/biomass-power-station-count">old</a></figure>',
    [{
      mode: "replace-card",
      fromUrl: "https://stats47.jp/ranking/biomass-power-station-count",
      toUrl: "https://stats47.jp/category/energy",
      linkText: "エネルギー・水の都道府県データをもっと見る",
      headingFrom: "バイオマス発電施設数",
      headingTo: "関連するエネルギーデータ",
    }],
  );
  assert.doesNotMatch(result.body, /biomass-power-station-count|embedded-service/);
  assert.match(result.body, /関連するエネルギーデータ/);
  assert.match(result.body, /href="https:\/\/stats47\.jp\/category\/energy"/);
});

test("resolveProductCardText resolves the real storefront record, not a magazine-derived placeholder", () => {
  const result = resolveProductCardText(REAL_PRODUCT_TARGET, STOREFRONT_PATH);
  assert.equal(typeof result.title, "string");
  assert.equal(typeof result.description, "string");
  assert.ok(result.title.length > 0 && result.description.length > 0);
  // 旧バグの生成規則 (`${マガジン名}の商品・書籍`) の形と一致しないことを確認する。
  assert.doesNotMatch(result.title, /の商品・書籍$/);
  assert.notEqual(result.title, WRONG_MAGAZINE_DERIVED_TITLE);
  assert.notEqual(result.description, WRONG_GENERIC_DESCRIPTION);
});

test("resolveProductCardText fails fast when the productTarget path is malformed", () => {
  assert.throws(
    () => resolveProductCardText(`${REAL_PRODUCT_TARGET}?utm_source=note`, STOREFRONT_PATH),
    /商品導線pathが不正/,
  );
});

test("resolveProductCardText fails fast when no storefront product matches the slug", () => {
  assert.throws(
    () => resolveProductCardText("/products/this-slug-does-not-exist", STOREFRONT_PATH),
    /商品ストアに productTarget が見つかりません/,
  );
});

test("regenerate-card repair is idempotent once the card already shows the real product text", () => {
  const { title, description } = resolveProductCardText(REAL_PRODUCT_TARGET, STOREFRONT_PATH);
  const url = "https://stats47.jp/products/kindle-k-s1-01/from/note/n023501038bd5";
  const correctBody = `<p>本文</p>${externalCard(url, title, description, ids())}`;
  const result = applyPublishedLinkRepairs(
    correctBody,
    [{ mode: "regenerate-card", fromUrl: url, title, description }],
    { idFactory: ids() },
  );
  assert.equal(result.changed, false);
  assert.equal(result.body, correctBody);
  assert.equal(result.repairs[0].changed, false);
});

test("regenerate-card repair rewrites a magazine-derived wrong title while keeping the external-article card", () => {
  const { title, description } = resolveProductCardText(REAL_PRODUCT_TARGET, STOREFRONT_PATH);
  const url = "https://stats47.jp/products/kindle-k-s1-01/from/note/n023501038bd5";
  const wrongBody = `<p>本文</p>${externalCard(url, WRONG_MAGAZINE_DERIVED_TITLE, WRONG_GENERIC_DESCRIPTION, ids())}`;
  const result = applyPublishedLinkRepairs(
    wrongBody,
    [{ mode: "regenerate-card", fromUrl: url, title, description }],
    { idFactory: ids() },
  );
  assert.equal(result.changed, true);
  assert.match(result.body, /embedded-service="external-article"/);
  assert.doesNotMatch(result.body, /家計・所得・物価の商品・書籍/);
  assert.match(result.body, new RegExp(title.replace(/[.*+?^${}()|[\]\\—]/g, "\\$&")));
});

test("regenerate-card repair is a no-op when the target card is absent from the body (本文差し替え直後など、新規追加は applyNavigationFooter に委ねる)", () => {
  const { title, description } = resolveProductCardText(REAL_PRODUCT_TARGET, STOREFRONT_PATH);
  const body = "<p>関係ないカードだけの本文</p>";
  const result = applyPublishedLinkRepairs(
    body,
    [{
      mode: "regenerate-card",
      fromUrl: "https://stats47.jp/products/kindle-k-s1-01/from/note/n023501038bd5",
      title,
      description,
    }],
  );
  assert.strictEqual(result.body, body);
  assert.strictEqual(result.changed, false);
});

test("footer adds the magazine's paid dataset card and does not duplicate an existing 次に読む heading", () => {
  const datasetPlan = {
    ...plan,
    datasets: [{
      noteUrl: "https://note.com/stats47/n/na416c57e461c",
      noteKey: "na416c57e461c",
      lead: datasetCardLead("教育費は8.7倍違う"),
    }],
  };
  const first = applyNavigationFooter("<p>本文</p>", datasetPlan, { idFactory: ids() });
  assert.equal(first.addedDataset, true);
  assert.match(first.body, /data-src="https:\/\/note\.com\/stats47\/n\/na416c57e461c"/);
  assert.match(first.body, /関連するデータを手元で使う/);
  assert.doesNotMatch(first.body, /この記事の元データ/);
  assert.equal((first.body.match(/次に読む<\/h2>/g) || []).length, 1);

  // 既に next/magazine/site/product のフッターを持つ公開記事へ dataset 枠だけを後から足す
  const existing = applyNavigationFooter("<p>本文</p>", plan, { idFactory: ids() });
  const added = applyNavigationFooter(existing.body, datasetPlan, { idFactory: ids() });
  assert.equal(added.changed, true);
  assert.equal(added.addedDataset, true);
  assert.equal(added.addedNextNote, false);
  assert.equal((added.body.match(/次に読む<\/h2>/g) || []).length, 1, "見出しを二重に作らない");
  assert.equal((added.body.match(/<hr\b/g) || []).length, 1);
  const again = applyNavigationFooter(added.body, datasetPlan, { idFactory: ids() });
  assert.equal(again.changed, false, "dataset 枠も冪等");
});

test("a body that already carries a 深掘り card to a different article does not get a second one", () => {
  const first = applyNavigationFooter("<p>本文</p>", plan, { idFactory: ids() });
  const repick = { ...plan, nextNoteUrl: "https://note.com/stats47/n/nffffffffffff", nextNoteKey: "nffffffffffff" };
  const second = applyNavigationFooter(first.body, repick, { idFactory: ids() });
  assert.equal(second.changed, false);
  assert.equal((second.body.match(/もう一歩深掘りする/g) || []).length, 1);
  assert.equal(second.addedNextNote, false);
});

test("duplicated 次に読む headings collapse to one while every card is kept", () => {
  const first = applyNavigationFooter("<p>本文</p>", { ...plan, productUrl: null }, { idFactory: ids() });
  // 09-16 の一括追加を模す: 2 つ目のフッター見出し + 商品カード
  const doubled = applyNavigationFooter(first.body, { productUrl: plan.productUrl, productTitle: plan.productTitle, productDescription: plan.productDescription }, { idFactory: ids() });
  // 当時の実装はここで 2 個目の <hr><h2> を積んだ。今は 1 個に畳まれるので、擬似的に二重化した本文を作る
  const legacy = doubled.body.replace(/(<p name="[^"]+" id="[^"]+"><strong>このテーマをまとめて読む・使う)/, '<p name="x" id="x"><br></p><hr name="y" id="y"><h2 name="z" id="z">次に読む</h2>$1');
  assert.equal((legacy.match(/次に読む<\/h2>/g) || []).length, 2);
  const fixed = collapseDuplicateFooterHeadings(legacy);
  assert.equal((fixed.match(/次に読む<\/h2>/g) || []).length, 1);
  assert.equal((fixed.match(/<hr\b/g) || []).length, 1);
  assert.equal((fixed.match(/embedded-service="(?:note|external-article)"/g) || []).length, (legacy.match(/embedded-service="(?:note|external-article)"/g) || []).length, "カードは 1 枚も消えない");
  const viaFooter = applyNavigationFooter(legacy, { productUrl: plan.productUrl, productTitle: plan.productTitle, productDescription: plan.productDescription }, { idFactory: ids() });
  assert.equal(viaFooter.changed, true);
  assert.equal(viaFooter.dedupedFooterHeading, true);
  assert.equal(applyNavigationFooter(viaFooter.body, {}, { idFactory: ids() }).changed, false, "畳んだ後は冪等");
});

test("legacy free preview with a duplicated footer heading is collapsed across the whole body without extending it", () => {
  const visible = '<p name="a" id="a">本文</p><hr name="h1" id="h1"><h2 name="t1" id="t1">次に読む</h2><p name="c1" id="c1">カード1</p><p name="x" id="x"><br></p><hr name="h2" id="h2"><h2 name="t2" id="t2">次に読む</h2><p name="c2" id="c2">カード2</p>';
  const hidden = '<p name="sep" id="sep">試し読みの続き</p>';
  const result = applyVisibleNavigationBeforeSeparator(visible + hidden, visible, "sep", {}, { idFactory: ids() });
  assert.equal(result.changed, true);
  assert.equal((result.body.match(/次に読む<\/h2>/g) || []).length, 1);
  assert.ok(result.body.endsWith(hidden), "境界より後ろは触らない");
  assert.ok(result.body.includes("カード1") && result.body.includes("カード2"));
});

test("regenerate-card leaves a correctly-addressed card alone when note returned it without any text", () => {
  const url = "https://stats47.jp/products/kindle-k-s1-01/from/note/n68f5e09c8d62";
  const stripped = `<figure name="f" id="f" data-src="${url}" data-identifier="null" embedded-service="external-article" embedded-content-key="emb1">\n<a href="${url}" rel="nofollow noopener" target="_blank"></a>\n</figure>`;
  const result = applyPublishedLinkRepairs(stripped, [{ mode: "regenerate-card", fromUrl: url, title: "実質手取りの地図", description: "説明" }]);
  assert.equal(result.changed, false);
  assert.equal(result.body, stripped);
});

test("forceRegenerateCards issues a fresh embedded-content-key even when the card text already matches (note が古い key を再解決しないための一回限りの手段)", () => {
  const { title, description } = resolveProductCardText(REAL_PRODUCT_TARGET, STOREFRONT_PATH);
  const url = "https://stats47.jp/products/kindle-k-s1-01/from/note/n023501038bd5";
  // idFactory を共有し、修復呼び出し側のカウンタが「初期生成時」から続くようにする
  // (別々に ids() を呼ぶと両方 1 から始まり、同じ key が再生成されて偽陽性の pass になる)。
  const sharedIdFactory = ids();
  const correctBody = `<p>本文</p>${externalCard(url, title, description, sharedIdFactory)}`;
  // ids() は counter を末尾にしか反映しないため、externalCard の embed (.slice(0,12)) は
  // どの呼び出しでも "emb000000000000" に潰れる。差分を見るなら truncate されない name= 属性を使う。
  const oldName = correctBody.match(/<figure name="([^"]+)"/)[1];
  const result = applyPublishedLinkRepairs(
    correctBody,
    [{ mode: "regenerate-card", fromUrl: url, title, description }],
    { idFactory: sharedIdFactory, forceRegenerateCards: true },
  );
  assert.equal(result.changed, true);
  assert.equal(result.repairs[0].changed, true);
  const newName = result.body.match(/<figure name="([^"]+)"/)[1];
  assert.notEqual(newName, oldName);
  assert.match(result.body, /data-src="https:\/\/stats47\.jp\/products\/kindle-k-s1-01\/from\/note\/n023501038bd5"/);
});

test("forceRegenerateCards also replaces a card that note is currently returning without visible text", () => {
  const url = "https://stats47.jp/products/kindle-k-s1-01/from/note/n68f5e09c8d62";
  const stripped = `<figure name="f" id="f" data-src="${url}" data-identifier="null" embedded-service="external-article" embedded-content-key="emb1">\n<a href="${url}" rel="nofollow noopener" target="_blank"></a>\n</figure>`;
  const result = applyPublishedLinkRepairs(
    stripped,
    [{ mode: "regenerate-card", fromUrl: url, title: "実質手取りの地図", description: "説明" }],
    { forceRegenerateCards: true },
  );
  assert.equal(result.changed, true);
  assert.match(result.body, /実質手取りの地図/);
  assert.doesNotMatch(result.body, /embedded-content-key="emb1"/);
});

// PRODUCT-REFERRAL-MEASURE-01: note → サイトの逆向きの送客を記事キーで数える (config/inbound-utm.mjs)
test("addNoteTextLinkUtm: 本文のテキストリンクだけに記事キーの UTM を付け、カードと他サイトは触らない", async () => {
  const { addNoteTextLinkUtm } = await import("../lib/navigation-footer.mjs");
  const card = '<figure name="c" id="c" data-src="https://stats47.jp/ranking/total-population" embedded-service="external-article"><a href="https://stats47.jp/ranking/total-population">card</a></figure>';
  const body = `<p>詳しくは<a href="https://stats47.jp/ranking/total-population" target="_blank">総人口</a>と<a href="https://www.e-stat.go.jp/">e-Stat</a></p>${card}`;
  const out = addNoteTextLinkUtm(body, "n03e45e40d3a7");
  assert.match(out, /href="https:\/\/stats47\.jp\/ranking\/total-population\?utm_source=note&amp;utm_medium=referral&amp;utm_campaign=note_article&amp;utm_content=n03e45e40d3a7"/);
  assert.ok(out.includes(card), "カードは clean URL のまま");
  assert.ok(out.includes('href="https://www.e-stat.go.jp/"'));
  assert.equal(addNoteTextLinkUtm(out, "n03e45e40d3a7"), out, "何度流しても変わらない");
  assert.throws(() => addNoteTextLinkUtm(body, "recovered-n03e45e40d3a7"), /記事キー/);
});

test("applyNavigationFooter: UTM を付けた本文リンクがあっても、同じ着地のカードを二重に足さない判定は変わらない", async () => {
  const { applyNavigationFooter } = await import("../lib/navigation-footer.mjs");
  let n = 0;
  const idFactory = () => `00000000-0000-4000-8000-${String(++n).padStart(12, "0")}`;
  const body = '<p><a href="https://stats47.jp/ranking/total-population">総人口</a></p>';
  const out = applyNavigationFooter(body, { sourceNoteKey: "n03e45e40d3a7", siteUrl: "https://stats47.jp/ranking/total-population",
    siteTitle: "t", siteDescription: "d" }, { idFactory });
  assert.equal(out.addedSite, false);
  assert.match(out.body, /utm_content=n03e45e40d3a7/);
});

test("公開済みの本文に残る「この記事の元データ」の文言だけを置き換え、カードの行き先は変えない", () => {
  // マガジンに 1 本の有料記事を全無料記事へ付けるので、県民所得の記事が「服や靴の価格」を元データと案内していた
  const card = '<figure data-src="https://note.com/stats47/n/n317c673b1e81" embedded-service="note"></figure>';
  const legacy = '<p>本文</p><p name="a" id="a"><strong>この記事の元データを手元で使う</strong><br>「服や靴の価格」で、この記事の元データを手元で開ける形で配布しています。</p>' + card;
  const rewritten = rewriteLegacyDatasetCardWording(legacy);
  assert.match(rewritten, /<strong>関連するデータを手元で使う<\/strong><br>「服や靴の価格」で、同じテーマのデータを手元で開ける形で配布しています。/);
  assert.ok(rewritten.includes(card));
  assert.strictEqual(rewriteLegacyDatasetCardWording(rewritten), rewritten);
  // フッターの適用が旧文言の記事を「変更あり」として拾う (行き先の URL は既にあるのでカードは足さない)
  const applied = applyNavigationFooter(legacy, { datasets: [{ noteUrl: "https://note.com/stats47/n/n317c673b1e81", noteKey: "n317c673b1e81", lead: datasetCardLead("服や靴の価格") }] }, { idFactory: ids() });
  assert.equal(applied.changed, true);
  assert.equal(applied.addedDataset, false);
  assert.strictEqual(applied.body, rewritten);
});

test("空のカード要素の中の空白の有無は、執筆内容の差として扱わない", () => {
  // 編集画面は <figure ...> </figure>、公開 API は <figure ...></figure> を返し、この 1 文字で公開記事の更新が止まった
  const published = '<p>本文</p><figure name="a" id="a" data-src="https://note.com/stats47/n/nabc" data-identifier="nabc" embedded-service="note"></figure>';
  const editor = '<p>本文</p><figure name="b" id="b" data-src="https://note.com/stats47/n/nabc" data-identifier="nabc" embedded-service="note">\n</figure>';
  assert.strictEqual(canonicalizeNoteEditorBody(editor), canonicalizeNoteEditorBody(published));
  // 文章が違えば別内容のまま
  assert.notStrictEqual(canonicalizeNoteEditorBody(editor.replace("本文", "別の本文")), canonicalizeNoteEditorBody(published));
});

test("説明文の言い回しが違う旧文言 (表計算ソフトで開ける形で) も置き換え、本文の地の文は変えない", () => {
  // 2026-11-11: ぎょうざの記事で見出しだけが替わり、説明文に「この記事の元データを表計算ソフトで…」が残った
  const legacy = '<p><strong>この記事の元データを手元で使う</strong><br>「家計データセット」で、この記事の元データを表計算ソフトで開ける形で配布しています。</p>';
  const rewritten = rewriteLegacyDatasetCardWording(legacy);
  assert.doesNotMatch(rewritten, /この記事の元データ/);
  assert.match(rewritten, /「家計データセット」で、同じテーマのデータを表計算ソフトで開ける形で配布しています。/);
  const prose = "<p>この記事の元データを確かめると、定義が違っていました。</p>";
  assert.strictEqual(rewriteLegacyDatasetCardWording(prose), prose);
});

// 2026-12-04 に売れていない有料記事 79 本を note から削除した後、無料記事 114 本に残ったカードを外す。
const DELETED = "n137cfc540d23";
const KEPT = "ne47eb45f8a15";
const card = (id) => `<figure name="f" id="f" data-src="https://note.com/stats47/n/${id}" data-identifier="${id}" embedded-service="note" embedded-content-key="emb1"> </figure>`;
const lead = (heading) => `<p name="l" id="l"><strong>${heading}</strong><br>「題」で、この記事の元データを手元で開ける形で配布しています。</p>`;
const blank = `<p name="b" id="b"><br></p>`;

test("a deleted article's card and its lead paragraph are removed, other cards and the footer heading stay", () => {
  const body = `<hr><h2 name="h" id="h">次に読む</h2>${lead("この記事の元データを手元で使う")}${blank}${card(DELETED)}${lead("もう一歩深掘りする")}${card(KEPT)}`;
  const out = removeDeletedNoteReferences(body, [DELETED]);
  assert.equal(out, `<hr><h2 name="h" id="h">次に読む</h2>${lead("もう一歩深掘りする")}${card(KEPT)}`);
});

test("a hand-written data guide (intro, heading, card) is removed as one block", () => {
  const body = `<p>前</p><p><br>全品目のデータ（CSV）は、こちらの記事で公開しています。</p><h3>データ（CSV）を入手する</h3>${card(DELETED)}<p><strong><br>stats47</strong> は可視化サービスです。</p>`;
  assert.equal(removeDeletedNoteReferences(body, [DELETED]), `<p>前</p><p><strong><br>stats47</strong> は可視化サービスです。</p>`);
});

test("a paragraph that only links to a deleted article is removed with its intro", () => {
  const body = `<p>前</p><p>データは、こちらの記事で公開しています。</p><p><a href="https://note.com/stats47/n/${DELETED}" target="_blank">入手する</a></p><p>後</p>`;
  assert.equal(removeDeletedNoteReferences(body, [DELETED]), `<p>前</p><p>後</p>`);
});

test("the remove-deleted-note repair is a no-op on a body that no longer references the article", () => {
  const body = `${lead("もう一歩深掘りする")}${card(KEPT)}`;
  const result = applyPublishedLinkRepairs(body, [{ mode: "remove-deleted-note", noteId: DELETED, fromUrl: `https://note.com/stats47/n/${DELETED}` }]);
  assert.equal(result.body, body);
  assert.equal(result.repairs[0].changed, false);
  assert.throws(() => removeDeletedNoteReferences(body, ["https://note.com/x"]), /記事 ID が不正/);
});
