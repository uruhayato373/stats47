/**
 * 商品の台帳の組み立て (読み書きをしない部分)。価格・状態・実績は既存の台帳と記録から読み、
 * 商品群の判断だけを data/products/product-strategy.json から足す。
 */

/** 主分類の値 (商品IDの定義 products.packs / products.standalone-note の productClass) */
export const PRODUCT_CLASSES = ["municipality", "theme", "all-in-one", "cross", "free-sample"];
/** 構成元として使えない状態 (停止・削除) */
const INACTIVE = new Set(["paused"]);

/**
 * 販売記事のキー → 商品ID → 主分類 の索引を作る。
 * 記事→商品ID の正本は products.landings (articleKey・productId)、商品ID→主分類の正本は
 * products.packs の packs.*.productClass と products.standalone-note の products[].productClass。
 * 一致が一つに決まらないときは productId を null にし、理由を issues に残す (価格で補わない)。
 */
export function buildProductIndex({ landings, packs, standalone }) {
  const defs = new Map();
  const dupIds = new Set();
  for (const [id, pack] of Object.entries(packs ?? {})) defs.set(id, { ...pack, id });
  for (const item of standalone ?? []) {
    if (defs.has(item.id)) dupIds.add(item.id);
    defs.set(item.id, { ...item, status: item.status ?? "approved" });
  }
  const byArticle = new Map();
  for (const landing of landings ?? []) {
    const list = byArticle.get(landing.articleKey) ?? [];
    list.push(landing.productId);
    byArticle.set(landing.articleKey, list);
  }
  const landingCount = new Map();
  for (const landing of landings ?? []) landingCount.set(landing.productId, (landingCount.get(landing.productId) ?? 0) + 1);
  for (const item of standalone ?? []) {
    const ids = byArticle.get(item.articleKey);
    if (ids && !ids.includes(item.id)) dupIds.add(item.id);
  }

  const componentIssues = (def) => {
    const issues = [];
    if (def.productClass !== "cross") {
      if (def.components?.length) issues.push(`横断以外が構成元を持つ: ${def.id}`);
      return issues;
    }
    const comps = def.components ?? [];
    if (new Set(comps.map((c) => c.productId)).size < 2) issues.push("構成元が2商品未満");
    for (const comp of comps) {
      if (comp.productId === def.id) { issues.push("構成元に自己参照"); continue; }
      const target = defs.get(comp.productId);
      if (!target) issues.push(`構成元の商品定義なし: ${comp.productId}`);
      else if (INACTIVE.has(target.status)) issues.push(`停止・削除済みの構成元: ${comp.productId}`);
      if (!comp.version || !comp.metricKeys?.length || !comp.year || !comp.areaUnit) issues.push(`構成元の版・指標・年・地域単位が欠落: ${comp.productId}`);
    }
    const seen = new Set([def.id]);
    const walk = (id) => {
      for (const comp of defs.get(id)?.components ?? []) {
        if (comp.productId === def.id && id !== def.id) return true;
        if (seen.has(comp.productId)) continue;
        seen.add(comp.productId);
        if (walk(comp.productId)) return true;
      }
      return false;
    };
    if (walk(def.id)) issues.push("構成元が循環");
    return issues;
  };

  const index = new Map();
  for (const [articleKey, ids] of byArticle) {
    const issues = [];
    const unique = [...new Set(ids)];
    if (unique.length > 1) issues.push(`記事に複数の商品ID: ${unique.join(",")}`);
    const productId = unique.length === 1 ? unique[0] : null;
    const def = productId ? defs.get(productId) : null;
    if (productId && !def) issues.push(`商品定義なし: ${productId}`);
    if (productId && dupIds.has(productId)) issues.push(`商品IDの二重登録: ${productId}`);
    if (productId && (landingCount.get(productId) ?? 0) > 1) issues.push(`商品IDが複数の記事に対応: ${productId}`);
    if (def && !PRODUCT_CLASSES.includes(def.productClass)) issues.push(`主分類なし: ${productId}`);
    if (def) issues.push(...componentIssues(def));
    index.set(articleKey, {
      productId: issues.length ? null : productId,
      candidateId: productId,
      productClass: issues.length ? null : def.productClass,
      components: issues.length ? [] : (def.components ?? []),
      issues,
    });
  }
  return index;
}

