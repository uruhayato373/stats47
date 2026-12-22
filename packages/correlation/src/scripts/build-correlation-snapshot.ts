#!/usr/bin/env tsx
/**
 * Correlation snapshot producer (完全DBレス: Derived = エフェメラル計算 → R2)。
 * 正典: .claude/rules/data-storage.md
 *
 * Phase 7 (commit 70758ac0) で D1 correlations テーブルと共に消えた
 * `run-batch-correlation.ts` + `correlation-snapshot.ts` + `per-key-snapshot.ts` の
 * 後継。永続 D1 を一切持たず、以下のフローで R2 snapshot を再生成する:
 *
 *   入力 : R2 `app/stats/<metric>/values.json` (公開 URL read) + git TS (data-configs)
 *   集計 : メモリ上の計算だけ (2026-11-26 に使い捨ての :memory: SQLite をやめた)
 *   出力 : R2 `app/correlation/top-pairs.json` / `stats.json` / `by-ranking-key-v2/<key>.json`
 *
 * 計算量: ~2,000 active 指標² ≈ 2M ペア。全ペアでscatter object/配列を作ると
 * allocationとGCでheapを圧迫するため、年ごとの県別配列からPearson集計値だけを直接計算し、JS側で
 *   - per-key 正負各10件 (人口補正後の順位相関の絶対値降順。populationAdjustedRankR)
 *   - global top-200 候補 (effectiveR 降順)
 *   - 走行中の total / strong(|r|>=0.7) カウント
 * だけを保持する。scatterは候補集合が確定してから、配信する分だけ作る。
 *
 * 生成先は R2 staging。remote への反映は既存 publisher が行う。
 *
 * Usage (CI / sync-snapshots):
 *   R2_PUBLIC_FETCH_URL=https://storage.stats47.jp NODE_OPTIONS='--conditions react-server' \
 *     npx tsx -r ./packages/ranking/src/scripts/setup-cli.js \
 *       packages/correlation/src/scripts/build-correlation-snapshot.ts
 *   ... --dry-run            # R2 / .local/r2 に書かず件数のみ
 *   ... --limit-metrics 200  # 先頭 N 指標のみ (デバッグ用)
 *   ... --skip-if-unchanged  # 入力 fingerprint が R2 の stats.json と同じなら何も書かない
 */
import 'server-only';

import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

import {
  listAllMetrics,
  getMetricConfig,
  yearInSpec,
} from '@stats47/data-configs';
import type { MetricConfig } from '@stats47/data-configs';
import { METRICS_REGISTRY } from '@stats47/data-configs/registry';
import { THEME_CATALOGS } from '@stats47/data-configs/theme-catalog';
import {
  assertR2WriteAllowed,
  fetchFromR2AsJson,
  writeR2Staging,
} from '@stats47/r2-storage/server';
import { readStatsValues } from '@stats47/stats-r2/readers';
import { isCapitalCityValueMetric, resolveMetricPrimaryProvenance } from '@stats47/data-configs/provenance';
import { CORRELATION_SELECTION_POLICY, compareCorrelation, correlationDirection, correlationIdentity, isCrossGrainExcludedFor, isCrossGrainPair, isNearDuplicatePair, selectCorrelationGroups, type CorrelationGroups } from '../selection-policy';

import {
  isExcludedCorrelationKey,
  isExcludedCorrelationPair,
} from '../trivial-pairs';
import { calculatePartialR, type ScatterDataPoint } from '../utils/calculate-pearson';
import {
  AREA_CODES,
  buildYearSeries,
  latestCommonYear,
  pairedPearsonR,
  ranksOf,
  type YearSeries,
} from '../utils/year-slices';
import {
  CORRELATION_STATS_KEY,
  CORRELATION_TOP_PAIRS_KEY,
  CORRELATION_TOP_PAIRS_SNAPSHOT_LIMIT,
  correlationByKeyPath,
  correlationByThemePath,
  type CorrelatedItem,
  type CorrelationByKeySnapshot,
  type CorrelationByThemeSnapshot,
  type CorrelationStatsSnapshot,
  type CorrelationTopPairsSnapshot,
  type ThemeCorrelatedMetric,
  type TopCorrelation,
  parseCorrelationByKeySnapshot,
} from '../types/snapshot';

// ─── 旧 run-batch-correlation.ts の定数 (git show 70758ac0^ で確認) ───────────

/** 散布図の最小データ点数。これ未満のペアは採用しない。 */
const MIN_DATA_POINTS = CORRELATION_SELECTION_POLICY.minimumPairedAreas;


/** R2 values.json の並列 fetch 上限 (API rate / メモリ保護)。 */
const FETCH_CONCURRENCY = 16;

/** 偏相関の制御変数 (key → 出力カラム)。旧 CONTROL_VARIABLES と同一。 */
const CONTROL_VARIABLES = [
  { key: 'total-population', column: 'partialRPopulation' },
  {
    key: 'total-area-excluding-northern-territories-and-takeshima',
    column: 'partialRArea',
  },
  { key: 'ratio-65-plus', column: 'partialRAging' },
  { key: 'population-density-per-km2-total-area', column: 'partialRDensity' },
] as const;

/**
 * 補数関係グループ。同グループ内ペアは合計が一定値 (100% 等) で相関が自明 → 除外。
 * 旧 run-batch-correlation.ts (29-139 行) の COMPLEMENTARY_GROUPS を移植。
 */
