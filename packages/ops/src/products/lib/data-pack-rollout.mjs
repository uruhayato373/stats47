/**
 * データ商品の全件検収 (DATA-PACK-ROLLOUT-01)。読み書きをしない部分。
 *
 * 母集団・工程別の状態は正本 (記事台帳・共通LP台帳・固定販売版の照合記録・商品台帳・商品戦略・商品設計・
 * 試作と原稿の検査記録・案内の試作設定) から毎回作る。進捗の写しを持たない。
 * 管理画面 (/product/ledger#rollout) と CLI (.claude/scripts/products/data-pack-rollout.mjs) が同じ関数を使う。
 */

/** 開始時 (2026-12-21) の基準。増減は差異として出す (固定しない)。 */
export const BASELINE = {
  takenOn: "2026-12-21",
  productIds: ["MUNI-MANUFACTURING", "P-01", "P-02", "P-03", "P-04", "P-05", "P-06", "P-07", "P-08", "P-09", "P-10", "P-11", "P-12", "P-14"],
  candidateIds: ["DC-01", "DC-02", "DC-03", "DC-04", "DC-05", "DC-06", "DC-07", "DC-08"],
};

/** 工程の状態。例外 (stopped / not-applicable / awaiting-*) は完了数に足さない */
export const STATUS = {
  done: "実装・検証完了",
  prototype: "非公開試作完了",
  "awaiting-approval": "公開承認待ち",
  "awaiting-observation": "観測待ち",
  stopped: "停止判断済み",
  "not-applicable": "不適用",
  incomplete: "技術的な未完了",
};
/** 実行できる作業が残っていない状態 */
export const SETTLED = new Set(["done", "prototype", "awaiting-approval", "awaiting-observation", "stopped", "not-applicable"]);

export const PHASES = [
  { id: "P0", name: "母集団の照合" },
  { id: "P1", name: "商品分類" },
  { id: "P2", name: "商品設計" },
  { id: "P3", name: "Excel・代替見本" },
  { id: "P4", name: "横断・開発候補" },
  { id: "P5", name: "LP・note原稿" },
  { id: "P6", name: "サイト内導線" },
  { id: "P7", name: "販促原稿" },
  { id: "P8", name: "計測・採算" },
  { id: "P9", name: "管理画面" },
];

const DATA_CLASSES = new Set(["municipality", "theme", "all-in-one", "cross"]);
const cell = (status, basis, extra = {}) => ({ status, label: STATUS[status], basis, ...extra });

/**
 * 母集団: 公開中かつ有料の product-sales 記事。記事キー → 共通LP (articleKey) → 商品ID → 見本の照合記録 (productId)。
 * 無料見本・手順教材・書籍は記事の条件 (isPaid・vertical) で入らない。件数は固定しない。
 */
export function buildPopulation({ articles, landings, evidence, ledgerProducts }) {
  const sales = articles.filter((a) => a.vertical === "product-sales" && a.isPaid && a.status === "published");
  const anomalies = [];
  const keyCount = new Map();
  for (const a of sales) keyCount.set(a.key, (keyCount.get(a.key) ?? 0) + 1);
  for (const [key, n] of keyCount) if (n > 1) anomalies.push({ kind: "重複", ref: key, reason: `販売記事のキーが ${n} 件` });
  const rows = [...keyCount.keys()].map((key) => {
    const article = sales.find((a) => a.key === key);
    const issues = [];
    const lands = landings.filter((l) => l.articleKey === key);
    if (lands.length === 0) issues.push("共通LPに記事キーなし");
    if (lands.length > 1) issues.push(`共通LPが ${lands.length} 件`);
    const landing = lands.length === 1 ? lands[0] : null;
    const evs = landing ? evidence.filter((e) => e.productId === landing.productId) : [];
    if (landing && evs.length === 0) issues.push("固定販売版の照合記録なし");
    if (evs.length > 1) issues.push(`照合記録が ${evs.length} 件`);
    const ev = evs.length === 1 ? evs[0] : null;
    const landingIds = landing ? landing.examples.map((e) => e.id) : [];
    const evidenceIds = ev ? ev.examples.map((e) => e.id) : [];
    const missingInEvidence = landingIds.filter((id) => !evidenceIds.includes(id));
    const missingInLanding = evidenceIds.filter((id) => !landingIds.includes(id));
    if (missingInEvidence.length) issues.push(`見本の図なし: ${missingInEvidence.join(",")}`);
    if (missingInLanding.length) issues.push(`LPに無い見本: ${missingInLanding.join(",")}`);
    if (new Set(landingIds).size !== landingIds.length) issues.push("見本IDの重複");
    if (ev && ev.examples.some((e) => !e.figures?.some((f) => f.file))) issues.push("図ファイルのない見本");
    const ledgerRow = ledgerProducts.find((p) => p.channel === "note" && p.key === key);
    for (const issue of issues) anomalies.push({ kind: "欠落", ref: key, reason: issue });
    return {
      articleKey: key,
      title: article.title,
      priceYen: article.priceJpy ?? null,
      noteId: article.noteUrl ? article.noteUrl.split("/").pop() : null,
      publishedOn: article.publishedAt ?? null,
      productId: landing?.productId ?? null,
      displayTitle: landing?.displayTitle ?? null,
      use: landing?.useCases?.[0]?.title ?? null,
      exampleIds: landingIds,
      included: ev?.included ?? [],
      deliveryVersion: ev?.deliveryVersion ?? ev?.sourceArchive ?? null,
      line: ledgerRow?.line ?? null,
      productClass: ledgerRow?.productClass ?? null,
      salesYen: ledgerRow ? ledgerRow.salesYen : null,
      pageViews: ledgerRow ? ledgerRow.pageViews : null,
      issues,
    };
  });
  for (const landing of landings) {
    if (!sales.some((a) => a.key === landing.articleKey)) anomalies.push({ kind: "未掲載", ref: landing.productId, reason: `共通LPの記事 ${landing.articleKey} が公開中の有料販売記事にない` });
  }
  return { rows, anomalies };
}

