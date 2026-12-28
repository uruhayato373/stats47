// npm run estat:catalog:pull → npm run estat:ssds-observations -- --out /tmp/ssds.json
// npm run estat:coverage -- --observations /tmp/ssds.json --out /tmp/coverage
// 台帳・公開キー・出典・掲載先を結ぶ読み取り専用の監査。出力は配信用データに使わない。
import fs from "node:fs";
import path from "node:path";
import { METRICS_REGISTRY as registry } from "@stats47/data-configs";
import { canonicalSurveyHubKey as hub } from "@stats47/data-configs/content/href";
import units from "@stats47/data-configs/unit";
import { resolveProvenanceByParams } from "@stats47/data-configs/provenance";
import { GONE_RANKING_KEYS, REDIRECTED_RANKING_KEYS } from "@stats47/ranking/config";
import { municipalityRankingsForSurvey } from "@stats47/ranking/survey";
import { resolveSurveyLinkage } from "../../../packages/ranking/src/builders/build-ranking-item-from-metric.ts";
import { datasetDir, datasetPath } from "../../../config/datasets.mjs";
import { METRIC_LINKAGE_DIR } from "../../../config/paths.mjs";
import { loadPulled, loadMetricLinkage } from "../../../packages/ops/src/estat/catalog-pulled.mjs";
import { financeNote, unitAccepted } from "../../../packages/ops/src/estat/ssds-level-exceptions.mjs";
import { classifyFine } from "../../../packages/ops/src/estat/fine-classification.mjs";
import { prefectureYearIssue } from "../../../packages/ops/src/estat/ssds-level-coverage.mjs";
import { indexDefinitions, buildRules, decideYearFormat } from "../../../packages/ops/src/estat/ssds-year-format.mjs";
import { baseItemTwin, distinctTitleKey, hasBasisQualifier, indexAliasedExisting, stripIndicatorCode } from "../../../packages/ops/src/estat/base-item-duplicate.mjs";
import { parseCsv } from "../../../packages/ops/src/metrics/lib/measurement-cycle.mjs";
import { toCsv } from "../../../packages/ops/src/products/lib/muni-data-product.mjs";
import { readCsvParts } from "../../../packages/ops/src/metrics/lib/csv-parts.cjs";

const option = name => process.argv.includes(name) && process.argv[process.argv.indexOf(name) + 1];
const dir = option("--out");
const input = option("--observations");
if (!dir || !input) throw new Error("--observations <path> --out <dir> を指定してください");
const read = file => JSON.parse(fs.readFileSync(file, "utf8"));
const data = id => read(datasetPath(id));
const join = values => [...new Set(values)].join(" / ");
const counts = rows => Object.fromEntries(Object.entries(Object.groupBy(rows, x => x.区分)).map(([k,v]) => [k, v.length]));
const write = (name, rows) => {
  const headers = Object.keys(rows[0]);
  const cells = rows.map(row => headers.map(h => /^[=+@-]/.test(row[h]) ? "'" + row[h] : row[h]));
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, name + ".csv"), toCsv(headers, cells, { bom: true }));
};

const root = ".local/estat-catalog";
const screenOnly = process.argv.includes("--screen-only");
const manifest = screenOnly ? null : read(path.join(root, "manifest.json"));
const tables = screenOnly ? [] : loadPulled(root).tables.filter(t => !t.removedAt);
if (!screenOnly && (tables.length !== manifest.lastRun.listTables || new Set(tables.map(t => t.statsDataId)).size !== tables.length))
  throw new Error("統計表索引の欠損または重複");
const metrics = loadMetricLinkage(METRIC_LINKAGE_DIR);
if (metrics.length !== Object.keys(registry).length) throw new Error("指標索引を再生成してください");
const refs = new Map();
for (const m of metrics) for (const s of m.sources) {
  if (!refs.has(s.statsDataId)) refs.set(s.statsDataId, new Set());
  refs.get(s.statsDataId).add(m.metricKey);
}
const regional = tables.filter(t => ["2", "3"].includes(t.collectArea)).map(t => {
  if (!t.meta) throw new Error("地域メタなし " + t.statsDataId);
  const keys = refs.get(t.statsDataId);
  return { 区分: keys ? "指標定義で参照" : "指標定義に直接参照なし", 調査: t.statName, 統計表: t.title,
    表ID: t.statsDataId, 集計地域区分: t.collectArea, 地域軸の推定: t.meta.areaKind, 地域数: t.meta.areaCount,
    表に47県あり: !!t.meta.has47Pref, 表の更新日: t.updatedDate, 参照指標: join(keys ?? []),
    URL: "https://www.e-stat.go.jp/dbview?sid=" + t.statsDataId };
});