const COMPLEMENTARY_GROUPS: string[][] = [
  [
    'employed-people-ratio-primary',
    'employed-people-ratio-secondary',
    'employed-people-ratio-tertiary',
    'secondary-employed-people-ratio-tertiary',
  ],
  [
    'secondary-industry-establishment-ratio',
    'tertiary-industry-establishment-ratio',
    'secondary-industry-establishment-ratio-census',
    'tertiary-industry-establishment-ratio-census',
  ],
  [
    'owner-occupied-housing-ratio',
    'rented-housing-ratio',
    'private-rented-housing-ratio',
  ],
  ['detached-house-ratio', 'apartment-ratio', 'row-house-ratio'],
  [
    'in-prefecture-employed-people-ratio',
    'outflow-population-ratio',
    'inflow-population-ratio',
  ],
  [
    'personnel-expenditure-ratio-pref-finance',
    'assistance-expenditure-ratio-pref-finance',
    'investment-expenditure-ratio-pref-finance',
    'ordinary-construction-expenditure-ratio-pref-finance',
  ],
  [
    'establishment-ratio-1-4-employees-private',
    'establishment-ratio-5-9-employees-private',
    'establishment-ratio-10-29-employees-private',
    'establishment-ratio-300plus-employees-private',
  ],
  [
    'young-population-ratio',
    'production-age-population-ratio',
    'ratio-65-plus',
  ],
  [
    'employee-ratio-1-4-employee-establishments-private',
    'employee-ratio-5-9-employee-establishments-private',
    'employee-ratio-10-29-employee-establishments-private',
    'employee-ratio-100-299-employee-establishments-private',
    'employee-ratio-300plus-employee-establishments-private',
  ],
  [
    'national-university-student-ratio',
    'public-university-student-ratio',
    'private-university-student-ratio',
  ],
  [
    'final-education-elementary-junior-high-ratio',
    'final-education-highschool-old-junior-high-ratio',
    'final-education-junior-college-technical-college-ratio',
    'final-education-university-graduate-school-ratio',
  ],
  [
    'total-assessed-land-area-ratio',
    'total-assessed-land-area-ratio-residential',
    'total-assessed-land-area-ratio-paddy',
    'total-assessed-land-area-ratio-field',
  ],
  [
    'welfare-expenditure-ratio-pref-finance',
    'education-expenditure-ratio-pref-finance',
    'public-works-expenditure-ratio-pref-finance',
    'police-expenditure-ratio-pref-finance',
    'sanitation-expenditure-ratio-pref-finance',
    'agriculture-forestry-fisheries-expenditure-ratio-pref-finance',
    'commerce-industry-expenditure-ratio-pref-finance',
    'labor-expenditure-ratio-pref-finance',
    'disaster-recovery-expenditure-ratio-pref-finance',
  ],
  [
    'food-expenditure-ratio-multi-person-households',
    'housing-expenditure-ratio-multi-person-households',
    'utilities-expenditure-ratio-multi-person-households',
    'furniture-household-goods-expenditure-ratio-multi-person-households',
    'clothing-footwear-expenditure-ratio-multi-person-households',
    'healthcare-expenditure-ratio-multi-person-households',
    'transport-communication-expenditure-ratio-multi-person-households',
    'education-expenditure-ratio-multi-person-households',
    'culture-recreation-expenditure-ratio-multi-person-households',
    'other-consumption-expenditure-ratio-multi-person-households',
  ],
];

/** 補数関係グループの高速ルックアップ: rankingKey → グループID */
const complementaryGroupMap = new Map<string, number>();
COMPLEMENTARY_GROUPS.forEach((group, idx) => {
  for (const key of group) complementaryGroupMap.set(key, idx);
});

// ─── 軽量メタ (title / subtitle / unit) ──────────────────────────────────────

interface MetricDisplayMeta {
  title: string | null;
  subtitle: string | null;
  unit: string;
}

interface RankingItemsAllSnapshot {
  generatedAt: string;
  count: number;
  items: Array<{
    rankingKey: string;
    title?: string;
    subtitle?: string | null;
    unit?: string;
  }>;
}

/**
 * 表示に使う題名・補足・単位を R2 `app/ranking-items/all.json` から取得し、無い場合は MetricConfig へフォールバック。
 */
async function loadDisplayMeta(): Promise<Map<string, MetricDisplayMeta>> {
  const map = new Map<string, MetricDisplayMeta>();
  const snapshot = await fetchFromR2AsJson<RankingItemsAllSnapshot>(
    'app/ranking-items/all.json'
  );
  if (snapshot?.items) {
    for (const it of snapshot.items) {
      map.set(it.rankingKey, {
        title: it.title ?? null,
        subtitle: it.subtitle ?? null,
        unit: it.unit ?? '',
      });
    }
  }
  return map;
}

function displayMetaFor(
  key: string,
  metaMap: Map<string, MetricDisplayMeta>
): MetricDisplayMeta {
  const fromSnapshot = metaMap.get(key);
  if (fromSnapshot) return fromSnapshot;
  const config = getMetricConfig(key);
  return {
    title: config?.title ?? null,
    subtitle: config?.subtitle ?? null,
    unit: config?.unit ?? '',
  };
}

// ─── 観測値ロード ─────────────────────────────────────────────────────────────

interface LoadedMetric extends YearSeries {
  key: string;
  /** 値のある県が MIN_DATA_POINTS 以上の年のうち最新 (years[0]) */
  latestYear: string;
}

/** 観測値の行が持つ県名 (散布図の表示用)。地域コードごとに最初に見た名前。 */
const AREA_NAMES = new Map<string, string>();

/**
 * 1 指標の prefecture 値を全年ぶん R2 から読む。value=null は除外。
 * 年は「観測値にある年のうち config.years の範囲内」で、値のある県が MIN_DATA_POINTS 未満の年は持たない
 * (年が 1 つも残らなければ null = 相関対象外)。ペアは両方に値のある最新の共通年で組むので全年が要る。
 *
 * config.years から直接年を取らない。years:"all" の指標は年が決まらず、years.to がデータより先の指標は
 * 存在しない年を探して 0 件になる (2026-09-23 実測: 前者 49 件・後者 41 件が相関なし/古い相関のまま)。
 */
