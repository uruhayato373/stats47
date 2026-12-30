import assert from "node:assert/strict";
import test from "node:test";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { loadMetricLinkage, loadPulled } from '../catalog-pulled.mjs';

test("getAppId は共通入口で CI の注入値を使う", () => {
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../../..");
  const env = { ...process.env };
  delete env.NEXT_PUBLIC_ESTAT_APP_ID;
  const probe = (environment, expression) => spawnSync(process.execPath, [
    "--input-type=module", "-e",
    `import { getAppId } from "./packages/ops/src/estat/catalog-api.mjs"; if (!(${expression})) process.exit(1);`,
  ], { cwd: root, env: environment, encoding: "utf8" });

  // Never read developer credential files in tests; fallback parsing has isolated entry tests.
  const ci = probe({ ...env, NEXT_PUBLIC_ESTAT_APP_ID: "ci-test-id" }, 'getAppId() === "ci-test-id"');
  assert.equal(ci.status, 0, ci.stderr);
});

test('metric linkage reads every shard and rejects missing or duplicate metric IDs', () => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'stats47-metric-linkage-'));
  assert.throws(() => loadMetricLinkage(directory), /索引が無い/);
  const shard = (name, metricKey) => fs.writeFileSync(path.join(directory, name), JSON.stringify({version: 1, entries: [{metricKey, sources: [{statsDataId: 'TABLE'}]}]}));
  shard('linkage-000.json', 'beta');
  shard('linkage-001.json', 'alpha');
  assert.deepEqual(loadMetricLinkage(directory).map((entry) => entry.metricKey), ['alpha', 'beta']);
  shard('linkage-000.json', 'alpha');
  assert.throws(() => loadMetricLinkage(directory), /重複または不正/);
});
import { PREFECTURES } from "../../../../area/mirror/prefectures.cjs";

/** 全国の行 (地域の軸の fixture で使い回す) */
const NATIONAL_ROW = { "@code": "00000", "@name": "全国" };
import {
  classifyTimeKind,
  classRows,
  normalizeCollectArea,
  normalizeListRows,
  normalizeTableRow,
  PREFECTURE_CODES,
  summarizeMeta,
} from "../../../../estat-api/src/catalog/normalize.mjs";
import {
  buildPlan,
  checkListCompleteness,
  computeSurveysSummary,
  MAX_ATTEMPTS,
  markRemoved,
  recordFetchFailure,
  recordFetchSuccess,
  upsertTableRow,
} from "../catalog-index.mjs";

function classObj(id, name, items) {
  return { "@id": id, "@name": name, CLASS: items };
}

function metaResponse({ classObjs, tableOverrides = {} } = {}) {
  return {
    GET_META_INFO: {
      RESULT: { STATUS: 0 },
      METADATA_INF: {
        TABLE_INF: {
          "@id": "0000010101",
          STAT_NAME: { $: "社会・人口統計体系", "@code": "00200502" },
          GOV_ORG: { $: "総務省" },
          TITLE: { $: "Ａ　人口・世帯" },
          CYCLE: "年次",
          UPDATED_DATE: "2024-03-29",
          COLLECT_AREA: "2",
          MAIN_CATEGORY: { "@no": "02", $: "人口・世帯" },
          ...tableOverrides,
        },
        CLASS_INF: { CLASS_OBJ: classObjs },
      },
    },
  };
}

// 県の名前は台帳の正式名 (地域判定はコードと正式な県名の組を見る)
const prefClassItems = PREFECTURES.map((p) => ({
  "@code": p.prefCode,
  "@name": p.prefName,
}));

test("normalizeTableRow: getStatsList/getMetaInfo 共通の TABLE_INF を正規化する", () => {
  const raw = {
    "@id": "0000010101",
    STAT_NAME: { $: "社会・人口統計体系", "@code": "00200502" },
    GOV_ORG: { $: "総務省" },
    TITLE: { $: "Ａ　人口・世帯" },
    CYCLE: "年次",
    SURVEY_DATE: "0",
    OPEN_DATE: "2024-03-29",
    UPDATED_DATE: "2024-03-29",
    COLLECT_AREA: "2",
    MAIN_CATEGORY: { "@no": "02", $: "人口・世帯" },
  };
  const row = normalizeTableRow(raw);
  assert.equal(row.statsDataId, "0000010101");
  assert.equal(row.statCode, "00200502");
  assert.equal(row.statName, "社会・人口統計体系");
  assert.equal(row.title, "Ａ　人口・世帯");
  assert.equal(row.govOrg, "総務省");
  assert.equal(row.collectArea, "2");
  assert.deepEqual(row.mainCategory, { code: "02", name: "人口・世帯" });
  assert.equal(row.subCategory, null);
});