const master = data("surveys.master");
const names = new Map(master.map(s => [s.id, s.name]));
const administrativeSources = data("surveys.source-names").administrativeSources ?? {};
const taxonomy = new Map(data("surveys.taxonomy").surveys.map(s => [s.surveyId, s]));
// ページの索引は種別ごとに分割される (ranking は 2026-12-18 から ranking-a/f/o)。分割の一覧は content.entities の shards が正本
const shardsOf = kind => data("content.entities").shards.filter(s => s.kind === kind).map(s => s.key);
const published = kind => new Set(shardsOf(kind).flatMap(key => read(path.join(datasetDir("content.pages"), key + ".json")).pages)
  .filter(x => x.published).map(x => x.key));
const pref = published("ranking"), city = published("municipality-ranking"), blogs = published("blog");
const usage = new Map();
const coverage = metrics.map(m => {
  const k = m.metricKey;
  const metric = registry[k];
  const sources = resolveSurveyLinkage(metric, registry).surveyIds;
  const pages = kind => m.consumers.filter(x => x.kind === kind).map(x => x.pageId.slice(kind.length + 1));
  const row = {
    区分: pref.has(k) ? city.has(k) ? "両方" : "都道府県のみ" : city.has(k) ? "市区町村のみ" : "独立ランキングなし",
    指標: m.title, 補足: metric.subtitle, キー: k, 出典: join(sources.map(id => names.get(id))),
    テーマ: join(pages("theme")), 市区町村テーマ: join(pages("municipality-theme")),
    都道府県ページ数: pages("area").length, 地域テーマ: join(pages("area-theme").map(s => s.split(":")[1])),
    ブログ: join(pages("blog").filter(s => blogs.has(s))),
    都道府県URL: pref.has(k) ? "https://stats47.jp/ranking/" + k : "",
    市区町村URL: city.has(k) ? "https://stats47.jp/municipalities/ranking/" + k : "",
  };
  usage.set(k, row);
  return row;
});

const snapshots = datasetDir("gsc.snapshots");
const week = fs.readdirSync(snapshots).filter(w => /^\d{4}-W\d{2}$/.test(w) && fs.existsSync(path.join(snapshots, w, "pages-finalized7d.csv"))).sort().at(-1);
const traffic = new Map(parseCsv(readCsvParts(path.join(snapshots, week, "pages-finalized7d.csv"))).map(x => [x.page, x]));
const exceptions = data("estat.ssds-level-exceptions");
const def = indexDefinitions(data("estat.ssds-definitions")), rules = buildRules(data("estat.ssds-year-format-decisions"));
const observations = read(input).results;
const obs = new Map(observations.map(x => [x.id, x]));
const hashes = new Map(data("estat.table-snapshots").tables.map(x => [x.statsDataId, x.manifestSha256]));
const pending = data("estat.expansion-queue").queue.filter(x => x.status === "candidate");
if (obs.size !== pending.length || observations.length !== obs.size) throw new Error("候補と観測の件数が不一致");
// 採用済み定義と別年推計の表記ゆれ、基準年を落とすと同名になる新規案を別途抽出。
const normalize = title => title.normalize("NFKC").replace(/[\s()]/g, "").replace(/年推計$/, "年");
const existing = Object.groupBy(Object.values(registry).filter(m => m.entities.includes("prefecture")),
  m => normalize(m.title + (m.subtitle ?? "")));