async function loadMetric(config: MetricConfig): Promise<LoadedMetric | null> {
  const payload = await readStatsValues(config.key, 'prefecture');
  if (!payload || payload.rows.length === 0) return null;
  for (const r of payload.rows) if (!AREA_NAMES.has(r.areaCode)) AREA_NAMES.set(r.areaCode, r.areaName);
  const series = buildYearSeries(
    payload.rows,
    (yearCode) => yearInSpec(yearCode, config.years),
    MIN_DATA_POINTS
  );
  if (series.years.length === 0) return null;
  return { key: config.key, latestYear: series.years[0], ...series };
}

/** その年に両方に値のある県の散布図 (X=x 指標)。 */
function scatterAt(x: YearSeries, y: YearSeries, year: string): ScatterDataPoint[] {
  const xs = x.slices.get(year);
  const ys = y.slices.get(year);
  if (!xs || !ys) return [];
  const points: ScatterDataPoint[] = [];
  AREA_CODES.forEach((areaCode, i) => {
    const xv = xs.values[i];
    const yv = ys.values[i];
    if (Number.isNaN(xv) || Number.isNaN(yv)) return;
    points.push({ areaCode, areaName: AREA_NAMES.get(areaCode) ?? areaCode, x: xv, y: yv });
  });
  return points;
}

/** 並列度を制限して loadMetric を流す簡易ワーカープール。 */
async function loadMetricsBounded(
  configs: MetricConfig[],
  concurrency: number
): Promise<Map<string, LoadedMetric>> {
  const out = new Map<string, LoadedMetric>();
  let cursor = 0;
  async function worker() {
    while (cursor < configs.length) {
      const idx = cursor++;
      const loaded = await loadMetric(configs[idx]);
      if (loaded) out.set(loaded.key, loaded);
    }
  }
  await Promise.all(Array.from({ length: concurrency }, () => worker()));
  return out;
}

// ─── 入力 fingerprint ─────────────────────────────────────────────────────────
//
// 観測値の書き手は data-refresh (全件・部分更新) / KSJ 取り込み / ローカル push と複数あり、
// 相関 workflow は「変わったかどうか」を知らずに毎日・更新直後に起動される。出力を決める
// 入力 (観測値・表示メタ・このパッケージのコード) を hash し、前回公開分と同じなら
// 2,000 件の by-key を書き直さない (R2 PUT と Workers Cache 全削除を避ける)。

const CORRELATION_SRC_DIR = path.resolve(import.meta.dirname ?? __dirname, '..');

/** 除外リスト・計算式・出力形を持つ src 配下の .ts (テスト除く)。変われば入力が同じでも再計算する。 */
function hashCorrelationSource(dir = CORRELATION_SRC_DIR): string {
  const hash = createHash('sha256');
  const visit = (current: string) => {
    const entries = fs
      .readdirSync(current, { withFileTypes: true })
      .sort((a, b) => a.name.localeCompare(b.name));
    for (const entry of entries) {
      if (entry.name === '__tests__') continue;
      const full = path.join(current, entry.name);
      if (entry.isDirectory()) visit(full);
      else if (entry.name.endsWith('.ts')) {
        hash.update(path.relative(dir, full)).update(fs.readFileSync(full));
      }
    }
  };
  visit(dir);
  return hash.digest('hex');
}

/**
 * 出力を決める入力の fingerprint。loaded は並列 fetch の完了順で Map に入るため key で整列し、
 * pairKeys は i<j 走査の X/Y 向きを決めるので与えられた順のまま hash する。
 * 相関は全年から共通年を選ぶので、最新年だけでなく保持している全年の値を入れる。
 */
export function computeInputFingerprint(
  loaded: Map<string, Pick<LoadedMetric, 'years' | 'slices'>>,
  pairKeys: readonly string[],
  metaMap: Map<string, MetricDisplayMeta>,
  sourceDigest: string,
  areaNames: ReadonlyMap<string, string> = AREA_NAMES
): string {
  const hash = createHash('sha256').update(sourceDigest);
  for (const key of [...loaded.keys()].sort()) {
    const metric = loaded.get(key)!;
    const years = metric.years.map((year) => [
      year,
      Array.from(metric.slices.get(year)!.values, (v) => (Number.isNaN(v) ? null : v)),
    ]);
    hash.update(JSON.stringify([key, years]));
  }
  hash.update(JSON.stringify([...areaNames.entries()].sort(([a], [b]) => a.localeCompare(b))));
  hash.update(
    JSON.stringify(pairKeys.map((key) => [key, displayMetaFor(key, metaMap)]))
  );
  return hash.digest('hex');
}

// ─── 自明ペア判定 (旧 isTrivialPair) ──────────────────────────────────────────

function isTrivialPair(
  keyA: string,
  keyB: string,
  titleA: string | null,
  titleB: string | null
): boolean {
  if (titleA !== null && titleA === titleB) return true; // 同タイトル
  const ga = complementaryGroupMap.get(keyA);
  const gb = complementaryGroupMap.get(keyB);
  if (ga !== undefined && ga === gb) return true; // 補数関係
  if (isExcludedCorrelationPair(keyA, keyB)) return true; // 明示除外
  return false;
}

// ─── 偏相関 (制御変数との r) のキャッシュ ─────────────────────────────────────

/**
 * rankingKey × 年 × cvKey → r。統制変数はペアと同じ年の値だけを使い、その年に値が無ければ null
 * (その統制変数の偏相関を出さない)。別の年の統制変数で補わない。
 */
