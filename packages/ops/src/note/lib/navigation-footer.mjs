import { randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { SITE_ORIGIN } from "../../../../types/mirror/site-config.cjs";
import { noteInboundUrl } from "../../../../../config/inbound-utm.mjs";

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

export function assertCleanCardUrl(rawUrl, allowedHost) {
  const url = new URL(rawUrl);
  if (url.protocol !== "https:") throw new Error(`カードURLはHTTPS必須: ${rawUrl}`);
  if (url.search || url.hash) throw new Error(`カードURLにquery/hashを付けない: ${rawUrl}`);
  if (url.hostname !== allowedHost) throw new Error(`カードURLのhostが不正: ${rawUrl}`);
  return url.toString().replace(/\/$/, "");
}

/** query を使えない note カード向けに、記事別の clean 計測パスを作る。 */
export function buildNoteProductCardUrl(productTarget, noteUrl) {
  if (!/^\/products\/[a-z0-9-]+$/.test(productTarget)) {
    throw new Error(`商品導線pathが不正: ${productTarget}`);
  }
  const source = new URL(noteUrl);
  if (source.protocol !== "https:" || source.hostname !== "note.com") {
    throw new Error(`note URLが不正: ${noteUrl}`);
  }
  const noteKey = source.pathname.match(/\/n\/(n[0-9a-f]+)$/i)?.[1];
  if (!noteKey) throw new Error(`note keyを抽出できません: ${noteUrl}`);
  return assertCleanCardUrl(
    `${SITE_ORIGIN}${productTarget}/from/note/${noteKey}`,
    "stats47.jp",
  );
}

function parseJsonStringLiteral(raw) {
  return JSON.parse(`"${raw}"`);
}

function readStorefrontField(block, field) {
  const match = block.match(new RegExp(`"${field}":\\s*"((?:[^"\\\\]|\\\\.)*)"`));
  return match ? parseJsonStringLiteral(match[1]) : null;
}

/**
 * note商品カードのtitle/descriptionを、マガジン名の代用ではなく
 * 実商品SSOT (storefront.generated.ts) から解決する。見つからなければ fail-fast する。
 * storefrontPath = storefront.generated.ts のパス (呼ぶ側が渡す。packages はリポジトリの配置を持たない)。
 */
export function resolveProductCardText(productTarget, storefrontPath) {
  const slug = String(productTarget || "").match(/^\/products\/([a-z0-9-]+)$/)?.[1];
  if (!slug) throw new Error(`商品導線pathが不正: ${productTarget}`);
  if (!storefrontPath) throw new Error("storefrontPath が渡されていない");
  const source = readFileSync(storefrontPath, "utf8");
  for (const match of source.matchAll(/\{[^{}]*\}/g)) {
    const block = match[0];
    if (readStorefrontField(block, "slug") !== slug) continue;
    const title = readStorefrontField(block, "title");
    const description = readStorefrontField(block, "description");
    if (title && description) return { title, description };
  }
  throw new Error(`商品ストアに productTarget が見つかりません: ${productTarget}`);
}

export function normalizeLegacyStats47Links(body) {
  return String(body).replace(/http:\/\/(?:www\.)?stats47\.jp/gi, SITE_ORIGIN);
}

/** note が自動再生成するカード文言・属性だけを除き、執筆本文の同一性を比較できる形にする。 */
export function canonicalizeNoteEditorBody(body) {
  let canonical = String(body || "")
    .replace(
      /<figure\b([^>]*embedded-service="external-article"[^>]*)>[\s\S]*?<\/figure>/g,
      (_match, attributes) => `<figure data-src="${attributes.match(/data-src="([^"]+)"/)?.[1] || ""}"></figure>`,
    )
    .replace(/\s+(?:name|id|embedded-content-key|target|rel)="[^"]*"/g, "")
    .replace(/\s+/g, " ")
    // 中身が空のカード (figure) に編集画面は空白を 1 つ入れ、公開 API は入れないことがある (2026-11-11 に県民所得の記事の更新がこの 1 文字で止まった)
    .replace(/> <\/figure>/g, "></figure>")
    .trim();
  // note の公開APIは同じリンクを隣接a要素へ分割することがある一方、
  // 編集画面は1要素へ再結合する。URLと表示文字列が同一なら執筆内容の差ではない。
  let previous;
  do {
    previous = canonical;
    canonical = canonical.replace(
      /<a href="([^"]+)">([\s\S]*?)<\/a><a href="\1">([\s\S]*?)<\/a>/g,
      '<a href="$1">$2$3</a>',
    );
  } while (canonical !== previous);
  return canonical;
}

