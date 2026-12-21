/**
 * 非公開の LP・note・販促原稿を販売版の記録と機械照合する (DATA-PACK-ROLLOUT-01 PHASE 5・7)。読み書きをしない部分。
 * 原稿の本文は返さず、不一致の理由と項目数だけを返す (管理画面と検査記録に本文を出さない)。
 */

export const LP_SECTIONS = ["表題", "導入", "完成見本", "収録内容", "無料と有料の境界", "使い方", "必要ソフト", "関連品との差", "価格表示", "購入先"];
export const NOTE_SECTIONS = ["見本と同じ問い", "対象と対象外", "ファイル別の期間", "欠測", "必要ソフト", "利用範囲", "更新の有無"];
export const PROMO_SECTIONS = ["ランキングの案内文", "商品紹介文", "note 無料部分", "無料解説記事", "X 投稿案", "見本図の構成と出典", "購入への誘導文", "媒体別の配信計画"];

const headings = (md) => md.split("\n").filter((l) => /^#{1,3} /.test(l)).map((l) => l.replace(/^#+\s*/, ""));
const hasSection = (hs, name) => hs.some((h) => h.includes(name));
/** 「44指標」「30 指標」のような数を取り出す */
const metricCounts = (text) => [...text.matchAll(/(\d{1,4})\s*指標/g)].map((m) => Number(m[1]));
/** 見出しの下の本文。番号つきの節 (## 4. …) は次の番号つきの節まで (中の小見出しを含む) */
const sectionBody = (md, name) => {
  const lines = md.split("\n");
  const start = lines.findIndex((l) => /^#{1,3} /.test(l) && l.includes(name));
  if (start < 0) return "";
  const level = lines[start].match(/^#+/)[0].length;
  const numbered = /^#+\s*\d+\./.test(lines[start]);
  const stop = numbered ? new RegExp(`^#{1,${level}}\\s*\\d+\\.`) : new RegExp(`^#{1,${level}} `);
  const end = lines.findIndex((l, i) => i > start && stop.test(l));
  return lines.slice(start + 1, end < 0 ? undefined : end).join("\n");
};

/** 顧客提出・受託の納品に使えると読める表現 (clientWork が false の商品では不可) */
const CLIENT_WORK = /(顧客|クライアント|取引先)(に|へ)(提出|納品|渡す)|受託(先|業務)の納品物/;

export function checkCommon(md, ctx) {
  const failures = [];
  if (!/非公開/.test(md.split("\n").slice(0, 6).join("\n"))) failures.push("冒頭に非公開の明記なし");
  if (/utm_[a-z]+=/i.test(md) && /stats47\.jp[^\s)]*utm_/i.test(md)) failures.push("サイト内リンクにUTM");
  // 自商品の販売版の数と、同じ行で名指しした関連商品の販売版の数だけを許す
  const own = new Set([...ctx.included.flatMap(metricCounts), ...(ctx.extraCounts ?? [])]);
  for (const line of md.split("\n")) {
    const named = [...line.matchAll(/\b(P-\d{2}|MUNI-[A-Z-]+)\b/g)].map((m) => m[1]);
    const allowed = new Set([...own, ...named.flatMap((id) => ctx.countsByProduct?.[id] ?? [])]);
    for (const n of metricCounts(line)) if (!allowed.has(n)) failures.push(`販売版に無い指標数: ${n}指標`);
  }
  if (ctx.clientWork === false && CLIENT_WORK.test(md)) failures.push("顧客提出・受託納品の用途 (ライセンス外)");
  return failures;
}

export function checkLpNote({ lp, note, ctx }) {
  const failures = [];
  if (!lp) return { sections: 0, failures: ["LP原稿なし"] };
  if (!note) failures.push("note原稿なし");
  const hs = headings(lp);
  for (const s of LP_SECTIONS) if (!hasSection(hs, s)) failures.push(`LPの項目なし: ${s}`);
  const reasons = (lp.match(/現行LPとの差分理由/g) ?? []).length;
  if (reasons < LP_SECTIONS.length) failures.push(`差分理由が ${reasons}/${LP_SECTIONS.length} 項目`);
  const price = sectionBody(lp, "価格表示");
  if (ctx.priceYen && !new RegExp(`(¥|￥)\\s?${ctx.priceYen.toLocaleString("en-US")}|${ctx.priceYen.toLocaleString("en-US")}\\s?円|(¥|￥)\\s?${ctx.priceYen}|${ctx.priceYen}\\s?円`).test(price)) failures.push(`価格表示が販売価格 ${ctx.priceYen} 円と不一致`);
  if (ctx.deliveryVersion && !lp.includes(ctx.deliveryVersion)) failures.push(`販売版 ${ctx.deliveryVersion} の記載なし`);
  const sample = sectionBody(lp, "完成見本");
  if (!ctx.exampleIds.some((id) => sample.includes(id))) failures.push("完成見本に作成例IDなし");
  for (const file of sample.match(/[a-z0-9-]+\.png/g) ?? []) if (!ctx.figureFiles.includes(file)) failures.push(`販売版に無い図: ${file}`);
  failures.push(...checkCommon(lp, ctx));
  if (note) {
    const nh = headings(note);
    for (const s of NOTE_SECTIONS) if (!hasSection(nh, s)) failures.push(`noteの項目なし: ${s}`);
    failures.push(...checkCommon(note, ctx).map((f) => `note: ${f}`));
  }
  return { sections: LP_SECTIONS.length + NOTE_SECTIONS.length, failures };
}

export function checkPromo({ promo, ctx }) {
  if (!promo) return { sections: 0, failures: ["販促原稿なし"] };
  const failures = [];
  const hs = headings(promo);
  for (const s of PROMO_SECTIONS) if (!hasSection(hs, s)) failures.push(`販促の項目なし: ${s}`);
  // 本文は最初の段落 (注記の括弧書き・見出しを除く)
  const x = sectionBody(promo, "X 投稿案").split(/\n\s*\n/).map((p) => p.trim().replace(/^>\s?/gm, "")).find((p) => p && !/^[（(#]/.test(p)) ?? "";
  if (!x) failures.push("X投稿案の本文なし");
  else if ([...x].length > 140) failures.push(`X投稿案が ${[...x].length} 字 (140字超)`);
  const article = sectionBody(promo, "無料解説記事").replace(/^#.*$/gm, "").replace(/\s/g, "");
  if (article.length < 800 || article.length > 2000) failures.push(`無料解説記事が ${article.length} 字`);
  const plan = sectionBody(promo, "媒体別の配信計画");
  if (!/\|\s*媒体\s*\|/.test(plan) || !/計測/.test(plan)) failures.push("媒体別の表 (媒体・計測方法) なし");
  failures.push(...checkCommon(promo, ctx));
  return { sections: PROMO_SECTIONS.length, failures };
}