function makeCvCorrelationGetter(
  metrics: Map<string, LoadedMetric>
): (key: string, year: string, cvKey: string) => number | null {
  const cache = new Map<string, number | null>();
  return (key: string, year: string, cvKey: string): number | null => {
    const cacheKey = `${key}\0${year}\0${cvKey}`;
    const cached = cache.get(cacheKey);
    if (cached !== undefined) return cached;

    const slice = metrics.get(key)?.slices.get(year);
    const cvSlice = metrics.get(cvKey)?.slices.get(year);
    if (!slice || !cvSlice) {
      cache.set(cacheKey, null);
      return null;
    }
    const matched = pairedPearsonR(slice.values, cvSlice.values);
    const r = matched.count < MIN_DATA_POINTS ? null : matched.r;
    cache.set(cacheKey, r);
    return r;
  };
}

// ─── 候補ペア (bounded) ───────────────────────────────────────────────────────

interface CandidateScore {
  keyX: string;
  keyY: string;
  /** 両方に値のある最新の共通年。相関・偏相関・散布図はすべてこの年の値 */
  year: string;
  pearsonR: number;
  partialRPopulation: number | null;
  partialRArea: number | null;
  partialRAging: number | null;
  partialRDensity: number | null;
  /** effectiveR = sign(pearsonR) × min(|partial*| or |pearsonR|) — 旧 exporter SQL 準拠 */
  effectiveAbsR: number;
  /**
   * 人口規模の影響を除いた順位相関。x・y・総人口を県ごとの順位にしてから人口を制御した偏相関
   * (偏相関を出せないときは補正前の順位相関)。per-key の選定・並び順・画面表示とテーマの関連指標に使う。
   * Pearson は北海道・東京のような 1 県の極端な値で r≈1 になり、人口補正でも消えない
   * (2026-09-23 実測: 乳用牛飼養頭数 → 敷物消費支出額 r=0.97 / 順位相関 -0.08)。
   */
  populationAdjustedRankR: number;
}

/** 旧 list-top-correlations.ts の effectiveAbsR を JS で先計算 (候補絞り込み用)。 */
function effectiveAbsROf(p: {
  pearsonR: number;
  partialRPopulation: number | null;
  partialRArea: number | null;
  partialRAging: number | null;
  partialRDensity: number | null;
}): number {
  const absR = Math.abs(p.pearsonR);
  return Math.min(
    p.partialRPopulation === null ? absR : Math.abs(p.partialRPopulation),
    p.partialRArea === null ? absR : Math.abs(p.partialRArea),
    p.partialRAging === null ? absR : Math.abs(p.partialRAging),
    p.partialRDensity === null ? absR : Math.abs(p.partialRDensity)
  );
}


/**
 * 候補段階から正負別に台帳の件数を保持し、片方の相関だけで枠が埋まるのを防ぐ。
 * 2026-09-23 まで ABS(pearsonR) 順で、件数系指標の top-20 が「人口の多い県ほど両方大きい」
 * だけの r≈0.99 のペアで埋まっていた (例: 救急搬送人員 → K6 推計人数 r=0.99, 人口補正後 0.42)。
 */
export class TopByPopulationAdjusted {
  private groups: CorrelationGroups<CandidateScore> = { positive: [], negative: [] };
  /** titleOf を渡すと、同じ題名の相手は強い 1 件だけを残す (方針の dedupeByTitle。上限で切る前に重複を落とし、枠を減らさない) */
  constructor(private readonly rankingKey: string, private readonly titleOf: (key: string) => string | null = () => null) {}
  private counterpart(p: CandidateScore) {
    const rankingKey = p.keyX === this.rankingKey ? p.keyY : p.keyX;
    return { rankingKey, populationAdjustedR: p.populationAdjustedRankR, title: this.titleOf(rankingKey) };
  }
  add(p: CandidateScore) {
    const direction = correlationDirection(p.populationAdjustedRankR);
    if (!direction) return;
    const sorted = [...this.groups[direction], p].sort((a, b) => compareCorrelation(this.counterpart(a), this.counterpart(b)));
    const seen = new Set<string>();
    const items = sorted.filter((candidate) => {
      const identity = correlationIdentity(this.counterpart(candidate));
      if (seen.has(identity)) return false;
      seen.add(identity);
      return true;
    });
    const limit = CORRELATION_SELECTION_POLICY.groups[direction].limit;
    this.groups[direction] = items.slice(0, limit);
  }
  values(): CandidateScore[] {
    return [...this.groups.positive, ...this.groups.negative];
  }
}

// ─── テーマ単位の関連指標 ──────────────────────────────────────────────────────

/**
 * テーマページ「このテーマと関連の深い指標」の件数と、出す相関の下限 (人口補正後の順位相関の絶対値)。
 * 0.5 未満は中程度未満の相関で、「関連が深い」と案内できない。
 */
const THEME_LINK_LIMIT = 8;
const THEME_LINK_MIN_ABS_R = 0.5;
const THEME_LINK_SAME_DATA_ABS_R = 0.99;

/** ThemeCatalog のテーマ → 指標 (テーマページの「全指標」と同じ catalog.metrics)。 */
export function listThemeMembers(): Array<[string, string[]]> {
  return Object.entries(THEME_CATALOGS)
    .map(([themeKey, catalog]): [string, string[]] => [
      themeKey,
      [...new Set(catalog.metrics.map((metric) => metric.rankingKey))].sort(),
    ])
    .sort(([a], [b]) => a.localeCompare(b));
}

/**
 * テーマ外の指標を、テーマ内のいずれかの指標との人口補正後の順位相関 (絶対値) が最大のものから並べる。
 * 候補は各テーマ内指標の per-key top-N (ランキングページの「相関が高い指標」と同じ母集団)。
 */