function attrs(id) {
  return `name="${id}" id="${id}"`;
}

function noteCard(url, noteKey, idFactory) {
  const id = idFactory();
  const embed = `emb${idFactory().replaceAll("-", "").slice(0, 12)}`;
  return `<figure ${attrs(id)} data-src="${escapeHtml(url)}" data-identifier="${escapeHtml(noteKey)}" embedded-service="note" embedded-content-key="${embed}">\n</figure>`;
}

export function externalCard(url, title, description, idFactory) {
  const id = idFactory();
  const embed = `emb${idFactory().replaceAll("-", "").slice(0, 12)}`;
  const hostname = new URL(url).hostname;
  return `<figure ${attrs(id)} data-src="${escapeHtml(url)}" data-identifier="null" embedded-service="external-article" embedded-content-key="${embed}">\n<a href="${escapeHtml(url)}" rel="nofollow noopener" target="_blank">\n<strong>${escapeHtml(title)}</strong>\n<em>${escapeHtml(description)}</em>\n<em>${escapeHtml(hostname)}</em>\n</a><a href="${escapeHtml(url)}" rel="nofollow noopener" target="_blank"></a>\n</figure>`;
}

function hasUrl(body, url) {
  const target = new URL(url).href;
  return [...body.matchAll(/\b(?:data-src|href)="([^"]*)"/g)].some((match) => {
    try {
      const candidate = new URL(match[1].replaceAll('&amp;', '&'));
      candidate.searchParams.delete('s47_ogp');
      // 本文リンクに付けた記事キーの UTM (addNoteTextLinkUtm) は同じリンクとみなす
      for (const key of [...candidate.searchParams.keys()]) if (key.startsWith('utm_')) candidate.searchParams.delete(key);
      return candidate.href === target;
    } catch { return false; }
  });
}