test("normalizeCollectArea: e-Stat実測の日本語ラベルを数字コードへ正規化する (2026-09-16回帰)", () => {
  // 実測: getStatsList の COLLECT_AREA は型定義の "1"/"2"/"3" ではなく日本語ラベルを返す
  // (初回run で全23,180件のcollectAreaが空扱いになりtoFetchMeta=0になった実障害)
  assert.equal(normalizeCollectArea("全国"), "1");
  assert.equal(normalizeCollectArea("都道府県"), "2");
  assert.equal(normalizeCollectArea("市区町村"), "3");
  assert.equal(normalizeCollectArea("2"), "2");
  // 該当なしは "0"。DB の約 85% (家計調査は全 126 表) がこれで、collectArea=1/2/3 の一覧に出ない (2026-11-02 実測)
  assert.equal(normalizeCollectArea("該当なし"), "0");
  assert.equal(normalizeCollectArea("不明な値"), null);
  assert.equal(normalizeCollectArea(null), null);
});

test("normalizeTableRow: 日本語ラベルのCOLLECT_AREAでも正しい数字コードになる", () => {
  const raw = { "@id": "0000010101", COLLECT_AREA: "都道府県" };
  assert.equal(normalizeTableRow(raw, "9").collectArea, "2"); // ラベルが読めればfallbackより優先
  const rawNone = { "@id": "0000010101", COLLECT_AREA: "該当なし" };
  assert.equal(normalizeTableRow(rawNone, "2").collectArea, "0"); // 該当なしもラベルとして読む
  const rawUnknown = { "@id": "0000010101", COLLECT_AREA: "不明な値" };
  assert.equal(normalizeTableRow(rawUnknown, "2").collectArea, "2"); // 読めなければfallbackへ
});

test("normalizeListRows: 区分ごとに別の行で返る同じ表を 1 表にまとめ、全区分を残す", () => {
  // 国勢調査の実例: 1 表が 全国・都道府県・市区町村 の 3 行で返る (2026-11-02)
  const rows = normalizeListRows([
    { "@id": "A", COLLECT_AREA: "全国" },
    { "@id": "A", COLLECT_AREA: "市区町村" },
    { "@id": "A", COLLECT_AREA: "都道府県" },
    { "@id": "B", COLLECT_AREA: "該当なし" },
  ]);
  assert.equal(rows.size, 2);
  assert.deepEqual(rows.get("A").collectAreas, ["1", "2", "3"]);
  assert.equal(rows.get("A").collectArea, "3"); // 最も細かい区分
  assert.deepEqual(rows.get("B").collectAreas, ["0"]);
});

test("buildPlan: 区分を複数持つ表は、どれか 1 つが metaScope に入れば meta を取る", () => {
  const fresh = new Map([["A", row("A", { collectArea: "2", collectAreas: ["1", "2"] })]]);
  const plan = buildPlan({ existingTables: [], freshRows: fresh, manifest: {}, metaScope: [1] });
  assert.deepEqual(plan.toFetchMeta.map((r) => r.statsDataId), ["A"]);
});

test("buildPlan: 指標が参照する表は、区分が範囲外でも meta の無い既存表を含めて取る", () => {
  const fresh = new Map([["A", row("A", { collectArea: "1" })], ["B", row("B", { collectArea: "1" })], ["C", row("C", { collectArea: "1" })]]);
  const existing = [{ ...row("B", { collectArea: "1" }) }, { ...row("C", { collectArea: "1" }) }];
  const plan = buildPlan({ existingTables: existing, freshRows: fresh, manifest: {}, metaScope: [2, 3], metaTableIds: ["A", "B"] });
  assert.deepEqual(plan.toFetchMeta.map((r) => r.statsDataId).sort(), ["A", "B"]);
});