export function buildThemeLinks(
  members: readonly string[],
  perKeyTop: ReadonlyMap<string, TopByPopulationAdjusted>,
  metaMap: Map<string, MetricDisplayMeta>
): ThemeCorrelatedMetric[] {
  const memberSet = new Set(members);
  const best = new Map<string, { r: number; via: string }>();
  for (const member of members) {
    for (const cand of perKeyTop.get(member)?.values() ?? []) {
      const other = cand.keyX === member ? cand.keyY : cand.keyX;
      if (memberSet.has(other)) continue;
      const r = cand.populationAdjustedRankR;
      if (Math.abs(r) < THEME_LINK_MIN_ABS_R) continue;
      // top-pairs と同じく |pearsonR| ≥ 0.99 は同じデータの別名とみなして出さない。
      // 貯蓄と負債のテーマで「負債現在高」と「金融負債残高」(+1.00) が関連指標に並んでいた (2026-11-02)
      if (Math.abs(cand.pearsonR) >= THEME_LINK_SAME_DATA_ABS_R) continue;
      const prev = best.get(other);
      if (
        !prev ||
        Math.abs(r) > Math.abs(prev.r) ||
        (Math.abs(r) === Math.abs(prev.r) && member < prev.via)
      ) {
        best.set(other, { r, via: member });
      }
    }
  }
  return [...best.entries()]
    .sort(([ka, a], [kb, b]) => Math.abs(b.r) - Math.abs(a.r) || ka.localeCompare(kb))
    .slice(0, THEME_LINK_LIMIT)
    .flatMap(([rankingKey, { r, via }]) => {
      const title = displayMetaFor(rankingKey, metaMap).title;
      const viaTitle = displayMetaFor(via, metaMap).title;
      return title && viaTitle
        ? [{ rankingKey, title, populationAdjustedR: r, via: { rankingKey: via, title: viaTitle } }]
        : [];
    });
}

/** global top-N (effectiveAbsR 降順) を保持。candidates 絞り込みにのみ使う。 */
class GlobalTopByEffective {
  private items: CandidateScore[] = [];
  constructor(private readonly limit: number) {}
  add(p: CandidateScore) {
    // 旧 SQL は ABS(pearson_r) < 0.99 を top-pairs で除くため、ここでも候補から外す。
    if (Math.abs(p.pearsonR) >= 0.99) return;
    if (isExcludedCorrelationPair(p.keyX, p.keyY)) return;
    this.items.push(p);
    if (this.items.length > this.limit * 4) {
      this.items.sort((a, b) => b.effectiveAbsR - a.effectiveAbsR);
      this.items.length = this.limit;
    }
  }
  values(): CandidateScore[] {
    this.items.sort((a, b) => b.effectiveAbsR - a.effectiveAbsR);
    return this.items.slice(0, this.limit);
  }
}

// ─── 候補から配信の形を作る ────────────────────────────────────────────────────
//
// 2026-11-26 まで、候補を旧 D1 の表と同じ形の :memory: SQLite に入れ、SQL で引いていた (D1 時代の SQL を
// そのまま再現するため)。候補は指標あたり正負各 10 件 + 全体の上位だけなので、Map と並べ替えで足りる。
// 置き換えの前後で、全 2,548 指標の出力のハッシュが一致することを確かめている。

/** 候補の組を、含まれる指標から引けるようにする。単位違いを外す側のページには引かせない */
function indexCandidatesByKey(candidates: Iterable<CandidateScore>, capitalCityValueKeys: ReadonlySet<string>): Map<string, CandidateScore[]> {
  const index = new Map<string, CandidateScore[]>();
  for (const candidate of candidates) {
    for (const [key, partner] of [[candidate.keyX, candidate.keyY], [candidate.keyY, candidate.keyX]]) {
      if (isCrossGrainExcludedFor(capitalCityValueKeys.has(key), capitalCityValueKeys.has(partner))) continue;
      const rows = index.get(key);
      if (rows) rows.push(candidate);
      else index.set(key, [candidate]);
    }
  }
  return index;
}

/** 全体の上位の組 (SNS の相関カルーセルが読む)。実効の相関 (偏相関 4 種と r の絶対値の最小) の強い順 */
function selectTopPairs(
  candidates: Iterable<CandidateScore>,
  metaMap: Map<string, MetricDisplayMeta>,
  limit: number
): TopCorrelation[] {
  return [...candidates]
    .filter((c) => Math.abs(c.pearsonR) < 0.99)
    .sort((a, b) => b.effectiveAbsR - a.effectiveAbsR)
    .slice(0, limit * 10)
    .filter(
      (c) =>
        !isExcludedCorrelationKey(c.keyX) &&
        !isExcludedCorrelationKey(c.keyY) &&
        !isExcludedCorrelationPair(c.keyX, c.keyY)
    )
    .slice(0, limit)
    .map((c) => ({
      rankingKeyX: c.keyX,
      rankingKeyY: c.keyY,
      year: c.year,
      titleX: displayMetaFor(c.keyX, metaMap).title,
      titleY: displayMetaFor(c.keyY, metaMap).title,
      pearsonR: c.pearsonR,
      effectiveR: (c.pearsonR >= 0 ? 1 : -1) * c.effectiveAbsR,
      partialRPopulation: c.partialRPopulation,
      partialRArea: c.partialRArea,
      partialRAging: c.partialRAging,
      partialRDensity: c.partialRDensity,
    }));
}

/**
 * 対象の指標を含む候補を、共通の選定規則で正負別に絞る。散布図は X が対象の指標になる向きで作る。
 */