function escapeRegExp(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * URL が「その URL 自身」として現れる箇所だけに一致する。`/ranking/food-expenditure` が
 * `/ranking/food-expenditure-ratio-…` や置換先の `/ranking/food-expenditure-total` の前方一致として
 * 拾われないよう、直後にパスの続きの文字が来る箇所を除く (query・hash・引用符・空白は URL の終わり)。
 */
function exactUrlPattern(url) {
  return new RegExp(`${escapeRegExp(url)}(?![A-Za-z0-9_~%/-])`, "g");
}

export function includesExactUrl(body, url) {
  return exactUrlPattern(url).test(String(body));
}

function figureByDataSrcPattern(url) {
  const rootSlash = new URL(url).pathname === '/' ? '\\/?' : '';
  return new RegExp(`<figure\\b[^>]*\\bdata-src="${escapeRegExp(url)}${rootSlash}(?:\\?s47_ogp=[a-f0-9]{12})?"[^>]*>[\\s\\S]*?<\\/figure>`, "g");
}

/**
 * 公開本文に残る既知の旧URLだけを catalog 契約に従って修復する。
 * forceRegenerateCards: true の場合、regenerate-card は文言一致を見ずに毎回新しい
 * embedded-content-key を発行する。note は同一 key を再解決しないらしく (2026-09-20 実測:
 * 発行から5日経過・週次規模の再発行を経ても embedded_contents に一度も登録されなかった)、
 * OGP 側の原因を直した直後に一度だけ全カードへ新しい解決機会を与えるための一回限りの手段。
 * 通常運用 (週次 check・通常 commit) では false のまま、文言一致による無変更判定を維持する。
 */
/** 削除済み記事のカードの直前に付けた説明段落の見出し (「<strong>見出し</strong><br>「題」で…」の形)。 */
const DELETED_CARD_LEAD_HEADINGS = ["この記事の元データを手元で使う", "もう一歩深掘りする", "関連するデータを手元で使う"];
const REMOVED = "\u0000";

/**
 * 公開本文から、note で削除した記事 (noteId) への参照を外す (2026-12-04 の売れていない有料記事の削除の後始末)。
 * 外すもの: その記事の note カード、カード直前の説明段落 (見出しが DELETED_CARD_LEAD_HEADINGS のもの)、
 * その記事へのリンクだけの段落、外した要素の直前にある案内の見出しと「こちらの記事」で始まる紹介文。
 * 外した要素の前後にある空段落は残す (本文のほかの部分の間隔を変えない)。
 */
export function removeDeletedNoteReferences(body, noteIds) {
  let output = String(body);
  const blank = String.raw`<p\b[^>]*>\s*<br>\s*<\/p>\s*`;
  const heads = DELETED_CARD_LEAD_HEADINGS.map(escapeRegExp).join("|");
  for (const noteId of noteIds) {
    if (!/^n[0-9a-f]{12}$/.test(noteId)) throw new Error(`note の記事 ID が不正: ${noteId}`);
    const figure = String.raw`<figure\b[^>]*\bdata-identifier="${noteId}"[^>]*>[\s\S]*?<\/figure>`;
    output = output
      .replace(new RegExp(String.raw`<p\b[^>]*><strong>(?:${heads})<\/strong><br>(?:(?!<\/p>)[\s\S])*<\/p>\s*(?:${blank})*${figure}`, "g"), REMOVED)
      .replace(new RegExp(figure, "g"), REMOVED)
      .replace(new RegExp(String.raw`<p\b[^>]*>\s*<a\b[^>]*href="https:\/\/note\.com\/stats47\/n\/${noteId}"[^>]*>(?:(?!<\/p>)[\s\S])*<\/a>\s*<\/p>`, "g"), REMOVED);
  }
  // 外した要素の直前にある、その要素を案内するだけの見出しと紹介文を外す (手書きのデータ案内 3 本の形)。
  // 見出しは、後ろに別のカード (説明段落付きを含む) が続かないときだけ外す (「次に読む」の見出しを残すため)。
  const intro = new RegExp(String.raw`(?:<h[2-4]\b[^>]*>(?:(?!<\/h[2-4]>)[\s\S])*<\/h[2-4]>\s*(?=${REMOVED}+\s*(?:${blank})*(?!<figure\b|<p\b[^>]*><strong>(?!<br>)))|<p\b[^>]*>(?:(?!<\/p>)[\s\S])*こちらの記事(?:(?!<\/p>)[\s\S])*<\/p>\s*(?=${REMOVED}))`);
  for (let guard = 0; intro.test(output) && guard < 10; guard += 1) output = output.replace(intro, REMOVED);
  return output.replaceAll(REMOVED, "");
}

export function applyPublishedLinkRepairs(
  body,
  repairs,
  { idFactory = randomUUID, forceRegenerateCards = false } = {},
) {
  const original = String(body);
  let output = normalizeLegacyStats47Links(original);
  const results = [];

  for (const repair of repairs || []) {
    if (repair.mode === "remove-deleted-note") {
      // 削除済みの note 記事への参照を外す。本文に無ければ何もしない (外し終えた記事の再実行を許す)。
      const before = output;
      output = removeDeletedNoteReferences(output, [repair.noteId]);
      results.push({ mode: repair.mode, fromUrl: repair.fromUrl, toUrl: null, changed: output !== before });
      continue;
    }
    const fromUrl = assertCleanCardUrl(repair.fromUrl, "stats47.jp");
    const before = output;

    if (repair.mode === "regenerate-card") {
      // URLはそのまま、embedded-service="external-article"のカードを維持して
      // title/descriptionだけを実商品SSOTの値へ揃える (replace-cardのような格下げはしない)。
      let matched = false;
      output = output.replace(figureByDataSrcPattern(fromUrl), (figure) => {
        matched = true;
        if (forceRegenerateCards) return externalCard(fromUrl, repair.title, repair.description, idFactory);
        const currentTitle = figure.match(/<strong>([\s\S]*?)<\/strong>/)?.[1];
        const currentDescription = figure.match(/<em>([\s\S]*?)<\/em>/)?.[1];
        // note の実配信ページは external-article カードの <a> 内テキストを一切使わず、
        // embedded_contents レジストリ (embedded-content-key で解決) の内容だけを描画する。ここで
        // 読んでいる本文 (note 公開API) はレジストリ解決前の生の保存値を返すことがあり、そのときは
        // <a> 内テキストが欠けて見える (2026-09-20 実測: stats47.jp/products/.../from/note/<id> への
        // カード全数で embedded_contents に未登録＝読者には空カードとして配信されていた。原因は転送先
        // ページが OGP を持たず note 側の解決に失敗していたこと。apps/web/src/app/products/[slug]/
        // from/note/[noteKey]/page.tsx で解消済み)。この <a> 内テキストは編集画面の初期プレビュー用の
        // 置物であり実描画を左右しないため、空に見えても「誤った文言」として書き直さない
        // (書き直しても次の取得でまた空になり得、check が意味なく赤くなるだけ)。
        const renderedWithoutText = currentTitle === undefined && currentDescription === undefined;
        const alreadyCorrect = renderedWithoutText || (currentTitle === escapeHtml(repair.title)
          && currentDescription === escapeHtml(repair.description));
        return alreadyCorrect ? figure : externalCard(fromUrl, repair.title, repair.description, idFactory);
      });
      // カードがまだ存在しない記事 (本文差し替え直後など) では何もしない。
      // 新規追加は applyNavigationFooter の hasUrl 判定に委ねる (regenerate-card は
      // 既存カードの文言訂正専任で、新規追加の責務を持たない)。
      results.push({ mode: repair.mode, fromUrl, toUrl: fromUrl, changed: matched && output !== before });
      continue;
    }

    const toUrl = assertCleanCardUrl(repair.toUrl, "stats47.jp");

    if (repair.mode === "replace-url") {
      output = output.replace(exactUrlPattern(fromUrl), () => toUrl);
    } else if (repair.mode === "replace-card") {
      output = output.replace(figureByDataSrcPattern(fromUrl), (figure) => {
        const id = figure.match(/\\b(?:name|id)="([^"]+)"/)?.[1] || idFactory();
        return `<p ${attrs(id)}><a href="${escapeHtml(toUrl)}" rel="nofollow noopener" target="_blank">${escapeHtml(repair.linkText)}</a></p>`;
      });
      if (repair.headingFrom && repair.headingTo) {
        const headingPattern = new RegExp(
          `(<h[1-6]\\b[^>]*>)${escapeRegExp(repair.headingFrom)}(<\\/h[1-6]>)`,
          "g",
        );
        output = output.replace(headingPattern, `$1${escapeHtml(repair.headingTo)}$2`);
      }
    } else {
      throw new Error(`未対応の公開リンク修復 mode: ${repair.mode}`);
    }

    const alreadyCompliant = includesExactUrl(before, toUrl) && !includesExactUrl(before, fromUrl);
    if (output === before && !alreadyCompliant) {
      throw new Error(`公開本文に修復元URLが見つかりません: ${fromUrl}`);
    }
    results.push({ mode: repair.mode, fromUrl, toUrl, changed: output !== before });
  }

  return {
    body: output,
    changed: output !== original,
    normalizedLegacyLinks: normalizeLegacyStats47Links(original) !== original,
    repairs: results,
  };
}