test("classifyTimeKind: 名称の末尾から年次/年度/月次を判定する", () => {
  assert.equal(classifyTimeKind("2023年"), "calendar-year");
  assert.equal(classifyTimeKind("2023年度"), "fiscal-year");
  assert.equal(classifyTimeKind("2023年4月"), "month");
  assert.equal(classifyTimeKind("不明"), "other");
  assert.equal(classifyTimeKind(null), "other");
});

test("summarizeMeta: time 軸から year を4桁化し timeKind を多数決で決める", () => {
  const response = metaResponse({
    classObjs: [
      classObj("tab", "観測値", [{ "@code": "00001", "@name": "観測値" }]),
      classObj("area", "地域", [
        NATIONAL_ROW,
        ...prefClassItems,
      ]),
      classObj("time", "時間軸", [
        { "@code": "2023000000", "@name": "2023年" },
        { "@code": "2022000000", "@name": "2022年" },
      ]),
    ],
  });
  const summary = summarizeMeta(response);
  assert.deepEqual(summary.years, ["2022", "2023"]);
  assert.equal(summary.timeKind, "calendar-year");
  assert.equal(summary.tableRow.statsDataId, "0000010101");
  assert.equal(summary.sourceUpdatedDate, "2024-03-29");
});

test("summarizeMeta: area 軸が47都道府県ならprefecture、areaCountも47件で記録する", () => {
  const response = metaResponse({
    classObjs: [
      classObj("area", "地域", [NATIONAL_ROW, ...prefClassItems]),
      classObj("time", "時間軸", [{ "@code": "2023000000", "@name": "2023年" }]),
    ],
  });
  const summary = summarizeMeta(response);
  assert.equal(summary.areaKind, "prefecture");
  assert.equal(summary.has47Pref, true);
  assert.equal(summary.prefDim, "area");
  assert.equal(summary.areaCount, 48); // 全国(00000) + 47県 = 軸の実カード数
});

test("summarizeMeta: 都道府県が area でなく catNN に入っていても検出する", () => {
  const response = metaResponse({
    classObjs: [
      classObj("cat01", "都道府県別内訳", prefClassItems),
      classObj("time", "時間軸", [{ "@code": "2023000000", "@name": "2023年" }]),
    ],
  });
  const summary = summarizeMeta(response);
  assert.equal(summary.prefDim, "cat01");
  assert.equal(summary.has47Pref, true);
  assert.equal(summary.areaKind, "prefecture");
});

test("summarizeMeta: 独自コードに短い県名が付いた軸は、県の候補として拾う (0004025792 の形)", () => {
  const short = PREFECTURES.map((p, i) => ({ "@code": String(i + 2), "@name": p.prefName.replace(/[都府県]$/, "") }));
  const meta = (classes) => ({ GET_META_INFO: { METADATA_INF: { TABLE_INF: { "@id": "0004025792" }, CLASS_INF: { CLASS_OBJ: [{ "@id": "cat02", "@name": "都道府県_003", CLASS: classes }] } } } });
  const summary = summarizeMeta(meta([{ "@code": "1", "@name": "全国" }, ...short]));
  assert.equal(summary.regionStatus, "candidate");
  assert.equal(summary.has47Pref, false);
  assert.ok(summary.regionReasons.some((r) => r.includes("candidate:short-prefecture-names")));
  assert.equal(summarizeMeta(meta(short.slice(0, 5))).regionStatus, "none");
});

test("summarizeMeta: 都道府県が全く無い area (全国のみ) は national と判定する", () => {
  const response = metaResponse({
    classObjs: [
      classObj("area", "地域", [NATIONAL_ROW]),
      classObj("time", "時間軸", [{ "@code": "2023000000", "@name": "2023年" }]),
    ],
  });
  const summary = summarizeMeta(response);
  assert.equal(summary.areaKind, "national");
  assert.equal(summary.has47Pref, false);
});

