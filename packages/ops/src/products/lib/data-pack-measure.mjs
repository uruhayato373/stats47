/**
 * データ商品の商品別の集計と試行の判定 (DATA-PACK-ROLLOUT-01 PHASE 8)。読み書きをしない部分。
 *
 * 入力は週次の GA4 スナップショット (product-referrals.csv・nav-click-surfaces.csv、同じ 28 日窓) と販売台帳。
 * 段階は data/reviews/analyses/2026-12-21-data-pack-sales.md「試行の判定」の I・C・B・O・S。
 * - I: ランキングの入口の product_impression (商品の元配置に限定、cta_id が (not set) の行)
 * - C: nav_click の nav_surface=ranking_product で nav_label が「<商品ID>:」で始まるもの (全国・県別は混ざる)
 * - B / O: 詳細ページの購入ボタン product_impression / product_click を cta_id (上・下) ごとに分ける
 * - S: 販売台帳の note の販売。期間の網羅 (coverage) が無ければ欠測で、0 と書かない
 * 送客から実売を推定しない。I・B・O の product_id は note 記事キー (noteId)、C はサイトの商品ID。
 */

/** 商品ごとのランキングの入口 (I・O の元配置)。商品定義に無い商品は ranking_data_card */
export const ENTRY_PLACEMENTS = {
  "MUNI-MANUFACTURING": ["municipality_ranking_product", "municipality_ranking_pref_product"],
};
const DEFAULT_ENTRY = ["ranking_data_card"];
/** 作成例への問いかけ (ranking-guidance.json の先行試作)。商品カードの I・C と混ぜずに別に数える */
export const GUIDANCE_PLACEMENT = "municipality_ranking_guidance";
export const DETAIL_CTAS = ["product_detail_top", "product_detail_bottom"];

/** 引用符つきのカンマも読める最小の CSV 読み取り */
export function parseCsv(text) {
  if (!text) return null;
  const rows = [];
  for (const line of text.split(/\r?\n/)) {
    if (!line.trim()) continue;
    const cells = [];
    let cur = "", quoted = false;
    for (let i = 0; i < line.length; i += 1) {
      const ch = line[i];
      if (quoted) {
        if (ch === '"' && line[i + 1] === '"') { cur += '"'; i += 1; }
        else if (ch === '"') quoted = false;
        else cur += ch;
      } else if (ch === '"') quoted = true;
      else if (ch === ",") { cells.push(cur); cur = ""; }
      else cur += ch;
    }
    cells.push(cur);
    rows.push(cells);
  }
  const [header, ...body] = rows;
  return body.map((cells) => Object.fromEntries(header.map((h, i) => [h, cells[i] ?? ""])));
}

const ratio = (num, den) => (num === null || den === null || den === 0 ? null : num / den);
const sumWhere = (rows, pred) => rows.filter(pred).reduce((t, r) => t + Number(r.eventCount || 0), 0);

/**
 * 商品別の I・C・C/I・B・O・O/B (上下別)・販売。スナップショットが無い指標は null (未計測)。
 * 実測ゼロは 0。分母 0 の比は null。
 */
/**
 * note の売上明細 (revenue.daily の note-<年月>.json) で、公開日から観測の終わりまで途切れずに観測されているか。
 * 途切れた商品は欠測 (null) にし、0 にしない。明細の productId は note の記事 ID。
 */
export function noteSalesFromDaily({ noteId, publishedOn, daily }) {
  if (!noteId || !publishedOn || !daily?.length) return null;
  const spans = daily.flatMap((m) => m.coverage ?? []).map((c) => ({ start: c.start, end: c.end })).sort((a, b) => a.start.localeCompare(b.start));
  const dayAfter = (d) => new Date(Date.parse(`${d}T00:00:00Z`) + 86400000).toISOString().slice(0, 10);
  let reach = null;
  for (const c of spans) {
    if (reach === null) { if (c.start > publishedOn) return null; reach = c.end; continue; }
    if (c.start > dayAfter(reach)) break;
    if (c.end > reach) reach = c.end;
  }
  if (reach === null || reach < publishedOn) return null;
  const mine = daily.flatMap((m) => m.rows ?? []).filter((r) => r.channel === "note" && r.productId === noteId && r.date >= publishedOn && r.date <= reach);
  const sum = (kind, f) => mine.filter((r) => r.kind === kind).reduce((t, r) => t + f(r), 0);
  return { units: sum("sales", (r) => r.quantity ?? 0), refunds: sum("refund", (r) => r.quantity ?? 0), grossYen: sum("sales", (r) => r.amountYen ?? 0), through: reach, from: publishedOn };
}