/**
 * 記事台帳と KDP の出品台帳を、同じ形の商品の行にする。
 * product-sales の記事は productIndex で商品IDと主分類を引く。引けない記事は productClass が null で、
 * 商品群の判定で価格による割り当てを受けない (requiresProductId)。
 */
export function collectProducts({ articles, listings, productIndex }) {
  const notes = articles
    .filter((article) => article.isPaid)
    .map((article) => {
      const requiresProductId = article.vertical === "product-sales";
      const entry = requiresProductId ? productIndex?.get(article.key) : undefined;
      return {
        channel: "note",
        key: article.key,
        title: article.title,
        priceYen: article.priceJpy ?? null,
        status: article.status,
        vertical: article.vertical ?? null,
        noteId: article.noteUrl ? article.noteUrl.split("/").pop() : null,
        requiresProductId,
        productId: entry?.productId ?? null,
        productClass: entry?.productClass ?? null,
        components: entry?.components ?? [],
        classificationIssues: requiresProductId ? (entry ? entry.issues : ["販売記事に商品IDの対応なし"]) : [],
      };
    });
  const books = Object.values(listings).map((listing) => ({
    channel: "kdp",
    key: listing.id,
    title: listing.title,
    priceYen: listing.priceYen ?? null,
    status: listing.publicationStage ?? listing.status,
    vertical: null,
    noteId: null,
    requiresProductId: false,
    productId: null,
    productClass: null,
    components: [],
    classificationIssues: [],
  }));
  return [...notes, ...books];
}

/**
 * 商品IDを要する販売記事 (requiresProductId) は、主分類か記事キーで指す商品群にしか入らない。
 * 価格の範囲で拾う商品群 (¥300 の記事など) に流さない。
 */
const matches = (rule, product) =>
  rule.channel === product.channel
  && (!product.requiresProductId || rule.productClass !== undefined || rule.keys !== undefined)
  && (!product.requiresProductId || product.classificationIssues.length === 0 || rule.keys !== undefined)
  && (rule.productClass === undefined || rule.productClass === product.productClass)
  && rule.status.includes(product.status)
  && (rule.keys === undefined || rule.keys.includes(product.key))
  && (rule.vertical === undefined || rule.vertical === product.vertical)
  && (rule.minYen === undefined || (product.priceYen ?? 0) >= rule.minYen)
  && (rule.maxYen === undefined || (product.priceYen ?? 0) <= rule.maxYen);

/** 商品群は台帳の順で最初に当たったものにする。どれにも当たらない商品は null */
export function lineOf(lines, product) {
  return lines.find((line) => matches(line.match, product))?.id ?? null;
}

/** note のカード払いの手取り (公式ヘルプの料率。事務手数料を引いた額にプラットフォーム利用料) */
export function noteNetYen(priceYen, fee) {
  return Math.floor(priceYen * (1 - fee.cardProcessingRate) * (1 - fee.platformRate));
}

/**
 * 商品の行に実績を足す。閲覧を測れない販売面は null のままにし、0 と書かない。
 * 売上は note が閲覧の記録の期間、KDP が販売台帳の累計で、期間が違う。
 */