test("summarizeMeta: 市区町村コードのarea は municipality と判定する", () => {
  const response = metaResponse({
    classObjs: [
      classObj("area", "地域", [
        { "@code": "01100", "@name": "札幌市" },
        { "@code": "01101", "@name": "札幌市中央区" },
      ]),
      classObj("time", "時間軸", [{ "@code": "2023000000", "@name": "2023年" }]),
    ],
  });
  const summary = summarizeMeta(response);
  assert.equal(summary.areaKind, "municipality");
  assert.equal(summary.has47Pref, false);
});

test("classRows: tab/catNN のみ抽出し area/time を除外する", () => {
  const response = metaResponse({
    classObjs: [
      classObj("tab", "観測値", [{ "@code": "00001", "@name": "観測値" }]),
      classObj("cat01", "項目", [
        { "@code": "A1101", "@name": "総人口", "@level": "1" },
      ]),
      classObj("area", "地域", [NATIONAL_ROW]),
      classObj("time", "時間軸", [{ "@code": "2023000000", "@name": "2023年" }]),
    ],
  });
  const rows = classRows(response, "0000010101");
  assert.deepEqual(
    rows.map((r) => r.dim),
    ["tab", "cat01"],
  );
  assert.equal(rows[1].code, "A1101");
  assert.equal(rows[1].name, "総人口");
});

// --- index.mjs ---

function row(id, overrides = {}) {
  return { statsDataId: id, statCode: "00200502", statName: "s", title: "t", govOrg: "g", collectArea: "2", updatedDate: "2024-01-01", ...overrides };
}

test("buildPlan: 新規表は toFetchMeta に入り、L1から消えた表は removedIds に入る", () => {
  const fresh = new Map([
    ["A", row("A")],
    ["B", row("B")],
  ]);
  const plan = buildPlan({
    existingTables: [row("B", { meta: { sourceUpdatedDate: "2024-01-01", regionStatus: "confirmed" } }), row("C", { meta: { sourceUpdatedDate: "2024-01-01" } })],
    freshRows: fresh,
    manifest: {},
    metaScope: [2, 3],
  });
  assert.deepEqual(plan.newRows.map((r) => r.statsDataId), ["A"]);
  assert.deepEqual(plan.updatedRows, []);
  assert.deepEqual(plan.removedIds, ["C"]);
  assert.deepEqual(plan.toFetchMeta.map((r) => r.statsDataId), ["A"]);
});

test("buildPlan: updatedDate が meta.sourceUpdatedDate より新しければ再取得対象になる", () => {
  const fresh = new Map([["A", row("A", { updatedDate: "2024-06-01" })]]);
  const plan = buildPlan({
    existingTables: [row("A", { updatedDate: "2024-01-01", meta: { sourceUpdatedDate: "2024-01-01" } })],
    freshRows: fresh,
    manifest: {},
    metaScope: [2, 3],
  });
  assert.deepEqual(plan.updatedRows.map((r) => r.statsDataId), ["A"]);
  assert.deepEqual(plan.toFetchMeta.map((r) => r.statsDataId), ["A"]);
});

test("buildPlan: meta 未取得の既存表 (meta:null) は updated 扱いで再取得される", () => {
  const fresh = new Map([["A", row("A", { updatedDate: "2024-01-01" })]]);
  const plan = buildPlan({
    existingTables: [row("A", { updatedDate: "2024-01-01", meta: null })],
    freshRows: fresh,
    manifest: {},
    metaScope: [2, 3],
  });
  assert.deepEqual(plan.updatedRows.map((r) => r.statsDataId), ["A"]);
});

test("buildPlan: collectArea が metaScope 外なら toFetchMeta から除外する", () => {
  const fresh = new Map([["A", row("A", { collectArea: "1" })]]);
  const plan = buildPlan({ existingTables: [], freshRows: fresh, manifest: {}, metaScope: [2, 3] });
  assert.deepEqual(plan.newRows.map((r) => r.statsDataId), ["A"]);
  assert.deepEqual(plan.toFetchMeta, []);
});

test("buildPlan: metaStatCodes の調査は collectArea が該当なし (0) でも meta を取る", () => {
  const fresh = new Map([
    ["K", row("K", { statCode: "00200561", collectArea: "0" })],
    ["X", row("X", { statCode: "00200521", collectArea: "0" })],
  ]);
  const plan = buildPlan({ existingTables: [], freshRows: fresh, manifest: {}, metaScope: [2, 3], metaStatCodes: ["00200561"] });
  assert.deepEqual(plan.toFetchMeta.map((r) => r.statsDataId), ["K"]);
});