export function measureProducts({ rows, week, referralsCsv, navCsv, salesLedger, noteDaily = null }) {
  const refs = parseCsv(referralsCsv);
  const nav = parseCsv(navCsv);
  const noteCovered = (salesLedger?.coverage ?? []).filter((c) => c.channel === "note");
  const products = rows.filter((r) => r.productId).map((row) => {
    const entry = ENTRY_PLACEMENTS[row.productId] ?? DEFAULT_ENTRY;
    const mine = refs ? refs.filter((r) => r.product_id === row.noteId) : null;
    const I = mine ? sumWhere(mine, (r) => r.eventName === "product_impression" && entry.includes(r.link_position) && r.cta_id === "(not set)") : null;
    const isGuidance = (r) => r.nav_label.startsWith(`${row.productId}:example-`);
    const C = nav ? sumWhere(nav, (r) => r.nav_surface === "ranking_product" && r.nav_label.startsWith(`${row.productId}:`) && !isGuidance(r)) : null;
    const GI = mine ? sumWhere(mine, (r) => r.eventName === "product_impression" && r.link_position === GUIDANCE_PLACEMENT && r.cta_id === "(not set)") : null;
    const GC = nav ? sumWhere(nav, (r) => r.nav_surface === "ranking_product" && isGuidance(r)) : null;
    const byCta = Object.fromEntries(DETAIL_CTAS.map((cta) => {
      const B = mine ? sumWhere(mine, (r) => r.eventName === "product_impression" && r.cta_id === cta) : null;
      const O = mine ? sumWhere(mine, (r) => r.eventName === "product_click" && r.cta_id === cta) : null;
      return [cta, { B, O, rate: ratio(O, B) }];
    }));
    const B = mine ? DETAIL_CTAS.reduce((t, c) => t + byCta[c].B, 0) : null;
    const O = mine ? DETAIL_CTAS.reduce((t, c) => t + byCta[c].O, 0) : null;
    // 販売数の正本は 2 つ: 販売台帳 (sales.ledger) の note の観測と、認証付き計測が書く売上明細 (revenue.daily)。
    // 販売台帳に note の網羅が無いときは売上明細を使う (2026-12-21 まで販売台帳は KDP だけで、note は常に欠測になっていた)
    const ledgerCovered = noteCovered.some((c) => c.productIds.includes(row.articleKey) || c.productIds.includes(row.productId));
    const daily = ledgerCovered ? null : noteSalesFromDaily({ noteId: row.noteId, publishedOn: row.publishedOn, daily: noteDaily });
    const covered = ledgerCovered || daily !== null;
    const units = ledgerCovered
      ? (salesLedger.observations ?? []).filter((o) => o.channel === "note" && [row.articleKey, row.productId].includes(o.productId)).reduce((t, o) => t + o.units, 0)
      : daily?.units ?? null;
    const refunds = ledgerCovered
      ? (salesLedger.observations ?? []).filter((o) => o.channel === "note" && [row.articleKey, row.productId].includes(o.productId)).reduce((t, o) => t + (o.refunds ?? 0), 0)
      : daily?.refunds ?? null;
    const salesPeriod = ledgerCovered ? "販売台帳" : daily ? `${daily.from}〜${daily.through} (売上明細)` : null;
    return { productId: row.productId, noteId: row.noteId, entryPlacements: entry, I, C, CI: ratio(C, I), guidance: { I: GI, C: GC, CI: ratio(GC, GI) }, B, O, OB: ratio(O, B), byCta, units, refunds, salesCoverage: covered ? "covered" : "missing", salesPeriod };
  });
  return { week, products };
}

/**
 * 試行の判定。閾値は運営者の決定前の提案値 (PROPOSED_THRESHOLDS) で、テストと表示の目安に限る。
 * 決定後は実験台帳 (data/business/experiments.json) に一度だけ登録した値を渡す。
 */