/**
 * 公開本文の末尾へ、主 CTA=次の1本、副 CTA=マガジンを追加する。
 * 同じURLが既にあれば再追加しない。stats47 の旧 http リンクは https へ正規化する。
 */
/**
 * 「次に読む」フッター見出しが 2 回以上ある本文を 1 回に畳む (2 個目以降の <hr><h2>次に読む</h2> だけを外し、
 * カード本体は残す)。2026-09-16 の商品カード一括追加で 190 本が二重化していた (最大 3 個)。
 */
export function collapseDuplicateFooterHeadings(body) {
  const pattern = /(?:<p [^>]*><br><\/p>)?<hr [^>]*><h2 [^>]*>次に読む<\/h2>/g;
  let seen = 0;
  return String(body).replace(pattern, (match) => (seen++ === 0 ? match : ""));
}

/** 同マガジンの有料データ記事へのカードの見出しと説明。マガジン単位で 1 本を付けるので「この記事の元データ」とは書かない */
export const DATASET_CARD_HEADING = "関連するデータを手元で使う";
export const datasetCardLead = (title) => `「${title}」で、同じテーマのデータを手元で開ける形で配布しています。`;

/**
 * 公開済みの本文に残る旧文言「この記事の元データ」を今の文言へ置き換える。カードの行き先は変えない。
 * 2026-11-11: 県民所得の記事のカードが「服や靴の価格」の有料記事を指すなど、106 本で文言と行き先が合っていなかった。
 */