test("buildPlan: 取得対象外で一覧が変わらない meta 未取得の表は updated にしない (全 shard を毎回書き直さない)", () => {
  const plan = buildPlan({
    existingTables: [row("X", { collectArea: "0", meta: null }), row("Y", { collectArea: "0", meta: null })],
    freshRows: new Map([
      ["X", row("X", { collectArea: "0" })],
      ["Y", row("Y", { collectArea: "0", updatedDate: "2024-06-01" })],
    ]),
    manifest: {},
    metaScope: [2, 3],
  });
  assert.deepEqual(plan.updatedRows.map((r) => r.statsDataId), ["Y"]); // 一覧の更新日が変わった Y だけ索引を書き直す
  assert.deepEqual(plan.toFetchMeta, []);
});

test("checkListCompleteness: 取得件数が e-Stat の総件数と一致しなければ止める", () => {
  assert.equal(checkListCompleteness({ expectedTotal: 238822, fetchedRows: 238822 }).ok, true);
  // 2026-10-02 の索引は collectArea=1/2/3 だけを取り 23,849 表で、該当なしの約 20 万表が欠けていた
  const short = checkListCompleteness({ expectedTotal: 238822, fetchedRows: 23849 });
  assert.equal(short.ok, false);
  assert.match(short.reason, /23849/);
  assert.equal(checkListCompleteness({ expectedTotal: null, fetchedRows: 10 }).ok, false); // 総件数を読めないときも通さない
});

test("buildPlan: maxMeta で優先度順 (new→updated→retry) に打ち切る", () => {
  const fresh = new Map([
    ["A", row("A", { updatedDate: "2024-06-01" })],
    ["B", row("B")],
  ]);
  const manifest = { failed: [{ id: "Z", attempts: 1 }] };
  const plan = buildPlan({
    existingTables: [
      row("A", { updatedDate: "2024-01-01", meta: { sourceUpdatedDate: "2024-01-01" } }),
      row("Z", { meta: { sourceUpdatedDate: "2024-01-01" } }), // unchanged だが前回 fetch 失敗 → retry 候補
    ],
    freshRows: new Map([...fresh, ["Z", row("Z")]]),
    manifest,
    metaScope: [2, 3],
    maxMeta: 2,
  });
  // B は新規、A は更新、Z は retry。優先度は new → updated → retry
  assert.deepEqual(plan.toFetchMeta.map((r) => r.statsDataId), ["B", "A"]);
});

test("buildPlan: quarantine 済みや attempts上限は retry 対象から外れる", () => {
  const fresh = new Map([["Z", row("Z")]]);
  const plan1 = buildPlan({
    existingTables: [row("Z", { meta: { sourceUpdatedDate: "2024-01-01" } })],
    freshRows: fresh,
    manifest: { failed: [{ id: "Z", attempts: MAX_ATTEMPTS }] },
    metaScope: [2, 3],
  });
  assert.deepEqual(plan1.toFetchMeta, []);

  const plan2 = buildPlan({
    existingTables: [row("Z", { meta: { sourceUpdatedDate: "2024-01-01" } })],
    freshRows: fresh,
    manifest: { quarantined: [{ id: "Z" }], failed: [] },
    metaScope: [2, 3],
  });
  assert.deepEqual(plan2.toFetchMeta, []);
});

test("upsertTableRow: 成功時は新しい meta、未実施/失敗時は既存 meta を保持する", () => {
  const fresh = row("A", { updatedDate: "2024-06-01" });
  const existing = row("A", { updatedDate: "2024-01-01", meta: { sourceUpdatedDate: "2024-01-01" } });

  const success = upsertTableRow(existing, fresh, { ok: true, meta: { sourceUpdatedDate: "2024-06-01" } });
  assert.equal(success.meta.sourceUpdatedDate, "2024-06-01");
  assert.equal(success.removedAt, null);

  const untouched = upsertTableRow(existing, fresh, null);
  assert.equal(untouched.meta.sourceUpdatedDate, "2024-01-01");

  const noExisting = upsertTableRow(undefined, fresh, null);
  assert.equal(noExisting.meta, null);
});