export const PROPOSED_THRESHOLDS = {
  approved: false,
  minImpressions: 300,
  minClickRate: 0.02,
  minClicks: 6,
  minUnits: 3,
  anomalyDays: [7, 14],
  evaluateDay: 28,
  extendOnceTo: 42,
};

/** 必要販売数の算出 (data-pack-rollout.mjs と同じ式)。手取り − 対応費が 0 以下なら進めない */
export function breakEven({ fixedYen, netPerSaleYen, supportYenPerSale }) {
  const margin = netPerSaleYen - supportYenPerSale;
  return margin <= 0 ? null : Math.ceil(fixedYen / margin);
}

/**
 * 試行の分岐。
 * - 開始日が無い (未承認): 判定保留ではなく「未開始」
 * - 7・14 日目: 異常検知だけ (取得漏れ・誤リンク・無料機能の不調) で、勝敗を決めない
 * - 28 日: 表示が足りなければ 42 日まで一度だけ延長 (延長条件 extendApproved が要る)
 * - 欠測・計測不良・期間中の価格/添付の変更: 判定保留
 * - 入口が基準未満: 停止 / 入口は合格・販売 0: 停止 (追加投資なし) / 1〜2 件か採算未達: 変更枠があれば一点修正、無ければ停止
 * - 入口合格・O の記録あり・販売が基準以上・採算回収: 継続
 */
export function judgeTrial({ startedOn, today, I, C, O, units, salesCoverage, changedDuringTrial = false, anomaly = false, changeSlotsLeft = 0, breakEvenUnits = null, extendApproved = false, thresholds = PROPOSED_THRESHOLDS }) {
  if (!startedOn) return { verdict: "not-started", reason: "承認前。開始日から起算する" };
  const day = Math.floor((Date.parse(today) - Date.parse(startedOn)) / 86400000);
  if (anomaly) return { verdict: "withdraw", reason: "誤表示・無料機能の破損・有料ファイルの露出は即日取り下げ", day };
  if (day < thresholds.evaluateDay) {
    const check = thresholds.anomalyDays.filter((d) => d <= day).at(-1);
    return { verdict: "observing", reason: check ? `${check} 日目の異常検知のみ。途中の数字で勝敗を決めない` : "観測中", day };
  }
  if (changedDuringTrial) return { verdict: "hold", reason: "比較期間中に価格・添付・本文が変わった", day };
  if (I === null || C === null || O === null || salesCoverage !== "covered" || units === null) return { verdict: "hold", reason: "欠測・計測不良。判定不能", day };
  if (I < thresholds.minImpressions) {
    if (day < thresholds.extendOnceTo && extendApproved) return { verdict: "extend", reason: `表示 ${I} < ${thresholds.minImpressions}。${thresholds.extendOnceTo} 日まで一度だけ延長`, day };
    return { verdict: "hold", reason: `表示 ${I} < ${thresholds.minImpressions}。判定不能`, day };
  }
  const rate = I ? C / I : 0;
  if (rate < thresholds.minClickRate || C < thresholds.minClicks) return { verdict: "stop", reason: `入口 C/I ${(rate * 100).toFixed(2)}%・C ${C} が基準未満。案内の拡大を止める`, day };
  if (O === 0) return { verdict: "fix", reason: "入口は基準を満たすが note への遷移が無い。詳細の計測と購入案内を先に点検", day };
  if (units === 0) return { verdict: "stop", reason: "実売 0。有料施策の追加投資を止める", day };
  const recovered = breakEvenUnits !== null && units >= breakEvenUnits;
  if (units < thresholds.minUnits || !recovered) {
    return changeSlotsLeft > 0
      ? { verdict: "fix", reason: `販売 ${units} 件${recovered ? "" : "・採算未達"}。変更枠が残るので一項目だけ見直す`, day }
      : { verdict: "stop", reason: `販売 ${units} 件${recovered ? "" : "・採算未達"}。変更枠なしで拡大しない`, day };
  }
  return { verdict: "continue", reason: `入口 ${(rate * 100).toFixed(2)}%・販売 ${units} 件・必要販売数 ${breakEvenUnits} を回収`, day };
}