export function rewriteLegacyDatasetCardWording(body) {
  return String(body)
    .replaceAll("<strong>この記事の元データを手元で使う</strong>", `<strong>${DATASET_CARD_HEADING}</strong>`)
    // 説明文は時期で言い回しが違う (「手元で開ける形で」「表計算ソフトで開ける形で」) ので、カードの説明の「この記事の元データを」だけを替える
    .replace(/(」で、)この記事の元データを([^<。]*配布しています。)/g, "$1同じテーマのデータを$2");
}

/**
 * 本文のテキストリンク (`<a href="https://stats47.jp/...">`) に note の記事キーの UTM を付ける
 * (`config/inbound-utm.mjs`)。リンクカード (`<figure>` の中) は note がカードを作れなくなるので触らない。
 * 既に同じ UTM が付いたリンクはそのまま (何度流しても本文が変わらない)。
 */
export function addNoteTextLinkUtm(body, noteKey) {
  return String(body)
    .split(/(<figure\b[\s\S]*?<\/figure>)/i)
    .map((part) => (/^<figure\b/i.test(part)
      ? part
      : part.replace(/(<a\b[^>]*?\bhref=")(https:\/\/(?:www\.)?stats47\.jp(?:\/[^"]*)?)(")/gi, (_, open, href, close) =>
        `${open}${escapeHtml(noteInboundUrl(href.replaceAll("&amp;", "&"), noteKey))}${close}`)))
    .join("");
}

export function applyNavigationFooter(body, plan, { idFactory = randomUUID } = {}) {
  const original = String(body);
  let output = rewriteLegacyDatasetCardWording(collapseDuplicateFooterHeadings(normalizeLegacyStats47Links(original)));
  // 本文のテキストリンクだけに記事キーの UTM を付ける (カードは下で clean URL のまま足す)
  if (plan.sourceNoteKey) output = addNoteTextLinkUtm(output, plan.sourceNoteKey);
  const dedupedFooterHeading = output !== normalizeLegacyStats47Links(original);
  const nextUrl = plan.nextNoteUrl ? assertCleanCardUrl(plan.nextNoteUrl, "note.com") : null;
  const magazineUrl = plan.magazineUrl ? assertCleanCardUrl(plan.magazineUrl, "note.com") : null;
  const siteUrl = plan.siteUrl ? assertCleanCardUrl(plan.siteUrl, "stats47.jp") : null;
  const productUrl = plan.productNoteUrl
    ? assertCleanCardUrl(plan.productNoteUrl, "note.com")
    : plan.productUrl ? assertCleanCardUrl(plan.productUrl, "stats47.jp") : null;
  const datasets = (plan.datasets || []).map((dataset) => ({
    ...dataset,
    noteUrl: assertCleanCardUrl(dataset.noteUrl, "note.com"),
  }));
  const additions = [];

  // 「次の 1 本」は views で選ばれ直すため URL が変わりうる。既に深掘りカードがある記事へ 2 枚目を積まない
  // (2026-09-20: s47-population 7 本で別記事へのカードが既にあり、URL 一致だけだと二重になる状態を検出)。
  const hasNextBlock = output.includes("もう一歩深掘りする");
  if (nextUrl && !hasNextBlock && !hasUrl(output, nextUrl)) {
    additions.push(
      `<p ${attrs(idFactory())}><strong>もう一歩深掘りする</strong><br>${escapeHtml(plan.nextNoteLead)}</p>`,
      noteCard(nextUrl, plan.nextNoteKey, idFactory),
    );
  }
  // 同マガジンの有料データセット記事 (magazine.datasetArticles)。無料記事から有料商品への直接導線になる。
  for (const dataset of datasets) {
    if (hasUrl(output, dataset.noteUrl)) continue;
    additions.push(
      `<p ${attrs(idFactory())}><strong>${DATASET_CARD_HEADING}</strong><br>${escapeHtml(dataset.lead)}</p>`,
      noteCard(dataset.noteUrl, dataset.noteKey, idFactory),
    );
  }
  if (magazineUrl && !hasUrl(output, magazineUrl)) {
    additions.push(
      `<p ${attrs(idFactory())}><strong>同じテーマの記事をまとめて読む</strong><br>読みたい順に探せるマガジンです。</p>`,
      externalCard(magazineUrl, plan.magazineName, plan.magazineDescription, idFactory),
    );
  }
  // 本文中に別の stats47 リンクがあっても、catalog が指定した主着地は省略しない。
  // a-kakei は根拠ランキングへの本文リンクを持つため、host 単位で判定すると
  // 県別ブログへの主 CTA が消えていた。重複判定は対象 URL 単位で行う。
  if (siteUrl && !hasUrl(output, siteUrl)) {
    additions.push(
      `<p ${attrs(idFactory())}><strong>47都道府県のデータを確認する</strong><br>${escapeHtml(plan.siteDescription)}</p>`,
      externalCard(siteUrl, plan.siteTitle, plan.siteDescription, idFactory),
    );
  }
  if (productUrl && !hasUrl(output, productUrl)) {
    additions.push(
      `<p ${attrs(idFactory())}><strong>${plan.productNoteUrl ? 'このテーマのデータを手元で使う' : 'このテーマをまとめて読む・使う'}</strong><br>${escapeHtml(plan.productDescription)}</p>`,
      plan.productNoteUrl ? noteCard(productUrl, new URL(productUrl).pathname.split('/').pop(), idFactory)
        : externalCard(productUrl, plan.productTitle, plan.productDescription, idFactory),
    );
  }

  if (additions.length > 0) {
    // 既に「次に読む」フッターがある記事へ枠を足すときは、見出しを二重に作らず末尾へ追記する。
    if (/<h2\b[^>]*>次に読む<\/h2>/.test(output)) {
      output += additions.join("");
    } else {
      const dividerId = idFactory();
      const headingId = idFactory();
      output += `<hr ${attrs(dividerId)}><h2 ${attrs(headingId)}>次に読む</h2>${additions.join("")}<p ${attrs(idFactory())}><br></p>`;
    }
  }

  return {
    body: output,
    changed: output !== original,
    normalizedLegacyLinks: output !== original && normalizeLegacyStats47Links(original) !== original,
    addedNextNote: Boolean(nextUrl) && additions.some((part) => part.includes(`data-src="${nextUrl}"`)),
    addedMagazine: Boolean(magazineUrl) && additions.some((part) => part.includes(`data-src="${magazineUrl}"`)),
    addedSite: Boolean(siteUrl) && additions.some((part) => part.includes(`data-src="${siteUrl}"`)),
    addedProduct: Boolean(productUrl) && additions.some((part) => part.includes(`data-src="${productUrl}"`)),
    addedDataset: datasets.some((dataset) => additions.some((part) => part.includes(`data-src="${dataset.noteUrl}"`))),
    dedupedFooterHeading,
    rewroteDatasetWording: rewriteLegacyDatasetCardWording(original) !== original,
    additionsPreview: additions.map((part) => part.replace(/\s+/g, " ").slice(0, 90)),
  };
}