test("markRemoved: 既存行に removedAt を付け、meta は消さない", () => {
  const existing = row("A", { meta: { sourceUpdatedDate: "2024-01-01" } });
  const removed = markRemoved(existing, "2024-09-01T00:00:00.000Z");
  assert.equal(removed.removedAt, "2024-09-01T00:00:00.000Z");
  assert.equal(removed.meta.sourceUpdatedDate, "2024-01-01");
});

test("recordFetchFailure: MAX_ATTEMPTS 到達で quarantined へ移す", () => {
  let manifest = {};
  for (let i = 1; i < MAX_ATTEMPTS; i++) {
    manifest = recordFetchFailure(manifest, "A", "boom", "2024-01-01");
    assert.equal(manifest.failed.find((f) => f.id === "A").attempts, i);
    assert.deepEqual(manifest.quarantined ?? [], []);
  }
  manifest = recordFetchFailure(manifest, "A", "boom", "2024-01-01");
  assert.equal(manifest.failed.find((f) => f.id === "A"), undefined);
  assert.equal(manifest.quarantined.find((q) => q.id === "A").attempts, MAX_ATTEMPTS);
});

test("recordFetchSuccess: failed から該当 id を除去する", () => {
  const manifest = { failed: [{ id: "A", attempts: 2 }, { id: "B", attempts: 1 }] };
  const updated = recordFetchSuccess(manifest, "A");
  assert.deepEqual(updated.failed.map((f) => f.id), ["B"]);
});

test("computeSurveysSummary: statCode 単位に集計し removedAt は除外する", () => {
  const tables = [
    row("A", { collectArea: "2", meta: { sourceUpdatedDate: "x" } }),
    row("B", { collectArea: "3" }),
    row("C", { collectArea: "2", removedAt: "2024-09-01" }),
  ];
  const summary = computeSurveysSummary(tables);
  assert.equal(summary.length, 1);
  assert.equal(summary[0].statCode, "00200502");
  assert.deepEqual(summary[0].tablesByCollectArea, { "2": 1, "3": 1 });
  assert.equal(summary[0].metaFetched, 1);
});

// --- pulled.mjs: pull 済み索引の読み取り ---


function makePullDir() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "estat-catalog-pull-"));
  fs.mkdirSync(path.join(dir, "index/tables"), { recursive: true });
  fs.writeFileSync(path.join(dir, "manifest.json"), "{}");
  fs.writeFileSync(
    path.join(dir, "index/surveys.json"),
    JSON.stringify([{ statCode: "00200521" }, { statCode: "00450011" }, { statCode: "99999999" }]),
  );
  fs.writeFileSync(
    path.join(dir, "index/tables/00200521.json"),
    JSON.stringify([
      { statsDataId: "A1", statCode: "00200521", statName: "国勢調査", title: "市区町村 表", govOrg: "総務省", collectArea: 3 },
      { statsDataId: "A2", statCode: "00200521", statName: "国勢調査", title: "都道府県 表", govOrg: "総務省", collectArea: 2 },
      { statsDataId: "A3", statCode: "00200521", statName: "国勢調査", title: "消えた表", govOrg: "総務省", collectArea: 3, removedAt: "2026-09-01T00:00:00Z" },
    ]),
  );
  fs.writeFileSync(
    path.join(dir, "index/tables/00450011.json"),
    JSON.stringify([{ statsDataId: "B1", statCode: "00450011", statName: "人口動態", title: "市区町村", govOrg: null, collectArea: "3" }]),
  );
  return dir;
}

test("loadPulled は surveys の statCode 順に tables を連結し、索引が無い statCode は読み飛ばす", () => {
  const dir = makePullDir();
  const { surveys, tables } = loadPulled(dir);
  assert.equal(surveys.length, 3);
  assert.deepEqual(tables.map((t) => t.statsDataId), ["A1", "A2", "A3", "B1"]);
});

test("loadPulled は manifest が無ければ pull を促して throw する", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "estat-catalog-empty-"));
  assert.throws(() => loadPulled(dir), /catalog\.mjs pull/);
});