function selectByKey(
  candidatesByKey: ReadonlyMap<string, CandidateScore[]>,
  rankingKey: string,
  loaded: ReadonlyMap<string, LoadedMetric>,
  metaMap: Map<string, MetricDisplayMeta>
): CorrelationGroups<CorrelatedItem> {
  const self = loaded.get(rankingKey);
  const results: CorrelatedItem[] = [];
  for (const candidate of candidatesByKey.get(rankingKey) ?? []) {
    const counterpartKey = candidate.keyX === rankingKey ? candidate.keyY : candidate.keyX;
    const counterpart = loaded.get(counterpartKey);
    if (!self || !counterpart) {
      throw new Error(`correlation candidate の観測値がありません: ${candidate.keyX}/${candidate.keyY}`);
    }
    const meta = displayMetaFor(counterpartKey, metaMap);
    if (meta.title === null) continue;
    results.push({
      rankingKey: counterpartKey,
      title: meta.title,
      subtitle: meta.subtitle,
      unit: meta.unit,
      year: candidate.year,
      pearsonR: candidate.pearsonR,
      populationAdjustedR: candidate.populationAdjustedRankR,
      partialRPopulation: candidate.partialRPopulation,
      partialRArea: candidate.partialRArea,
      partialRAging: candidate.partialRAging,
      partialRDensity: candidate.partialRDensity,
      scatterData: scatterAt(self, counterpart, candidate.year),
    });
  }
  return selectCorrelationGroups(results);
}

// ─── main ─────────────────────────────────────────────────────────────────────

interface Args {
  dryRun: boolean;
  limitMetrics: number;
  skipIfUnchanged: boolean;
}

function parseArgs(argv: string[]): Args {
  const dryRun = argv.includes('--dry-run');
  const idx = argv.indexOf('--limit-metrics');
  const limitMetrics =
    idx >= 0 && argv[idx + 1] ? Number(argv[idx + 1]) || 0 : 0;
  const skipIfUnchanged = argv.includes('--skip-if-unchanged');
  return { dryRun, limitMetrics, skipIfUnchanged };
}