/** 開始時の基準と現在の差。消えた行は差異として残す (理由は呼び元が台帳から引く) */
export function diffBaseline({ rows, candidates, baseline = BASELINE }) {
  const now = rows.map((r) => r.productId).filter(Boolean);
  const cands = candidates.map((c) => c.id);
  return {
    addedProducts: now.filter((id) => !baseline.productIds.includes(id)),
    removedProducts: baseline.productIds.filter((id) => !now.includes(id)),
    addedCandidates: cands.filter((id) => !baseline.candidateIds.includes(id)),
    removedCandidates: baseline.candidateIds.filter((id) => !cands.includes(id)),
  };
}

const lineStopped = (strategy, lineId) => strategy.lines.find((l) => l.id === lineId)?.stance === "stop";

/** 設計の必須項目 (用途・中身・改善) がそろっているか */
export function designGaps(design) {
  if (!design) return ["設計なし"];
  const gaps = [];
  const u = design.use ?? {};
  for (const f of ["buyer", "meeting", "decision", "freeQuestion", "finishedFigure"]) if (!u[f]) gaps.push(`用途.${f}`);
  if (!u.savedSteps?.length) gaps.push("用途.savedSteps");
  if (!design.contents?.conditions) gaps.push("中身.conditions");
  const imp = design.improvement ?? {};
  if (!imp.gaps?.length) gaps.push("改善.gaps");
  for (const f of ["excel", "figure", "map", "pptx"]) if (!imp.formatFit?.[f]?.fit) gaps.push(`改善.formatFit.${f}`);
  for (const f of ["make", "verify", "updatePerYear", "supportPerSale"]) if (typeof imp.costHours?.[f] !== "number") gaps.push(`改善.costHours.${f}`);
  if (!imp.priority) gaps.push("改善.priority");
  if (!imp.startCondition) gaps.push("改善.startCondition");
  if (typeof design.template?.applicable !== "boolean") gaps.push("template.applicable");
  return gaps;
}

/**
 * 必要販売数 = 切り上げ (固定費 ÷ (1件の手取り − 対応費))。分母が 0 以下なら null (進めない)。
 * 固定費 = (制作 + 検証 + 年間更新) 時間 × 時間単価。時間単価は仮定値で、呼び元が明示する。
 */
export function requiredSales({ costHours, netPerSaleYen, hourlyYen }) {
  if (!costHours || netPerSaleYen === null || netPerSaleYen === undefined) return null;
  const fixed = (costHours.make + costHours.verify + costHours.updatePerYear) * hourlyYen;
  const margin = netPerSaleYen - costHours.supportPerSale * hourlyYen;
  if (margin <= 0) return { fixedYen: fixed, marginYen: margin, units: null };
  return { fixedYen: fixed, marginYen: margin, units: Math.ceil(fixed / margin) };
}