/** 無料記事に残る旧試し読み境界より前へ、一般読者に不足している導線だけを追加する。 */
export function applyVisibleNavigationBeforeSeparator(
  body,
  publicBody,
  separator,
  plan,
  { idFactory = randomUUID } = {},
) {
  const original = String(body);
  const visible = String(publicBody);
  const preview = applyNavigationFooter(visible, plan, { idFactory });
  if (!preview.changed) return { ...preview, body: original, changed: false };
  // 二重見出しの畳み込みはプレビューの中身を変えるので「末尾への追記」ではない。追記が無く畳み込みだけなら
  // 全文に同じ畳み込みを掛けて返す (公開プレビュー部分は全文の先頭にそのまま含まれる)。
  const collapsedVisible = collapseDuplicateFooterHeadings(normalizeLegacyStats47Links(visible));
  if (preview.body === collapsedVisible) {
    if (!original.startsWith(visible)) throw new Error("公開プレビュー本文が全文の先頭と一致しません");
    return { ...preview, body: collapseDuplicateFooterHeadings(normalizeLegacyStats47Links(original)), changed: true };
  }
  if (!preview.body.startsWith(collapsedVisible)) throw new Error("公開プレビュー本文を安全に拡張できません");
  const separatorIndex = original.indexOf(separator);
  const insertionIndex = original.lastIndexOf("<", separatorIndex);
  if (separatorIndex < 0 || insertionIndex < 0) throw new Error("旧試し読み境界を本文内で確認できません");
  const addition = preview.body.slice(collapsedVisible.length);
  const base = collapsedVisible === visible ? original : original.replace(visible, collapsedVisible);
  const baseInsertion = base.lastIndexOf("<", base.indexOf(separator));
  return {
    ...preview,
    body: `${base.slice(0, baseInsertion)}${addition}${base.slice(baseInsertion)}`,
    changed: true,
  };
}