export async function buildCorrelationSnapshot(
  opts: { dryRun?: boolean; limitMetrics?: number; skipIfUnchanged?: boolean } = {}
): Promise<{
  skipped: boolean;
  inputFingerprint: string;
  topPairs: number;
  total: number;
  strong: number;
  perKeyFiles: number;
  emptyKeyFiles: number;
  themeFiles: number;
  consideredMetrics: number;
  durationMs: number;
  /** 出力の中身のハッシュ (生成時刻を除く)。変更なしで飛ばしたときは無い */
  outputDigest?: string;
}> {
  const startedAt = Date.now();
  assertR2WriteAllowed({
    op: 'correlation snapshot push',
    dryRun: opts.dryRun,
  });

  // 1. 対象 metric: isActive !== false かつ prefecture entity、かつ相関ランキング除外キーでない。
  //    最新年の有無は観測値から loadMetric が判定する (config.years では判定しない)。
  const activePrefectureKeys = listAllMetrics()
    .filter((m) => m.isActive !== false && m.entities.includes('prefecture'))
    .map((m) => m.key);
  let configs = listAllMetrics().filter((m) => {
    if (m.isActive === false) return false;
    if (!m.entities.includes('prefecture')) return false;
    if (isExcludedCorrelationKey(m.key)) return false;
    return true;
  });
  if (opts.limitMetrics && opts.limitMetrics > 0) {
    configs = configs.slice(0, opts.limitMetrics);
  }

  // 制御変数は除外キーに含まれるものもあるため、別途ロード対象に加える。
  const cvConfigs = CONTROL_VARIABLES.map((cv) =>
    getMetricConfig(cv.key)
  ).filter((c): c is MetricConfig => Boolean(c));
  const loadTargets = new Map<string, MetricConfig>();
  for (const c of configs) loadTargets.set(c.key, c);
  for (const c of cvConfigs)
    if (!loadTargets.has(c.key)) loadTargets.set(c.key, c);

  // 2. R2 から観測値ロード (並列度制限)。
  const loaded = await loadMetricsBounded(
    [...loadTargets.values()],
    FETCH_CONCURRENCY
  );
  const metaMap = await loadDisplayMeta();

  // 相関ペアを張る対象 (除外キー除く・観測値ありの) キー一覧。
  const pairKeys = configs.map((c) => c.key).filter((k) => loaded.has(k));
  console.log(
    `[correlation] 対象 metric=${configs.length} / 観測値あり=${pairKeys.length} / 制御変数=${
      cvConfigs.filter((c) => loaded.has(c.key)).length
    }/${CONTROL_VARIABLES.length}`
  );

  // テーマ構成 (ThemeCatalog) は別パッケージのコードなので、source hash とは別に fingerprint へ入れる
  const themeMembers = listThemeMembers();
  const inputFingerprint = computeInputFingerprint(
    loaded,
    pairKeys,
    metaMap,
    `${hashCorrelationSource()}:${createHash('sha256').update(JSON.stringify({ themeMembers, selectionPolicy: CORRELATION_SELECTION_POLICY })).digest('hex')}`
  );
  if (opts.skipIfUnchanged) {
    const previous = await fetchFromR2AsJson<Partial<CorrelationStatsSnapshot>>(
      CORRELATION_STATS_KEY
    );
    if (previous?.inputFingerprint === inputFingerprint) {
      console.log(
        `[correlation] 入力とコードが前回公開 (${previous.generatedAt}) と同一のため再計算しない`
      );
      return {
        skipped: true,
        inputFingerprint,
        topPairs: 0,
        total: 0,
        strong: 0,
        perKeyFiles: 0,
        emptyKeyFiles: 0,
        themeFiles: 0,
        consideredMetrics: pairKeys.length,
        durationMs: Date.now() - startedAt,
      };
    }
  }

  const getCv = makeCvCorrelationGetter(loaded);

  // 3. ペア走査 (i<j)。per-key 正負各10件 と global top-200 候補のみ JS で保持し bound。
  const perKeyTop = new Map<string, TopByPopulationAdjusted>();
  for (const k of pairKeys)
    perKeyTop.set(k, new TopByPopulationAdjusted(k, (key) => displayMetaFor(key, metaMap).title));
  const globalTop = new GlobalTopByEffective(
    CORRELATION_TOP_PAIRS_SNAPSHOT_LIMIT
  );

  let total = 0;
  let strong = 0;
  let trivialSkipped = 0;

  // 各指標と総人口の順位相関 (偏相関の分母)。指標 × 年ごとに 1 回だけ計算する。総人口もペアと同じ年の値を使う
  const population = loaded.get(CONTROL_VARIABLES[0].key);
  const rankPopulationCache = new Map<string, number | null>();
  const rankWithPopulation = (metric: LoadedMetric, year: string): number | null => {
    const cacheKey = `${metric.key}\0${year}`;
    if (!rankPopulationCache.has(cacheKey)) {
      const popSlice = population?.slices.get(year);
      const slice = metric.slices.get(year);
      if (!popSlice || !slice) {
        rankPopulationCache.set(cacheKey, null);
      } else {
        const matched = pairedPearsonR(ranksOf(slice), ranksOf(popSlice));
        rankPopulationCache.set(cacheKey, matched.count < MIN_DATA_POINTS ? null : matched.r);
      }
    }
    return rankPopulationCache.get(cacheKey)!;
  };

  // 方針の規則に使う指標の性質は、組の走査の前に 1 回だけ求める (組は数百万あるので走査の中で出典を解決しない)
  const capitalCityValueKeys = new Set(configs.filter((c) => isCapitalCityValueMetric(c, METRICS_REGISTRY)).map((c) => c.key));
  const primarySurveyIds = new Map(configs.map((c) => [c.key, new Set(resolveMetricPrimaryProvenance(c, METRICS_REGISTRY).map((survey) => survey.id))]));
  const sharesPrimarySurvey = (a: string, b: string): boolean => {
    const other = primarySurveyIds.get(b);
    return other !== undefined && [...(primarySurveyIds.get(a) ?? [])].some((id) => other.has(id));
  };
  let nearDuplicateSkipped = 0;

  for (let i = 0; i < pairKeys.length; i++) {
    const keyX = pairKeys[i];
    const mx = loaded.get(keyX)!;
    const titleX = displayMetaFor(keyX, metaMap).title;
    for (let j = i + 1; j < pairKeys.length; j++) {
      const keyY = pairKeys[j];
      const titleY = displayMetaFor(keyY, metaMap).title;
      const skipForX = isCrossGrainExcludedFor(capitalCityValueKeys.has(keyX), capitalCityValueKeys.has(keyY));
      const skipForY = isCrossGrainExcludedFor(capitalCityValueKeys.has(keyY), capitalCityValueKeys.has(keyX));
      if (
        titleX === null || titleY === null || isTrivialPair(keyX, keyY, titleX, titleY) ||
        (skipForX && skipForY)
      ) {
        trivialSkipped++;
        continue;
      }
      const my = loaded.get(keyY)!;
      // 年の違う値どうしを組まない。両方に値のある最新の共通年で計算し、共通年が無ければ出さない
      const common = latestCommonYear(mx, my, MIN_DATA_POINTS);
      if (!common) continue;
      const { year } = common;
      const r = common.matched.r;

      // 偏相関 4 種。統制変数もペアと同じ年の値だけを使う
      let prPop: number | null = null;
      let prArea: number | null = null;
      let prAging: number | null = null;
      let prDensity: number | null = null;
      for (const cv of CONTROL_VARIABLES) {
        const rXZ = getCv(keyX, year, cv.key);
        const rYZ = getCv(keyY, year, cv.key);
        if (rXZ === null || rYZ === null) continue;
        const pr = calculatePartialR(r, rXZ, rYZ);
        switch (cv.column) {
          case 'partialRPopulation':
            prPop = pr;
            break;
          case 'partialRArea':
            prArea = pr;
            break;
          case 'partialRAging':
            prAging = pr;
            break;
          case 'partialRDensity':
            prDensity = pr;
            break;
        }
      }

      total++;
      if (Math.abs(r) >= 0.7) strong++; // 旧 stats SQL: SUM(CASE WHEN ABS(pearsonR) >= 0.7 ...)

      const cand: CandidateScore = {
        keyX,
        keyY,
        year,
        pearsonR: r,
        partialRPopulation: prPop,
        partialRArea: prArea,
        partialRAging: prAging,
        partialRDensity: prDensity,
        effectiveAbsR: 0,
        populationAdjustedRankR: 0,
      };
      cand.effectiveAbsR = effectiveAbsROf(cand);
      const rankR = pairedPearsonR(ranksOf(mx.slices.get(year)!), ranksOf(my.slices.get(year)!)).r;
      const rxp = rankWithPopulation(mx, year);
      const ryp = rankWithPopulation(my, year);
      cand.populationAdjustedRankR =
        rxp === null || ryp === null ? rankR : (calculatePartialR(rankR, rxp, ryp) ?? rankR);

      if (isNearDuplicatePair(sharesPrimarySurvey(keyX, keyY), cand.populationAdjustedRankR)) {
        nearDuplicateSkipped++;
        continue;
      }

      if (!skipForX) perKeyTop.get(keyX)!.add(cand);
      if (!skipForY) perKeyTop.get(keyY)!.add(cand);
      if (!isCrossGrainPair(capitalCityValueKeys.has(keyX), capitalCityValueKeys.has(keyY))) globalTop.add(cand);
    }
  }

  console.log(
    `[correlation] ペア total=${total} strong(|r|>=0.7)=${strong} 自明・単位違い除外=${trivialSkipped} ほぼ同じデータ除外=${nearDuplicateSkipped}`
  );

  // 4. 候補集合 (per-key top union ∪ global top)。
  const candidateSet = new Map<string, CandidateScore>();
  const addCandidate = (c: CandidateScore) => {
    const k = c.keyX < c.keyY ? `${c.keyX}\0${c.keyY}` : `${c.keyY}\0${c.keyX}`;
    if (!candidateSet.has(k)) candidateSet.set(k, c);
  };
  for (const top of perKeyTop.values())
    for (const c of top.values()) addCandidate(c);
  for (const c of globalTop.values()) addCandidate(c);
  const allKeys = new Set<string>(pairKeys);
  const candidatesByKey = indexCandidatesByKey(candidateSet.values(), capitalCityValueKeys);

  // 5. 候補から top-pairs / per-key を作る。stats は走行中カウントを使う
  //    (候補集合は top-N のみで total/strong を正しく反映できないため)。
  const generatedAt = new Date().toISOString();

  const topPairsSnapshot: CorrelationTopPairsSnapshot = {
    generatedAt,
    pairs: selectTopPairs(
      [...candidateSet.values()].filter((c) => !isCrossGrainPair(capitalCityValueKeys.has(c.keyX), capitalCityValueKeys.has(c.keyY))),
      metaMap,
      CORRELATION_TOP_PAIRS_SNAPSHOT_LIMIT,
    ),
  };
  const statsSnapshot: CorrelationStatsSnapshot = {
    generatedAt,
    total,
    strong,
    inputFingerprint,
  };

  // 6. R2 書き込み (.local/r2)。
  let perKeyFiles = 0;
  let emptyKeyFiles = 0;
  let themeFiles = 0;
  if (!opts.dryRun) {
    await writeR2Staging(
      CORRELATION_TOP_PAIRS_KEY,
      JSON.stringify(topPairsSnapshot)
    );
    await writeR2Staging(CORRELATION_STATS_KEY, JSON.stringify(statsSnapshot));

  }
  // 出力の中身 (生成時刻を除く) のハッシュ。書き込まない dry-run でも出すので、生成の作り替えの前後で結果が同じかを比べられる
  const outputHash = createHash('sha256').update(JSON.stringify(topPairsSnapshot.pairs));
  // dry-run でも全指標の候補・参照・形状を検査する。
  for (const key of pairKeys) {
    const snapshot: CorrelationByKeySnapshot = {
      generatedAt,
      rankingKey: key,
      latestYear: loaded.get(key)!.latestYear,
      selectionPolicyVersion: CORRELATION_SELECTION_POLICY.version,
      groups: selectByKey(candidatesByKey, key, loaded, metaMap),
    };
    parseCorrelationByKeySnapshot(snapshot);
    for (const item of [...snapshot.groups.positive, ...snapshot.groups.negative]) {
      if (!allKeys.has(item.rankingKey)) throw new Error(`Unknown correlation metric: ${item.rankingKey}`);
    }
    outputHash.update(key).update(JSON.stringify(snapshot.groups));
    if (!opts.dryRun) await writeR2Staging(correlationByKeyPath(key), JSON.stringify(snapshot));
    perKeyFiles++;
  }
  // 計算できない有効指標 (除外キー・観測値なし・最新年が 30 県未満) にも空の by-key を書く。
  // 書かないと以前に計算した相関がランキングページに残り続ける (2026-09-23 実測 54 ページ)。
  // --limit-metrics は先頭 N 件だけの検証用なので、残り全件を空で上書きしない。
  if (!opts.dryRun && !opts.limitMetrics) {
    const computed = new Set(pairKeys);
    for (const key of activePrefectureKeys) {
      if (computed.has(key)) continue;
      const snapshot: CorrelationByKeySnapshot = { generatedAt, rankingKey: key, selectionPolicyVersion: CORRELATION_SELECTION_POLICY.version, groups: { positive: [], negative: [] } };
      await writeR2Staging(correlationByKeyPath(key), JSON.stringify(snapshot));
      emptyKeyFiles++;
    }
    // テーマ単位の関連指標。該当なしのテーマも空で書き、古い一覧を残さない
    for (const [themeKey, members] of themeMembers) {
      const snapshot: CorrelationByThemeSnapshot = {
        generatedAt,
        themeKey,
        items: buildThemeLinks(members, perKeyTop, metaMap),
      };
      await writeR2Staging(correlationByThemePath(themeKey), JSON.stringify(snapshot));
      themeFiles++;
    }
  }

  const durationMs = Date.now() - startedAt;
  return {
    skipped: false,
    inputFingerprint,
    topPairs: topPairsSnapshot.pairs.length,
    total,
    strong,
    perKeyFiles,
    emptyKeyFiles,
    themeFiles,
    consideredMetrics: pairKeys.length,
    durationMs,
    outputDigest: outputHash.digest('hex'),
  };
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  console.log(
    `correlation snapshot を生成します${args.dryRun ? ' (dry-run)' : ''}${
      args.limitMetrics ? ` (limit-metrics=${args.limitMetrics})` : ''
    }…`
  );
  const result = await buildCorrelationSnapshot(args);
  if (result.skipped) {
    console.log(
      `⏭️ correlation: 変更なし (fingerprint=${result.inputFingerprint.slice(0, 12)} metrics=${result.consideredMetrics})`
    );
    return;
  }
  console.log(
    `✅ correlation: top-pairs=${result.topPairs} total=${result.total} strong=${result.strong} ` +
      `per-key=${result.perKeyFiles} empty-key=${result.emptyKeyFiles} themes=${result.themeFiles} metrics=${result.consideredMetrics} ` +
      `fingerprint=${result.inputFingerprint.slice(0, 12)} output=${result.outputDigest?.slice(0, 16)} ${result.durationMs}ms`
  );
}

// 直接実行時のみ main を走らせる (import 時は副作用なし)。
if (process.argv[1] && process.argv[1].includes('build-correlation-snapshot')) {
  main().catch((err) => {
    console.error('Fatal:', err);
    process.exit(1);
  });
}