// 候補同士の同名は、基準年の区別子 (県民経済計算の平成17・23・27年基準) と出典の調査が同じものだけを重複とする。
// キューの題は基準年を落としているので、項目名の原文で比べる。基準年や調査が違えば別の系列
const rawNames = new Map(read(path.join(datasetDir("estat.candidates"), "ssds-candidates.json")).map(c => [c.statsDataId + "|" + c.cdCat01, c.name]));
const surveyIdsOf = x => resolveProvenanceByParams(x.statsDataId, x.cdCat01).map(s => s.id).sort().join("+");
const titleKeyOf = x => distinctTitleKey(rawNames.get(x.id) ?? x.title) + "|" + surveyIdsOf(x);
const sameTitle = Object.groupBy(pending, titleKeyOf);
// 「#符号_」付きの県版項目は、計算式が基礎項目の別名なら、基礎項目が既に指標か候補のとき同じ量として止める
const indicators = new Map(data("estat.ssds-definitions").indicators.map(i => [i.code, i]));
const existingKeys = new Map();
for (const m of Object.values(registry)) {
  const s = m.source;
  if (s?.kind !== "estat" || !s.cdCat01) continue;
  const id = s.statsDataId + "|" + s.cdCat01;
  existingKeys.set(id, [...(existingKeys.get(id) ?? []), m.key]);
}
const pendingIds = new Set(pending.map(x => x.id));
const aliasedExisting = indexAliasedExisting(existingKeys, indicators);
const links = new Map(data("estat.ssds-level-links").links.map(l => [l.prefStatsDataId + "|" + l.prefCat01, l]));
const proposals = [];
const checks = {};
// 細分の区分に使う、既に定義がある項目の題名 (「（基本票）」などの区別を落とさない原文)
const definedTitles = new Set(data("estat.expansion-queue").queue.filter(x => x.key).map(x => x.title));
const byHub = new Map();
const candidates = pending.map(x => {
  const o = obs.get(x.id);
  if (!o || !o.manifest || hashes.get(x.statsDataId) !== o.manifest) throw new Error("再照合が必要 " + x.id);
  const decision = decideYearFormat(x, def, rules);
  const sources = resolveProvenanceByParams(x.statsDataId, x.cdCat01).filter(s => names.has(s.id));
  const m = registry[x.cityMetricKey], page = usage.get(x.cityMetricKey);
  const gsc = traffic.get(page?.市区町村URL);
  const reasons = [];
  if (!o.latestComplete) reasons.push("最終年47県未充足");
  if (o.duplicateYears.length) reasons.push("重複行");
  if (!decision.yearFormat) reasons.push("年・年度不明");
  // 統計調査でなく行政業務の集計が原典のもの (消防年報・旅券統計など) は、調査マスタに登録せず、指標に surveyScope: "not-applicable" と理由を書く規約
  // (survey-linkage-standards.md)。原典名が対応表の administrativeSources にある場合だけ、調査未解決にしない
  const unresolvedNames = resolveProvenanceByParams(x.statsDataId, x.cdCat01).filter(s => !names.has(s.id)).map(s => s.name);
  const administrative = !sources.length && unresolvedNames.length > 0 && unresolvedNames.every(n => administrativeSources[n]);
  if (!sources.length && !administrative) reasons.push("調査未解決");
  if (x.levelGap) {
    if (!m || !city.has(m.key) || pref.has(m.key)) throw new Error("市区町村の公開状態を確認 " + x.id);
    if (decision.yearFormat && decision.yearFormat !== m.yearFormat) reasons.push("年・年度差異");
    // ｍ2 と m²、ｔ と t の表記差は許す。倍率や分母の違いは換算せず保留する。
    if ((!o.unit || units.parseUnit(o.unit).normalized !== units.parseUnit(m.unit).normalized) &&
        !unitAccepted(exceptions, x.id, o.unit, m.unit)) reasons.push("単位差異");
    const yearIssue = prefectureYearIssue(o.latestFull, m);
    if (yearIssue) reasons.push(yearIssue);
    if (m.seriesEnd) reasons.push("系列終了");
  }
  const review = [];
  // 題名の先頭の「#符号_」を残したままだと、同じ量の既存の指標と一致しない
  // 基準年の区別子を持つ項目は、基準年を含めた題名で比べる (既存の題名は基準年を持たないので別の系列になる)
  const raw = rawNames.get(x.id) ?? x.title;
  const conflicts = existing[hasBasisQualifier(raw) ? distinctTitleKey(raw) : normalize(stripIndicatorCode(x.title))] ?? [];
  if (conflicts.length) review.push("既存定義と同名");
  // 手で書いた定義は取り込みの索引に載らず、同じ項目がキューに候補として残る。出典の組そのものが既存なら止める
  if (existingKeys.has(x.id)) review.push("既存定義と同じ項目");
  const twin = baseItemTwin(x, indicators, existingKeys, pendingIds);
  const aliased = aliasedExisting.get(x.id) ?? [];
  if (aliased.length) review.push("別名の指標が既存定義にある");
  if (twin?.existing.length) review.push("元の項目が既存定義と同量");
  else if (twin) review.push("元の項目の候補と同量");
  if (sameTitle[titleKeyOf(x)].length > 1) review.push("候補内で同名");
  const requiredNote = x.title.includes("市町村財政") ? financeNote(exceptions, x.id) : undefined;
  if (requiredNote === null) review.push("県集計の純計・総計を確認");
  if (x.levelGap && !reasons.length) {
    const link = links.get(x.id);
    if (!link || link.cityStatsDataId !== m.source.statsDataId || link.cityCat01 !== m.source.cdCat01 ||
        m.source.kind !== "estat" || m.citySource || m.entities.length !== 1 || !m.entities.includes("city") ||
        GONE_RANKING_KEYS.has(m.key) || REDIRECTED_RANKING_KEYS.has(m.key)) review.push("出典・URLを確認");
    if (!review.length) {
      // 既存の市区町村側の取り込み条件と年範囲をそのまま残す。台帳への自動適用はしない。
      proposals.push({ key: m.key, tableManifest: o.manifest, latestFull: o.latestFull, years: m.years,
        ...(requiredNote ? { requiredNote } : {}),
        changes: { entities: ["prefecture", "city"], citySource: m.source,
          source: { kind: "estat", statsDataId: x.statsDataId, cdCat01: x.cdCat01,
            displayName: "社会・人口統計体系", url: m.source.url } } });
    }
  }
  checks[x.id] = { year: o.latestFull, surveys: sources.map(s => s.id),
    issues: [...reasons, ...review], cityKey: x.cityMetricKey ?? null, ...(administrative ? { administrativeSources: unresolvedNames } : {}),
    ...(x.fine ? { fine: classifyFine({ title: x.title, year: o.latestFull, issues: [...reasons, ...review] }, definedTitles) } : {}) };
  const group = x.levelGap ? "県版追加" : x.fine ? "細分" : "新規";
  const row = { 区分: group, 判定: reasons.length ? "保留" : "一次通過", 保留理由: reasons.join("・"),
    要確認: review.join("・"), 既存同名キー: join([...conflicts.map(c => c.key), ...(twin?.existing ?? []), ...aliased]),
    指標: x.title, 単位: o.unit, 最終収録年: o.last, 最新47県充足年: o.latestFull, 充足年数: o.fullYears,
    年区分: decision.yearFormat, 調査: join(sources.map(s => s.name)), 表ID: x.statsDataId, コード: x.cdCat01,
    市区町村キー: x.cityMetricKey, 市区町村単位: m?.unit, 市区町村テーマ: page?.市区町村テーマ,
    ブログ: page?.ブログ, 市区町村URL: page?.市区町村URL, 市区町村GSC週: week,
    市区町村クリック: gsc ? Number(gsc.clicks) : null, 市区町村表示: gsc ? Number(gsc.impressions) : null,
    既存優先度: x.priority, 年区分の根拠: decision.reason };
  for (const id of new Set(sources.map(s => hub(s.id)))) {
    if (!byHub.has(id)) byHub.set(id, []);
    byHub.get(id).push(row);
  }
  return row;
});
const surveys = data("surveys.portfolio").surveys.map(s => {
  const id = s.surveyId, related = taxonomy.get(id), own = hub(id) === id;
  const rows = own ? byHub.get(id) ?? [] : [];
  const pass = rows.filter(r => r.判定 === "一次通過");
  return { 調査: s.name, 調査ID: id, 集約先: hub(id), 県指標数: s.activeItemCount,
    市区町村指標数_集約後: own ? municipalityRankingsForSurvey(id).length : null,
    テーマ: join(related?.themeKeys ?? []), ブログ: join(related?.blogSlugs ?? []),
    県版追加一次通過: pass.filter(r => r.区分 === "県版追加").length,
    新規一次通過: pass.filter(r => r.区分 === "新規").length, 細分一次通過: pass.filter(r => r.区分 === "細分").length,
    保留: rows.length - pass.length, 解説あり: s.editorialContentExists, GSC表示: s.metrics?.gsc?.impressions };
});
fs.mkdirSync(dir, { recursive: true });
if (screenOnly) {
  const manifests = Object.fromEntries(pending.map(x => [x.statsDataId, hashes.get(x.statsDataId)]));
  fs.writeFileSync(path.join(dir, "checks.json"), JSON.stringify({ manifests, checks }));
} else write("tables", regional);
fs.writeFileSync(path.join(dir, "proposals.json"), JSON.stringify({ status: "review", proposals }, null, 2) + "\n");
write("metrics", coverage);
write("surveys", surveys);
write("candidates", candidates.sort((a,b) => a.判定.localeCompare(b.判定, "ja") || (b.市区町村クリック ?? -1) - (a.市区町村クリック ?? -1)
  || (b.市区町村表示 ?? -1) - (a.市区町村表示 ?? -1) || b.既存優先度 - a.既存優先度));
console.log({ catalog: manifest?.generatedAt, week, tables: counts(regional), metrics: counts(coverage), surveys: surveys.length,
  proposals: proposals.length, candidates: counts(candidates), passed: counts(candidates.filter(r => r.判定 === "一次通過")) });