/**
 * 商品×工程の状態を作る。各セルは状態・根拠を持つ。根拠を指せないものは incomplete。
 * sources: { designs, evidence (rollout-evidence.json), guidance (案内の試作設定), candidates, measurement }
 */
export function buildMatrix({ population, strategy, sources, hourlyYen }) {
  const designs = new Map((sources.designs ?? []).map((d) => [d.productId, d]));
  const ev = sources.evidence ?? {};
  const proto = new Map((ev.prototypes ?? []).map((p) => [p.subjectId, p]));
  const drafts = new Map((ev.drafts ?? []).map((d) => [d.productId, d]));
  const routes = new Map((ev.guidance ?? []).map((g) => [g.productId, g]));
  const pilots = new Map((sources.guidance?.pilots ?? []).map((g) => [g.productId, g]));
  const measure = new Map((sources.measurement ?? []).map((m) => [m.productId, m]));
  const candidates = sources.candidates ?? [];

  return population.rows.map((row) => {
    const id = row.productId;
    const stopped = lineStopped(strategy, row.line);
    const phases = {};
    phases.P0 = row.issues.length ? cell("incomplete", row.issues.join(" / ")) : cell("done", `記事 ${row.articleKey}・LP・照合記録 ${row.exampleIds.length} 見本`);
    phases.P1 = id && row.productClass && DATA_CLASSES.has(row.productClass) && row.line
      ? cell("done", `${row.productClass} → ${row.line}`)
      : cell("incomplete", "商品IDか主分類が引けない");
    const design = designs.get(id);
    const gaps = designGaps(design);
    phases.P2 = gaps.length ? cell("incomplete", `設計の欠落: ${gaps.slice(0, 4).join(",")}${gaps.length > 4 ? " ほか" : ""}`) : cell("done", `優先度 ${design.improvement.priority}`);
    const p = proto.get(id);
    if (!p) phases.P3 = cell("incomplete", "試作の検査記録なし");
    else if (!p.passed) phases.P3 = cell("incomplete", `検査不合格: ${p.failures?.join(",") ?? "理由なし"}`);
    else phases.P3 = cell("prototype", `${p.kind}・${p.dataMode === "real" ? "実データ" : p.dataMode === "mixed" ? "実データ+架空" : "架空入力"}で検算 ${p.checks} 件`, { realDataVerified: p.dataMode === "real", unverified: p.unverified ?? [] });
    const usedBy = candidates.filter((c) => c.sources.some((s) => s.productId === id));
    phases.P4 = usedBy.length === 0
      ? cell("not-applicable", "構成元に使う開発候補なし")
      : usedBy.every((c) => c.evaluation?.verdict)
        ? cell("done", `構成元: ${usedBy.map((c) => `${c.id}=${c.evaluation.verdict}`).join(" ")}`)
        : cell("incomplete", `採否未記録: ${usedBy.filter((c) => !c.evaluation?.verdict).map((c) => c.id).join(",")}`);
    const d = drafts.get(id);
    const draftCell = (kind) => {
      const item = d?.[kind];
      if (stopped) return cell("stopped", "商品群の構えが停止。点検と停止理由まで");
      if (!item) return cell("incomplete", "原稿の検査記録なし");
      if (item.failures?.length) return cell("incomplete", `照合の不一致: ${item.failures.join(",")}`);
      if (kind === "lpNote" && d.revision?.failures?.length) return cell("incomplete", `改訂の差分原稿の不一致: ${d.revision.failures.join(",")}`);
      return cell("awaiting-approval", `非公開原稿 ${item.sections} 項目を販売版と照合済み${kind === "lpNote" && d.revision ? "・改訂の差分原稿を候補の収録一覧と照合済み" : ""}。公開は個別承認`, { sha256: item.sha256 });
    };
    phases.P5 = draftCell("lpNote");
    const r = routes.get(id);
    const pilot = pilots.get(id);
    if (!r) phases.P6 = cell("incomplete", "導線の自動検査記録なし");
    else if (!r.passed) phases.P6 = cell("incomplete", `導線の検査不合格: ${r.failures.join(",")}`);
    else if (pilot) phases.P6 = cell("awaiting-approval", `先行試作 (既定は非表示)。作成例 #${pilot.exampleId}。公開は運営者の承認後`);
    else phases.P6 = cell("prototype", `既存の案内を維持。経路 ${r.routes} 件の表示・リンク・計測を検査`);
    phases.P7 = draftCell("promo");
    const m = measure.get(id);
    phases.P8 = !m
      ? cell("incomplete", "商品別の集計なし")
      : cell("awaiting-observation", `I=${m.I ?? "未計測"} C=${m.C ?? "未計測"} O=${m.O ?? "未計測"} 販売=${m.units ?? "欠測"}。試行は承認後に起算`);
    const fee = strategy.fees?.note;
    const net = row.priceYen && fee ? Math.floor(row.priceYen * (1 - fee.cardProcessingRate) * (1 - fee.platformRate)) : null;
    const req = design ? requiredSales({ costHours: design.improvement?.costHours, netPerSaleYen: net, hourlyYen }) : null;
    phases.P9 = cell("done", "商品の台帳に工程・実売・採算を表示");
    // 採算は売上・返金・手取り・費用を分けて持つ。販売数が欠測なら判定しない (0 として扱わない)
    const units = m?.units ?? null;
    const refunds = m?.refunds ?? null;
    const support = design?.improvement?.costHours?.supportPerSale;
    const kept = units === null ? null : units - (refunds ?? 0);
    const profit = {
      listPriceYen: row.priceYen ?? null,
      netPerSaleYen: net,
      units,
      refunds,
      netRevenueYen: kept === null || net === null ? null : kept * net,
      supportCostYen: units === null || support === undefined ? null : Math.round(units * support * hourlyYen),
      fixedCostYen: req?.fixedYen ?? null,
      contributionYen: null,
      verdict: "販売数が欠測のため採算を判定しない",
    };
    if (profit.netRevenueYen !== null && profit.supportCostYen !== null && profit.fixedCostYen !== null) {
      profit.contributionYen = profit.netRevenueYen - profit.supportCostYen - profit.fixedCostYen;
      profit.verdict = profit.contributionYen >= 0 ? "固定費を回収" : `固定費まで ${-profit.contributionYen} 円`;
    }
    const deliveryRow = (sources.deliveries?.candidates ?? []).find((x) => x.subjectId === id) ?? null;
    const stages = salesStages({ row, proto: p, delivery: deliveryRow, soldDelivery: sources.soldDeliveries?.[id] ?? null, measure: m, profit, stance: strategy.lines.find((l) => l.id === row.line)?.stance, deviceChecks: sources.deviceChecks, deviceExclusions: sources.deviceExclusions });
    const settled = PHASES.every((ph) => SETTLED.has(phases[ph.id].status));
    return {
      productId: id,
      articleKey: row.articleKey,
      name: row.displayTitle ?? row.title,
      line: row.line,
      priceYen: row.priceYen,
      sales: { salesYen: row.salesYen, pageViews: row.pageViews },
      breakEven: req,
      profit,
      priority: design?.improvement?.priority ?? null,
      nextAction: nextAction(phases),
      phases,
      stages,
      accepted: settled,
    };
  });
}