export function buildLedger({ strategy, products, dashboard, salesObservations, priceHistory, asOf }) {
  const byNote = new Map((dashboard?.articles ?? []).map((row) => [row.noteId, row]));
  const kdpSales = new Map();
  for (const row of salesObservations.filter((o) => o.channel === "kdp")) {
    const sum = kdpSales.get(row.productId) ?? { units: 0, netYen: 0 };
    kdpSales.set(row.productId, { units: sum.units + row.units, netYen: sum.netYen + row.netRevenueYen });
  }
  const rows = products.map((product) => {
    const dash = product.noteId ? byNote.get(product.noteId) : null;
    const sold = product.channel === "kdp" ? (kdpSales.get(product.key) ?? { units: 0, netYen: 0 }) : null;
    const lastChange = priceHistory.changes.filter((c) => c.productKey === product.key && c.status === "applied").at(-1) ?? null;
    return {
      channel: product.channel,
      key: product.key,
      title: product.title,
      line: lineOf(strategy.lines, product),
      productId: product.productId ?? null,
      productClass: product.productClass ?? null,
      status: product.status,
      priceYen: product.priceYen,
      netPerSaleYen: product.channel === "note" && product.priceYen ? noteNetYen(product.priceYen, strategy.fees.note) : null,
      pageViews: dash ? dash.pageViews : null,
      salesYen: dash ? dash.salesJpy : (sold?.netYen ?? null),
      unitsSold: sold?.units ?? null,
      lastPriceChange: lastChange ? { fromYen: lastChange.fromYen, toYen: lastChange.toYen, appliedAt: lastChange.appliedAt } : null,
    };
  });
  const lines = strategy.lines.map((line) => {
    const members = rows.filter((row) => row.line === line.id);
    const prices = members.map((row) => row.priceYen).filter((price) => price !== null);
    const sum = (field) => (members.some((row) => row[field] !== null) ? members.reduce((total, row) => total + (row[field] ?? 0), 0) : null);
    return {
      id: line.id,
      name: line.name,
      stance: line.stance,
      products: members.length,
      priceMinYen: prices.length ? Math.min(...prices) : null,
      priceMaxYen: prices.length ? Math.max(...prices) : null,
      pageViews: sum("pageViews"),
      salesYen: sum("salesYen"),
      nextReviewOn: line.nextReviewOn,
      reviewDue: line.nextReviewOn <= asOf,
    };
  });
  return {
    schemaVersion: 1,
    asOf,
    notePeriod: dashboard?.period ? { start: dashboard.period.start, end: dashboard.period.end } : null,
    lines,
    experiments: priceHistory.experiments.map((e) => ({ id: e.id, status: e.status, reviewOn: e.reviewOn, due: e.status === "running" && e.reviewOn <= asOf })),
    unassigned: rows.filter((row) => row.line === null).map((row) => `${row.channel}:${row.key}`),
    unassignedReasons: Object.fromEntries(products.filter((product, i) => rows[i].line === null)
      .map((product) => [`${product.channel}:${product.key}`, product.classificationIssues.length ? product.classificationIssues.join(" / ") : "どの商品群の条件にも当たらない"])),
    products: rows,
  };
}

const yen = (value) => (value === null ? "未計測" : `¥${value.toLocaleString("en-US")}`);
const range = (line) => (line.priceMinYen === null ? "—" : line.priceMinYen === line.priceMaxYen ? yen(line.priceMinYen) : `${yen(line.priceMinYen)}〜${yen(line.priceMaxYen)}`);
const STANCE = { "price-test": "価格の実験中", keep: "続ける", hold: "保留", stop: "止める" };

/** 週次・月次のレビューが読む要約 */
export function renderLedgerMarkdown(ledger, strategy) {
  const lines = [`# 商品の台帳 — ${ledger.asOf}`, ""];
  if (ledger.notePeriod) lines.push(`note の閲覧と売上は ${ledger.notePeriod.start}〜${ledger.notePeriod.end}。KDP の売上は販売台帳の累計 (手取り)。`, "");
  lines.push("| 商品群 | 構え | 本数 | 価格 | 閲覧 | 売上 | 次の見直し |", "|---|---|---:|---|---:|---:|---|");
  for (const line of ledger.lines) {
    lines.push(`| ${line.name} | ${STANCE[line.stance]} | ${line.products} | ${range(line)} | ${line.pageViews ?? "未計測"} | ${yen(line.salesYen)} | ${line.nextReviewOn}${line.reviewDue ? " ⚠️ 期日" : ""} |`);
  }
  lines.push("");
  const due = ledger.experiments.filter((experiment) => experiment.due);
  if (due.length) lines.push(`**判定の期日が来た価格実験**: ${due.map((e) => e.id).join("・")}`, "");
  lines.push("## 次に議論する論点", "");
  for (const item of strategy.agenda) lines.push(`- **${item.topic}**: ${item.question} (必要な材料: ${item.evidenceNeeded})`);
  lines.push("");
  return lines.join("\n");
}