// ---- 地域軸の判定 (ESTAT-REGION-META-01) ----
// fixture は軸の定義だけを模した合成データ。科学技術研究調査 0004065579/0004065580・経済構造実態調査
// 0004069480/0004069458・住民基本台帳人口移動 0004044331 の実メタは公開カタログ (2026-12-03 版) に無く、
// 実物の写しではない。構造 (調査票の軸の並び) は data/reviews/analyses/2026-12-18-regional-coverage.md に従う。
const timeAxis = classObj("time", "時間軸", [{ "@code": "2023000000", "@name": "2023年" }]);

function summarize(...axes) {
  return summarizeMeta(metaResponse({ classObjs: [...axes, timeAxis] }));
}

test("地域判定: 通常の県表は従来どおり確認済みで、理由が残る", () => {
  const summary = summarize(
    classObj("area", "地域", [NATIONAL_ROW, ...prefClassItems]),
  );
  assert.equal(summary.has47Pref, true);
  assert.equal(summary.hasRegionCandidate, true);
  assert.equal(summary.regionStatus, "confirmed");
  assert.deepEqual(summary.regionReasons, ["area:confirmed:code-name-pairs"]);
  assert.equal(summary.regionAxes[0].pairMatch, 47);
  assert.equal(summary.regionAxes[0].hasNational, true);
});

test("地域判定: 産業分類のコードが県コードと一致しても県軸にしない (科学技術研究調査 0004065579 型の偽陽性)", () => {
  // 01000 は「全産業」。コードだけが 47 個一致し、名称は産業名・軸名も地域ではない
  const industry = PREFECTURES.map((p, i) => ({ "@code": p.prefCode, "@name": i === 0 ? "全産業" : `産業分類${i}` }));
  const summary = summarize(
    classObj("area", "地域", [NATIONAL_ROW]),
    classObj("cat03", "産業分類", industry),
  );
  assert.equal(summary.has47Pref, false);
  assert.equal(summary.hasRegionCandidate, false);
  assert.equal(summary.regionStatus, "none");
  assert.ok(summary.regionReasons.includes("cat03:rejected:code-collision-non-region-axis"));
  assert.notEqual(summary.prefDim, "cat03");
  assert.equal(summary.areaKind, "national");
});

test("地域判定: 軸名が地域でもコードと県名の組が合わなければ候補に留める", () => {
  const shifted = PREFECTURES.map((p, i) => ({ "@code": p.prefCode, "@name": PREFECTURES[(i + 1) % 47].prefName }));
  const summary = summarize(classObj("area", "地域", shifted));
  assert.equal(summary.has47Pref, false);
  assert.equal(summary.hasRegionCandidate, true);
  assert.equal(summary.regionStatus, "candidate");
  assert.ok(summary.regionReasons.includes("area:candidate:name-mismatch"));
  assert.equal(summary.areaKind, "prefecture-candidate");
  assert.equal(summary.prefDim, "area");
});

test("地域判定: 県コードの重複がある軸は確認済みにしない", () => {
  const dup = [...prefClassItems, { "@code": "13000", "@name": "東京都" }];
  const summary = summarize(classObj("area", "地域", dup));
  assert.equal(summary.has47Pref, false);
  assert.equal(summary.regionStatus, "candidate");
  assert.ok(summary.regionReasons.includes("area:candidate:duplicate-codes"));
});

test("地域判定: 地域軸が 2 つ (移動前・移動後, 住民基本台帳人口移動 0004044331 型) は確認済みにせず両方を残す", () => {
  const summary = summarize(
    classObj("cat01", "移動前の住所地", prefClassItems),
    classObj("area", "移動後の住所地", prefClassItems),
  );
  assert.equal(summary.has47Pref, false);
  assert.equal(summary.hasRegionCandidate, true);
  assert.equal(summary.regionStatus, "candidate");
  assert.ok(summary.regionReasons.includes("candidate:multiple-region-axes"));
  assert.deepEqual(summary.regionAxes.map((a) => [a.id, a.status]), [["cat01", "confirmed"], ["area", "confirmed"]]);
});