/** 納品候補に要る実機確認の環境。追加した物の種類から決める (台帳に手で書かない) */
export const DEVICE_ENVIRONMENTS = { "excel-win": "Excel 365 (Windows)", "excel-mac": "Excel 365 (Mac)", powerpoint: "PowerPoint 365", qgis: "QGIS" };
export function requiredEnvironments(candidate) {
  const added = (candidate?.files ?? []).filter((f) => f.origin === "added").map((f) => f.path);
  const envs = [];
  if (added.some((p) => p.endsWith(".xlsx"))) envs.push("excel-win", "excel-mac");
  if (added.some((p) => p.endsWith(".svg"))) envs.push("powerpoint");
  if (added.some((p) => /(^|\/)gis\//.test(p))) envs.push("qgis");
  return envs;
}

/**
 * 実機確認の判定。台帳 products.delivery-device-checks の記録のうち、候補の ZIP の SHA-256 が同じものだけを使う
 * (作り直した候補には前の確認を引き継がない)。環境ごとに最後の記録を採り、全環境が pass なら確認済み。
 */
export function deviceStatus(candidate, checks, exclusions = []) {
  if (!candidate) return { reached: false, basis: "納品候補なし", missing: [], failed: [] };
  const excluded = exclusions.find((x) => x.subjectId === candidate.subjectId);
  if (excluded) return { reached: false, excluded: true, basis: `対象外 (${excluded.decidedOn}): ${excluded.reason}`, missing: [], failed: [] };
  const envs = requiredEnvironments(candidate);
  const mine = (checks ?? []).filter((c) => c.subjectId === candidate.subjectId && c.zipSha256 === candidate.zip.sha256);
  const latest = (env) => mine.filter((c) => c.environment === env).sort((a, b) => a.checkedOn.localeCompare(b.checkedOn)).at(-1);
  const missing = envs.filter((e) => !latest(e));
  const failed = envs.filter((e) => latest(e)?.result === "fail");
  const reached = envs.length > 0 && missing.length === 0 && failed.length === 0;
  const name = (e) => DEVICE_ENVIRONMENTS[e];
  const basis = reached
    ? `${envs.map(name).join("・")} で確認 (${envs.map((e) => latest(e).checkedOn).sort().at(-1)})`
    : [failed.length ? `不合格: ${failed.map(name).join("・")}` : null, missing.length ? `未確認: ${missing.map(name).join("・")}` : null].filter(Boolean).join(" / ");
  return { reached, basis, missing, failed };
}

/** 販売の段階 (DATA-PACK-ROLLOUT-01 PHASE 21)。検査に合格しただけでは「販売中」「受取確認済み」「採算確認済み」にしない */
export const SALES_STAGES = [
  ["prototype", "非公開試作"],
  ["real-data", "実データ検証済み"],
  ["deliverable", "販売用納品物完成"],
  ["device", "実機確認済み"],
  ["approval", "公開承認"],
  ["on-sale", "販売中"],
  ["buyer-receipt", "購入者側の受取確認済み"],
  ["observing", "効果観測中"],
  ["profitable", "採算確認済み"],
];

/**
 * 版ごとの段階。reached は true / false (根拠つき)。最後に連続して true の段階が現在地。
 * sold = 販売中の版 (note に添付済み)、candidate = 納品候補 (未公開)。
 * judgement = 改善・停止・保留 (商品群の構え) は段階とは別に持つ。
 */
export function salesStages({ row, proto, delivery, soldDelivery, measure, profit, stance, deviceChecks = [], deviceExclusions = [] }) {
  const st = (id, reached, basis) => ({ id, label: SALES_STAGES.find(([k]) => k === id)[1], reached, basis });
  const observed = measure?.salesCoverage === "covered";
  const profitable = profit?.contributionYen !== null && profit?.contributionYen !== undefined && profit.contributionYen >= 0;
  const profitStage = st("profitable", profitable, profit?.contributionYen === null || profit?.contributionYen === undefined ? "販売数が欠測で判定しない" : profit.verdict);
  const sold = [
    st("prototype", true, "販売中の版は試作の段階を経ずに公開済み (2026-10)"),
    st("real-data", Boolean(soldDelivery), soldDelivery ? `固定版 ${soldDelivery.version} の SHA を台帳と照合` : "販売中の版の照合記録なし"),
    st("deliverable", Boolean(soldDelivery), soldDelivery ? `添付 ZIP ${soldDelivery.sha256.slice(0, 12)}…` : "添付 ZIP の記録なし"),
    st("device", soldDelivery?.officeValidation === "verified", soldDelivery?.officeValidation === "verified" ? `Office 実機 ${soldDelivery.verifiedAt ?? ""} (Windows)` : `Office 実機 ${soldDelivery?.officeValidation ?? "記録なし"}`),
    st("approval", true, "公開済み"),
    st("on-sale", row.noteId !== null, row.noteId ? `note ${row.noteId} (${row.publishedOn ?? "公開日不明"})` : "販売記事なし"),
    st("buyer-receipt", false, "購入者アカウントでの受取の記録なし"),
    st("observing", observed, observed ? `販売数 ${measure.units} 件 (${measure.salesPeriod})` : "販売数が欠測"),
    profitStage,
  ];
  const c = delivery;
  const candidate = [
    st("prototype", Boolean(proto?.passed), proto ? `${proto.kind} 検算 ${proto.checks} 件${proto.passed ? "" : "・不合格"}` : "試作なし"),
    st("real-data", proto?.dataMode === "real", proto ? (proto.dataMode === "real" ? "実データ" : `入力が ${proto.dataMode}`) : "試作なし"),
    st("deliverable", Boolean(c?.passed), c ? `${c.candidateVersion}・${c.files.length} ファイル・検査 ${c.checks} 件${c.passed ? "" : `・不合格 ${c.failures.length}`}` : "納品候補なし"),
    (() => { const d = deviceStatus(c, deviceChecks, deviceExclusions); return st("device", d.reached, d.basis); })(),
    st("approval", ["approved", "published"].includes(c?.status), "販売添付の差し替えは運営者の承認が要る"),
    st("on-sale", c?.status === "published", "未公開"),
    st("buyer-receipt", false, "未公開"),
    st("observing", false, "未公開"),
    st("profitable", false, "未公開"),
  ];
  const current = (list) => { let last = null; for (const x of list) { if (!x.reached) break; last = x; } return last ? last.label : "未着手"; };
  return { sold, candidate, soldStage: current(sold), candidateStage: current(candidate), judgement: { "price-test": "改善 (価格の実験中)", keep: "継続", hold: "保留", stop: "停止" }[stance] ?? "未分類" };
}

function nextAction(phases) {
  const open = PHASES.find((ph) => phases[ph.id].status === "incomplete");
  if (open) return `${open.id} ${open.name}: ${phases[open.id].basis}`;
  const wait = PHASES.find((ph) => phases[ph.id].status === "awaiting-approval");
  if (wait) return `${wait.id} ${wait.name}: 運営者の承認待ち`;
  const obs = PHASES.find((ph) => phases[ph.id].status === "awaiting-observation");
  if (obs) return `${obs.id} ${obs.name}: 試行の承認後に観測`;
  return "なし";
}

/** 工程ごとの全件数・状態別件数と該当行 */
export function summarizePhases(matrix) {
  return PHASES.map((ph) => {
    const counts = Object.fromEntries(Object.keys(STATUS).map((s) => [s, 0]));
    for (const row of matrix) counts[row.phases[ph.id].status] += 1;
    return {
      ...ph,
      total: matrix.length,
      counts,
      incompleteIds: matrix.filter((row) => row.phases[ph.id].status === "incomplete").map((row) => row.productId ?? row.articleKey),
    };
  });
}

/**
 * 開発候補の採否。verdict は included / bundle / standalone / hold / rejected。
 * 試作が要る (included・bundle・standalone) のに検査記録が無い・不合格なら未完了。
 */
export const VERDICT = { included: "同梱", bundle: "横断", standalone: "単品", hold: "保留", rejected: "見送り" };
export function evaluateCandidates({ candidates, evidence }) {
  const proto = new Map((evidence?.prototypes ?? []).map((p) => [p.subjectId, p]));
  return candidates.map((c) => {
    const e = c.evaluation;
    const p = proto.get(c.id);
    let status;
    if (!e?.verdict) status = cell("incomplete", "採否未記録");
    else if (!e.reason) status = cell("incomplete", "採否の理由なし");
    else if (["hold", "rejected"].includes(e.verdict)) status = cell(e.verdict === "hold" ? "awaiting-approval" : "stopped", e.reason);
    else if (!p) status = cell("incomplete", "条件を満たすのに試作の検査記録なし");
    else if (!p.passed) status = cell("incomplete", `試作の検査不合格: ${p.failures?.join(",")}`);
    else status = cell("prototype", `${p.kind} を ${p.dataMode === "real" ? "実データ" : p.dataMode === "mixed" ? "実データ+架空" : "架空入力"}で検算 ${p.checks} 件`);
    return { id: c.id, name: c.name, form: c.form, verdict: e?.verdict ?? null, verdictLabel: e?.verdict ? VERDICT[e.verdict] : null, reason: e?.reason ?? null, reopen: e?.reopen ?? null, status };
  });
}

/** 全件検収の機械検査。漏れを文字列の配列で返す (空なら合格) */
export function acceptanceFailures({ population, matrix, candidateRows, baselineDiff }) {
  const failures = [];
  for (const a of population.anomalies) failures.push(`母集団 ${a.kind}: ${a.ref} ${a.reason}`);
  const ids = matrix.map((r) => r.productId);
  if (new Set(ids).size !== ids.length) failures.push("商品×工程に重複した商品ID");
  for (const row of matrix) {
    for (const ph of PHASES) {
      const c = row.phases[ph.id];
      if (!c) failures.push(`${row.productId} ${ph.id}: 状態なし`);
      else if (c.status === "incomplete") failures.push(`${row.productId} ${ph.id}: ${c.basis}`);
      else if (!c.basis) failures.push(`${row.productId} ${ph.id}: 根拠なし`);
    }
  }
  for (const c of candidateRows) if (c.status.status === "incomplete") failures.push(`${c.id} ${c.name}: ${c.status.basis}`);
  for (const id of baselineDiff.removedProducts) failures.push(`基準の商品が消えた (理由の記録が要る): ${id}`);
  for (const id of baselineDiff.removedCandidates) failures.push(`基準の候補が消えた (理由の記録が要る): ${id}`);
  return failures;
}