test("地域判定: 県が分類名・コードの一部に入る複合軸 (経済構造実態調査 0004069480 型) は一致 0 でも候補に残す", () => {
  const composite = PREFECTURES.map((p, i) => ({ "@code": `E${i}_${p.prefCode}`, "@name": `${p.prefName}　製造業` }));
  const summary = summarize(classObj("cat02", "地域・産業", composite));
  assert.equal(summary.regionAxes[0].codeMatch, 0);
  assert.equal(summary.has47Pref, false);
  assert.equal(summary.hasRegionCandidate, true);
  assert.equal(summary.regionStatus, "candidate");
  assert.ok(summary.regionReasons.includes("cat02:candidate:composite-axis-suspect"));
});

test("地域判定: 県軸でない表 (全国のみ・市区町村) は none で、理由を空にしない", () => {
  const national = summarize(classObj("area", "地域", [NATIONAL_ROW]));
  assert.equal(national.regionStatus, "none");
  assert.deepEqual(national.regionReasons, ["none:no-region-axis"]);
  assert.equal(national.hasRegionCandidate, false);
});

test("地域判定: 欠測県が数県ある県軸 (44 県) は従来どおり確認済み、9 県以下の部分表は候補にもしない", () => {
  const some = summarize(classObj("area", "地域", prefClassItems.slice(0, 44)));
  assert.equal(some.has47Pref, true);
  const few = summarize(classObj("area", "地域", prefClassItems.slice(0, 5)));
  assert.equal(few.has47Pref, false);
  assert.equal(few.hasRegionCandidate, false);
  const part = summarize(classObj("area", "地域", prefClassItems.slice(0, 20)));
  assert.equal(part.has47Pref, false);
  assert.equal(part.regionStatus, "candidate");
  assert.ok(part.regionReasons.includes("area:candidate:partial-prefectures"));
});

test("buildPlan: 判定規則の変更前に保存した meta は、表が更新されていなくても取り直す (新規・更新の後ろ、47 県と数えていた表が先)", () => {
  const row = (id, extra = {}) => ({ statsDataId: id, statCode: "S", updatedDate: "2026-01-01", collectArea: 2, collectAreas: [2], ...extra });
  const meta = (extra) => ({ sourceUpdatedDate: "2026-01-01", ...extra });
  const existing = [
    { ...row("OLD-NATIONAL"), meta: meta({ has47Pref: false, areaKind: "national" }) },
    { ...row("OLD-UNKNOWN"), meta: meta({ has47Pref: false, areaKind: "unknown" }) },
    { ...row("OLD-PREF"), meta: meta({ has47Pref: true, areaKind: "prefecture" }) },
    { ...row("JUDGED"), meta: meta({ has47Pref: true, areaKind: "prefecture", regionStatus: "confirmed" }) },
    { ...row("OUT-OF-SCOPE", { collectArea: 1, collectAreas: [1] }), meta: meta({ has47Pref: true, areaKind: "prefecture" }) },
    { ...row("QUARANTINED"), meta: meta({ has47Pref: true, areaKind: "prefecture" }) },
    { ...row("UPDATED"), meta: meta({ has47Pref: true, areaKind: "prefecture", sourceUpdatedDate: "2025-01-01" }) },
  ];
  const fresh = new Map([...existing.map((t) => [t.statsDataId, row(t.statsDataId, { collectArea: t.collectArea, collectAreas: t.collectAreas })]), ["NEW", row("NEW")]]);
  const plan = buildPlan({ existingTables: existing, freshRows: fresh, manifest: { quarantined: [{ id: "QUARANTINED" }] }, metaScope: [2, 3] });
  assert.deepEqual(plan.rejudgeRows.map((r) => r.statsDataId), ["OLD-PREF", "OLD-UNKNOWN", "OLD-NATIONAL"]);
  assert.deepEqual(plan.toFetchMeta.map((r) => r.statsDataId), ["NEW", "UPDATED", "OLD-PREF", "OLD-UNKNOWN", "OLD-NATIONAL"]);
  const capped = buildPlan({ existingTables: existing, freshRows: fresh, manifest: {}, metaScope: [2, 3], maxMeta: 3 });
  assert.deepEqual(capped.toFetchMeta.map((r) => r.statsDataId), ["NEW", "UPDATED", "OLD-PREF"]);
});
