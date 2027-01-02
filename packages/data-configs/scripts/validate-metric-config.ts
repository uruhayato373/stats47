import { datasetPath } from '../../../config/datasets.mjs';
import { METRIC_DEFINITIONS_DIR } from '../../../config/paths.mjs';
/**
 * validate-metric-config — metric config の構造規約を検証する lint。
 *
 * 規約の正典: `.claude/rules/metric-config-standards.md`
 *
 * フィールドの役割を分離し「同じ間違い」(注釈をタイトルに焼く / 無効カテゴリ /
 * subtitle が title の繰り返し 等) の再発を防ぐ。
 *
 * 2 段階の重大度:
 *   - error (exit 1 / CI・pre-commit をブロック):
 *       無効 category キー / title への年混入・注釈(※)混入 /
 *       subtitle が注釈(※)・title と冗長・調査方法の定型文 (subtitle-survey-method) /
 *       unit が空・"‐" / 重複 title に区別子なし /
 *       seoTitle・seoDescription の数字の直後の "‐" (seo-unit-dash)。
 *       換算単位 normalizationOptions[].unit の「‐/…」(normalization-unit-dash)。
 *       家計調査 (kakei-chousa) の指標の normalizationOptions (kakei-normalization)。
 *     ※ 旧 warn だった 5 系統 (title-year/title-note, subtitle-note/redundant, unit, dup-title) は
 *       Phase 3 のデータ是正で warn=0 を達成 (2026-06) → error に昇格済。これにより量産時の再混入を CI/pre-commit で阻止する。
 *       category は型 (CategoryKey union) でもコンパイル時にブロックされ、本 lint はその runtime backstop。
 *   - warn (exit 0 / 表示のみ): placeholder-source (isActive:false の TODO- 系 source id)。
 *
 * 使い方:
 *   npx tsx packages/data-configs/scripts/validate-metric-config.ts
 *   npx tsx packages/data-configs/scripts/validate-metric-config.ts --strict  # warn も exit 1
 */
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { COLOR_SCHEME_CATALOG, denominatorLabel, isAuthoredRatioOption, isKnownColorScheme, seriesOptionLabel } from '@stats47/types';

import { CATEGORY_KEYS } from '../src/types';
import { metricDenominatorOf, metricDenominatorSpec } from '../src/metric-denominator';
import { moneyUnitExponent } from '../src/money-unit';
import { resolveMetricProvenance } from '../src/provenance/resolve-metric-provenance';
import { METRICS_REGISTRY, getMetricConfig } from '../src/registry';
import {
  THEME_METRIC_DESCRIPTION_MISSING_BASELINE,
  collectThemeMetricContentCoverage,
  listThemeCatalogs,
  validateThemeMetricContentCoverage,
} from '../src/theme-catalog';
import { findDigitDashPlaceholders } from '../src/seo-meta-facts';
import { isSurveyMethodSubtitle } from '../src/survey-method-subtitle';
import { displayUnitKeepsDenominator } from '../src/unit/metric-display-scale';
import { conversionFactor, parseUnit, scalePrefixMultiplier } from '../src/unit/unit-semantics';

const __dirname = dirname(fileURLToPath(import.meta.url));
const METRICS_DIR = resolve(__dirname, '../../..', METRIC_DEFINITIONS_DIR);
const STRICT = process.argv.includes('--strict');

const VALID_CATEGORIES = new Set<string>(CATEGORY_KEYS);

/** データ注釈 (※系) かどうかを文面から判定する (UI の isCaveatNote と同基準)。 */

/**
 * 題・説明文に年 (「2023年」「2023年度」) か、順位の値 (「1位東京都（588施設）」「最下位島根県（37施設）」) を手で書いているか。
 * 「（14～19歳人口千人当たり）」のような分母の括弧は値ではないので数えない
 */
export function hasHandWrittenSeoFact(text: string): boolean {
  return /(19|20)\d{2}年/.test(text) || /(?:\d+位|最下位)[^（(、。]*[（(]-?[\d,.]+/.test(text);
}

function looksLikeNote(s: string): boolean {
  const t = s.trim();
  return (
    t.startsWith('※') ||
    t.startsWith('注') ||
    t.includes('調査対象外') ||
    t.includes('value=0') ||
    t.includes('対象外')
  );
}

interface Row {
  file: string;
  key: string | null;
  title: string;
  subtitle: string | null;
  unit: string | null;
  unitless: boolean;
  category: string | null;
  surveyId: string | null;
  surveyScope: string | null;
  surveyScopeReason: string | null;
  resourceId: string | null;
  statsDataId: string | null;
  isActive: boolean | null;
  colorScheme: string | null;
  valueScale: number | null;
  /** display の換算 (表示単位・係数) */
  display: { conversionFactor?: number; displayUnit?: string } | null;
  seoTitle: string | null;
  seoDescription: string | null;
  seoNote: string | null;
  /** 換算単位 (normalizationOptions[].unit) が「‐/10万人」のように「‐」で始まる件数 */
  normalizationUnitDash: number;
  /** source.kind (家計調査の判定に使う) */
  sourceKind: string;
  /** normalizationOptions の件数 */
  normalizationCount: number;
  /** 出典の調査 (家計調査の判定に使う。社会・人口統計体系経由の指標は kind が estat なので kind だけでは分からない) */
  surveyIds: string[];
  seriesEnd: { lastYear: number; reason: string; successorKey?: string } | null;
}

/**
 * surveys マスタ (カタログの surveys.master) の id 集合。
 * config.surveyId は survey 紐付けの手動オーバーライド (正典: .claude/rules/survey-linkage-standards.md)。
 * 実在しない id は配信で orphan リンクになるため error で弾く。
 * ※ ranking パッケージを import すると循環依存になるため file 読みする。
 */
function loadSurveyMasterIds(): Set<string> | null {
  try {
    const p = resolve(__dirname, '../../..', datasetPath('surveys.master'));
    const list = JSON.parse(readFileSync(p, 'utf8')) as Array<{ id: string }>;
    return new Set(list.map((s) => s.id));
  } catch {
    return null; // マスタが読めない環境では本チェックをスキップ (他の lint は継続)
  }
}

function normalizeTitle(title: string): string {
  return title
    .replace(/[（(][^）)]*[）)]/g, '')
    .replace(/\s/g, '')
    .trim();
}

function tally(list: string[]): string {
  const counts = list.reduce<Record<string, number>>((acc, m) => {
    const tag = m.match(/^\[([a-z-]+)\]/)?.[1] ?? 'other';
    acc[tag] = (acc[tag] ?? 0) + 1;
    return acc;
  }, {});
  return Object.entries(counts)
    .map(([k, v]) => `${k}=${v}`)
    .join(' ');
}

function main() {
  const files = readdirSync(METRICS_DIR).filter(
    (f) => f.endsWith('.ts') && f !== 'index.ts'
  );

  const rows: Row[] = [];
  for (const f of files) {
    const metric = getMetricConfig(f.slice(0, -3));
    if (!metric) throw new Error('Metric registry missing: ' + f);
    const source = metric.source;
    rows.push({
      file: f,
      key: metric.key,
      title: metric.title,
      subtitle: metric.subtitle ?? null,
      unit: metric.unit,
      unitless: metric.unitless === true,
      category: metric.category,
      surveyId: metric.surveyId ?? null,
      surveyScope: metric.surveyScope ?? null,
      surveyScopeReason: metric.surveyScopeReason ?? null,
      resourceId: source.kind === 'mlit' ? source.resourceId : null,
      statsDataId: source.kind === 'estat' ? source.statsDataId : null,
      isActive: metric.isActive ?? false,
      colorScheme: metric.visualization.colorScheme,
      valueScale: source.kind === 'estat' ? (source.valueScale ?? null) : null,
      display: metric.display ?? null,
      seoTitle: metric.seoTitle ?? null,
      seoDescription: metric.seoDescription ?? null,
      seoNote: metric.seoNote ?? null,
      normalizationUnitDash: (
        metric.calculation?.normalizationOptions ?? []
      ).filter((option) => isAuthoredRatioOption(option) && option.unit.startsWith('‐/')).length,
      sourceKind: source.kind,
      normalizationCount: metric.calculation?.normalizationOptions?.length ?? 0,
      surveyIds: resolveMetricProvenance(metric, METRICS_REGISTRY).map((s) => s.id),
      seriesEnd: metric.seriesEnd ?? null,
    });
  }

  const errors: string[] = [];
  const warns: string[] = [];

  validateThemeMetricContentCoverage(
    collectThemeMetricContentCoverage(listThemeCatalogs(), METRICS_REGISTRY),
    {
      maxMissingDescriptions: THEME_METRIC_DESCRIPTION_MISSING_BASELINE,
      errors,
      warns,
    }
  );

  // error: 語彙外の colorScheme
  //
  // ★描画側は未知の色を黙って既定にフォールバックする (ページを白画面にしないため)。
  //   つまり typo は**どこにも現れない**。config の時点で止めるのが唯一の防波堤。
  //   正典: packages/types/src/color-scheme.ts / .claude/rules/blog-svg-chart-standards.md §3
  for (const r of rows) {
    if (r.colorScheme && !isKnownColorScheme(r.colorScheme)) {
      errors.push(
        `[color-scheme] ${r.file}: 語彙外の colorScheme "${r.colorScheme}" ` +
          `(COLOR_SCHEME_CATALOG の ${COLOR_SCHEME_CATALOG.length} 件から選ぶ)`
      );
    }
  }

  // error: 無効 category
  for (const r of rows) {
    if (r.category && !VALID_CATEGORIES.has(r.category)) {
      errors.push(
        `[category] ${r.file}: 無効な category "${r.category}" (17 軸のいずれかにする)`
      );
    }
  }

  // error: surveyId (手動オーバーライド) が surveys マスタに実在しない
  const surveyMasterIds = loadSurveyMasterIds();
  if (surveyMasterIds) {
    for (const r of rows) {
      if (r.surveyId && !surveyMasterIds.has(r.surveyId)) {
        errors.push(
          `[survey-id] ${r.file}: surveyId "${r.surveyId}" が調査マスタ (surveys.master) に実在しない`
        );
      }
    }
  }

  // error: 統計調査 taxonomy の対象外は機械可読な scope と十分な理由を常に対で持つ。
  for (const r of rows) {
    if (r.surveyScope && r.surveyScope !== 'not-applicable') {
      errors.push(
        `[survey-scope] ${r.file}: 無効な surveyScope "${r.surveyScope}"`
      );
    }
    if (
      r.surveyScope === 'not-applicable' &&
      (r.surveyScopeReason?.trim().length ?? 0) < 10
    ) {
      errors.push(
        `[survey-scope] ${r.file}: surveyScopeReason は10文字以上で必須`
      );
    }
    if (!r.surveyScope && r.surveyScopeReason) {
      errors.push(
        `[survey-scope] ${r.file}: surveyScopeReason には surveyScope が必要`
      );
    }
  }

  // error: title への年混入 / 注釈(※)混入
  for (const r of rows) {
    if (/(19|20)\d{2}\s*年?度?/.test(r.title)) {
      errors.push(
        `[title-year] ${r.file}: title に年が混入 「${r.title}」 (年は years/latestYear へ)`
      );
    }
    if (looksLikeNote(r.title)) {
      errors.push(
        `[title-note] ${r.file}: title に注釈(※)が混入 「${r.title}」 (注釈は note へ)`
      );
    }
  }

  // error: subtitle が注釈 / title と冗長
  for (const r of rows) {
    if (!r.subtitle) continue;
    const s = r.subtitle.trim();
    if (looksLikeNote(s)) {
      errors.push(
        `[subtitle-note] ${r.file}: 注釈は subtitle でなく note へ 「${s.slice(0, 40)}」`
      );
    } else if (r.title && (s === r.title || r.title.includes(s))) {
      // 真の冗長 = subtitle が title と同一/部分集合。
      // subtitle が title を包含する (s.includes(title)) ケースは「定義の追加情報」なので
      // 冗長ではない (例: title「乳用牛飼養頭数」/ subtitle「乳用牛(めす)の飼養頭数合計」)。
      errors.push(
        `[subtitle-redundant] ${r.file}: subtitle が title と冗長 「${s.slice(0, 30)}」`
      );
    } else if (isSurveyMethodSubtitle(s, { sourceKind: r.sourceKind })) {
      // 上の包含の許容をすり抜ける形: 調査方法の書き出し + title など。家計調査の 825 件がこの形だった。
      errors.push(
        `[subtitle-survey-method] ${r.file}: subtitle が調査方法の定型文 「${s.slice(0, 30)}」 (調査方法は note へ。subtitle は区別子だけ)`
      );
    }
  }

  // error: unit 空 / プレースホルダ。単位を出さない指標は unitless: true と空文字で宣言する (片方だけは error)
  for (const r of rows) {
    if (r.unitless) {
      if (r.unit !== '') errors.push(`[unit] ${r.file}: unitless の指標は unit を空文字にする ("${r.unit}")`);
      continue;
    }
    if (
      r.unit === null ||
      r.unit.trim() === '' ||
      r.unit.trim() === '‐' ||
      r.unit.trim() === '-'
    ) {
      errors.push(`[unit] ${r.file}: unit が空/プレースホルダ ("${r.unit}")`);
    }
  }

  // error: seoTitle / seoDescription の数字の直後に「‐」(単位のプレースホルダ) が残っている
  // (「1位秋田県（417.4‐）」。2026-10-09 に 41 指標を是正。判定は seo-meta-facts.ts)
  for (const r of rows) {
    for (const [field, text] of [
      ['seoTitle', r.seoTitle],
      ['seoDescription', r.seoDescription],
    ] as const) {
      const hits = text ? findDigitDashPlaceholders(text) : [];
      if (hits.length > 0) {
        errors.push(
          `[seo-unit-dash] ${r.file}: ${field} の数字の直後に「‐」(${hits.length} 箇所)。「‐」は単位ではないので外す`
        );
      }
    }
  }

  // error: seoTitle / seoDescription に年か値を手で書いている (SEO-META-FROM-VALUES-01・2026-11-23 オーナー承認)。
  // 題と説明文は、定義に無ければ項目の組み立てが最新年の観測値から作る (buildRankingSeoText)。定義に年と値を書くと、
  // 新しい年を取り込んでも題が古い年のまま残る。定義に書けるのは、年と値を含まない言い回しの上書きだけ
  for (const r of rows) {
    for (const [field, text] of [
      ['seoTitle', r.seoTitle],
      ['seoDescription', r.seoDescription],
      ['seoNote', r.seoNote],
    ] as const) {
      if (text && hasHandWrittenSeoFact(text)) {
        errors.push(
          `[seo-hand-written-fact] ${r.file}: ${field} に年か値を手で書いている。外すと最新年の観測値から作られる (年と値を含まない言い回しだけ上書きに残せる)`
        );
      }
    }
  }

  // error: 換算単位が「‐/10万人」(元の単位が「‐」のまま)。割合・指数の指標に人口・面積あたりの換算を付けた形で、
  // 二重の正規化になる (2026-10-09 に 10 指標から normalizationOptions を外した。METRIC-NORMALIZATION-UNIT-DASH-01)
  for (const r of rows) {
    if (r.normalizationUnitDash > 0) {
      errors.push(
        `[normalization-unit-dash] ${r.file}: 換算単位が「‐/…」(${r.normalizationUnitDash} 箇所)。割合・指数の指標なら normalizationOptions を外し、実数なら元の単位を書く`
      );
    }
  }

  // error: 家計調査の指標に人口・面積あたりの換算を付けない。値は県庁所在市の 1 世帯あたりの支出額・購入数量で、
  // 県の人口や面積で割ると意味をなさない (2026-11-02 に 697 指標から外した。CONTENT-KAKEI-EXPANSION-01)
  for (const r of rows) {
    // 社会・人口統計体系経由の家計調査 (household-survey) の 1 世帯あたりの指標も同じ (2026-11-02 に消費支出・世帯主収入・配偶者の収入で見つかった)
    const isKakei = r.sourceKind === 'kakei-chousa' || r.surveyIds.some((id) => id === 'kakei-chousa' || id === 'household-survey');
    if (isKakei && r.normalizationCount > 0) {
      errors.push(
        `[kakei-normalization] ${r.file}: 家計調査の指標に normalizationOptions がある。値は 1 世帯あたりなので人口・面積あたりの換算を外す`
      );
    }
  }

  // error: 系列の終わり (seriesEnd) の書き方。理由が空・後継が実在しない (か自分自身・非公開)・最終年が整数でない
  for (const r of rows) {
    const end = r.seriesEnd;
    if (!end) continue;
    if (!Number.isInteger(end.lastYear)) errors.push(`[series-end] ${r.file}: seriesEnd.lastYear は西暦の整数で書く`);
    if (!end.reason?.trim()) errors.push(`[series-end] ${r.file}: seriesEnd.reason が空。なぜ更新されないか (改定・廃止) を書く`);
    if (end.successorKey !== undefined) {
      const successor = getMetricConfig(end.successorKey);
      if (!successor || successor.isActive === false || end.successorKey === r.key) {
        errors.push(`[series-end] ${r.file}: seriesEnd.successorKey ${end.successorKey} は実在する公開中の別の指標でない`);
      }
    }
  }

  // error: valueScale の誤用
  //
  // valueScale は**金額単位族の換算専用**で `10^k` 以外を書かない (types.ts)。
  // 率や人数に付けると配信値が黙って何倍かになり、shape-gate の値域検査も
  // 「その単位ならありうる値」として通してしまう。宣言できる形を狭く固定しておく。
  // 正典: .claude/rules/unit-semantics-standards.md / packages/data-configs/src/money-unit.ts
  for (const r of rows) {
    if (r.valueScale === null) continue;
    // 小数の比 (1.23) で載る表を ％ に直す 100 倍だけは、倍率が単位から一つに決まる
    if (r.valueScale === 100 && r.unit === "％") continue;
    // 0.1％ 単位の整数 (149 = 14.9％) で載る表を ％ に直す 0.1 倍 (地方財政状況調査の公債費比率など。2027-01-02 に原表の値で確認)
    if (r.valueScale === 0.1 && r.unit === "％") continue;
    if (moneyUnitExponent(r.unit) === null) {
      errors.push(
        `[value-scale] ${r.file}: valueScale は金額単位族専用 (unit="${r.unit}" は族外)`
      );
      continue;
    }
    const exp = Math.log10(r.valueScale);
    if (!(r.valueScale > 0) || Math.abs(exp - Math.round(exp)) > 1e-9) {
      errors.push(
        `[value-scale] ${r.file}: valueScale は 10^k のみ (${r.valueScale})`
      );
    }
  }

  // error: 表示の換算 (display) の係数が単位と合わない
  //
  // 手で書いた係数がずれると、ランキングの地図の凡例が 10〜100 倍ずれて出る。2026-11-03 に
  // 「千円→万円」を 0.001 (正しくは 0.1)、「千円→億円」を 0.000001 (正しくは 0.00001) と書いた 8 件が
  // 本番の凡例で誤った値を出していた。係数は単位の正典 (conversionFactor) で検算する。
  // 単位の正典が換算できない組 (「学級･講座→学級」のような呼び方の言い換え) は係数 1 だけを許す。
  for (const r of rows) {
    const display = r.display;
    if (!display) continue;
    const factor = display.conversionFactor ?? 1;
    if (!display.displayUnit) {
      if (factor !== 1) errors.push(`[display-factor] ${r.file}: display.conversionFactor ${factor} に displayUnit が無い。何の単位に直すのかを書く`);
      continue;
    }
    // 表示単位が「何あたり」を落とすと、1 日あたりの量がためた量として読まれる (2026-11-14 の監査: m³/日→m³・台/12h→台 の 3 件)
    if (!displayUnitKeepsDenominator(r.unit, display.displayUnit)) {
      errors.push(`[display-denominator] ${r.file}: 「${r.unit}→${display.displayUnit}」は「/」より後ろ (何あたり) が元の単位と違う。分母を残すか displayUnit を消す`);
    }
    // 解釈できない単位でも、表示単位が「万」「億」を前に付けただけ (TEU→万TEU) なら接頭辞の倍率で検算できる
    const unit = (r.unit ?? '').normalize('NFKC').trim(), shown = display.displayUnit.normalize('NFKC').trim();
    const prefixOnly = [1, 2].map((n) => ({ prefix: shown.slice(0, n), rest: shown.slice(n) })).find((c) => c.rest === unit && scalePrefixMultiplier(c.prefix) !== null);
    const expected = conversionFactor(r.unit, display.displayUnit) ?? (prefixOnly ? 1 / scalePrefixMultiplier(prefixOnly.prefix)! : null);
    if (expected === null) {
      if (factor !== 1) errors.push(`[display-factor] ${r.file}: 「${r.unit}→${display.displayUnit}」は単位の正典で換算できないのに係数 ${factor}。言い換えなら係数 1、換算なら単位の語彙を確かめる`);
    } else if (Math.abs(factor / expected - 1) > 1e-9) {
      errors.push(`[display-factor] ${r.file}: 「${r.unit}→${display.displayUnit}」の係数は ${expected} (書かれているのは ${factor})`);
    }
  }

  // [unit-vocab] warn: 単位セマンティクス (unit-semantics.ts) が解釈できない unit を可視化。
  //
  // ★解釈できない単位は換算 (千円↔円 等) が null になり、値照合が比較を諦める。
  //   つまり「監査が素通りする指標」がここに出る。語彙に足すべきものと、
  //   単位表記そのものを直すべきものを見分けて対応する (推測で語彙を増やすと誤換算が生まれる)。
  //   正典: .claude/rules/unit-semantics-standards.md
  {
    const unknownByUnit = new Map<string, string[]>();
    for (const r of rows) {
      if (!r.unit || r.unit.trim() === '') continue;
      if (parseUnit(r.unit).dimension !== null) continue;
      const list = unknownByUnit.get(r.unit) ?? [];
      list.push(r.key ?? r.file);
      unknownByUnit.set(r.unit, list);
    }
    const interpretable =
      rows.length -
      [...unknownByUnit.values()].reduce((n, v) => n + v.length, 0);
    if (unknownByUnit.size > 0) {
      const sorted = [...unknownByUnit.entries()].sort(
        (a, b) => b[1].length - a[1].length
      );
      warns.push(
        `[unit-vocab] 解釈できない unit ${sorted.length} 種 / ${rows.length - interpretable} 件 ` +
          `(解釈率 ${((interpretable / rows.length) * 100).toFixed(1)}%): ` +
          sorted
            .slice(0, 10)
            .map(([u, keys]) => `"${u}"×${keys.length}`)
            .join(', ') +
          (sorted.length > 10 ? ` …他 ${sorted.length - 10} 種` : '')
      );
    }
  }

  // placeholder-source: resourceId/statsDataId が TODO- プレースホルダのまま
  // isActive:true (本番配信対象) なら error / false なら warn (DR-AUDIT-08)
  for (const r of rows) {
    for (const [k, v] of [
      ['resourceId', r.resourceId],
      ['statsDataId', r.statsDataId],
    ] as const) {
      if (!v?.startsWith('TODO-')) continue;
      const msg = `[placeholder-source] ${r.file}: ${k} "${v}" が TODO プレースホルダ`;
      if (r.isActive) {
        errors.push(`${msg} のまま isActive:true (本番配信対象)`);
      } else {
        warns.push(`${msg} (isActive:false のため warn)`);
      }
    }
  }

  // ── provenance (出典・再現性) 検査 ──
  // 正規表現でなく registry の型付きオブジェクトで nested config を堅牢に読む。
  // 正典: .claude/rules/data-provenance-standards.md
  const registryKeys = new Set(Object.keys(METRICS_REGISTRY));
  for (const [key, cfg] of Object.entries(METRICS_REGISTRY)) {
    const src = cfg.source as
      | {
          kind?: string;
          fetcherKey?: string;
          config?: Record<string, unknown>;
          url?: string;
        }
      | undefined;
    const isActive = cfg.isActive === true;

    if (src?.kind === 'external') {
      const fk = src.fetcherKey;
      const conf = (src.config ?? {}) as Record<string, unknown>;
      const prov = conf.provenance as Record<string, unknown> | undefined;

      // [provenance] 手動抽出 (manual) は復元に足る provenance が必須
      if (fk === 'manual') {
        const hasLocator = Boolean(prov?.pdfUrl || prov?.url);
        const missing = [
          !hasLocator && 'url/pdfUrl',
          !prov?.accessedAt && 'accessedAt',
          !prov?.extraction && 'extraction',
          !prov?.verification && 'verification',
          !prov?.restore && 'restore',
        ].filter(Boolean);
        if (missing.length > 0) {
          const msg = `[provenance] ${key}: 手動抽出(manual)だが provenance 不足 (欠落: ${missing.join(', ')})`;
          if (isActive) errors.push(`${msg} ・isActive:true`);
          else warns.push(`${msg} (isActive:false のため warn)`);
        }
      } else {
        // [provenance-thin] 機械再取得キーも provenance も無い external を可視化 (warn)
        // calculated (親から再計算可能・calc-ref が resolvable) は除外
        const calcObj = cfg.calculation as Record<string, unknown> | undefined;
        const calcResolvable =
          fk === 'calculated' &&
          [calcObj?.numeratorKey, calcObj?.denominatorKey]
            .filter(Boolean)
            .every((r) => registryKeys.has(r as string)) &&
          Boolean(calcObj?.numeratorKey);
        const hasMachineId = Boolean(
          conf.ksjDataId ||
          (conf.estat as Record<string, unknown> | undefined)?.statsDataId ||
          conf.statsDataId ||
          src.url ||
          (conf.source as Record<string, unknown> | undefined)?.url
        );
        if (!calcResolvable && (fk === 'unknown' || !hasMachineId)) {
          warns.push(
            `[provenance-thin] ${key}: external(fetcherKey:${fk ?? '?'}) に再取得キー/出典URL が無い (要 provenance backfill)`
          );
        }
      }
    }

    // [calc-ref] 計算系 metric の参照先 key が registry に実在するか
    const refs: Array<string | undefined> = [];
    const calc = cfg.calculation as Record<string, unknown> | undefined;
    if (calc) {
      for (const f of ['numeratorKey', 'denominatorKey']) {
        refs.push(calc[f] as string | undefined);
      }
    }
    if (src?.kind === 'calculated') {
      const formula =
        (cfg.source as { formula?: Record<string, unknown> }).formula ?? {};
      for (const f of ['numerator', 'denominator', 'left', 'right']) {
        refs.push(formula[f] as string | undefined);
      }
    }
    for (const ref of refs) {
      if (ref && !registryKeys.has(ref)) {
        errors.push(
          `[calc-ref] ${key}: 参照先 metric "${ref}" が registry に実在しない`
        );
      }
    }

    // [calc-period] / [calc-display] 計算型 metric (fetcherKey:"calculated") の宣言必須項目。
    //
    // ★期間 (月額 / 年額) は e-Stat のメタに無く、単位もどちらも「円」なので**機械では
    //   判別できない**。宣言が無いまま引き算すると 12 倍ズレた値が配信される
    //   (disposable-income-after-rent の実害。2026-08-05)。比は期間が約分されるので不要。
    // ★丸め桁は配信値そのものを決める。既定に頼ると生成器の実装差で値が動く。
    const isCalculatedFetcher =
      src?.kind === 'external' &&
      (src as { fetcherKey?: string }).fetcherKey === 'calculated';
    if (isCalculatedFetcher) {
      const calcType = calc?.type as string | undefined;
      if (calcType === 'subtraction' && !calc?.periodAlign) {
        errors.push(
          `[calc-period] ${key}: subtraction は calculation.periodAlign の宣言が必須` +
            ` (月額と年額を引き算する事故を防ぐ)`
        );
      }
      const display = cfg.display as { decimalPlaces?: unknown } | undefined;
      if (typeof display?.decimalPlaces !== 'number') {
        errors.push(
          `[calc-display] ${key}: 計算型は display.decimalPlaces が必須 (丸め桁が配信値を決めるため)`
        );
      }
    }
  }

  // error: 重複 title (正規化後同名) に区別子(subtitle)が無い
  const byNorm = new Map<string, Row[]>();
  for (const r of rows) {
    const n = normalizeTitle(r.title);
    (byNorm.get(n) ?? byNorm.set(n, []).get(n)!).push(r);
  }
  for (const [, group] of byNorm) {
    if (group.length < 2) continue;
    for (const r of group) {
      if (!r.subtitle || looksLikeNote(r.subtitle)) {
        errors.push(
          `[dup-title] ${r.file}: 同名 title が ${group.length} 件あるが区別子(subtitle)なし 「${r.title}」`
        );
      }
    }
  }

  // error: 分母の表記 (2026-11-26 METRIC-DENOMINATOR-TYPE-01)。分母は型 (種類・規模・対象) で持ち、補足の文言は
  // denominatorLabel が作る 1 通りにそろえる。手書きは「人口10万対」「人口10万人あたり」「1000人当たり」に割れていた。
  // 題名に分母を書いた指標は、題名を変えるかをオーナーが決めるまで補足の文言を求めない。
  const PER_WORDING = /当たり|あたり|当り|万対|千対/;
  for (const r of rows) {
    const metric = r.key ? getMetricConfig(r.key) : undefined;
    if (!metric) continue;
    const spec = metricDenominatorSpec(metric);
    if (!spec) {
      // 分母つきの指標は分母を型で書く (2026-11-26 に全件を移した。それまでは件数の上限で縮めていた)
      const kind = metricDenominatorOf(metric);
      if (kind && kind !== 'none') {
        errors.push(`[denominator-spec] ${r.file}: 分母 (${kind}) を型で書いていない。denominator: { kind, per, scope?, counter? } を書く (実数なら "none")`);
      }
      continue;
    }
    const label = denominatorLabel(spec);
    const subtitle = r.subtitle ?? '';
    if (!subtitle.includes(label) && !PER_WORDING.test(r.title)) {
      errors.push(`[denominator-label] ${r.file}: 補足に分母の文言「${label}」が無い (補足: ${r.subtitle ?? 'なし'})`);
    }
    if (PER_WORDING.test(subtitle.replace(label, ''))) {
      errors.push(`[denominator-label] ${r.file}: 補足に分母の別の書き方が残っている (補足: ${subtitle})。分母の文言は「${label}」だけにする`);
    }
  }

  // error: 計算方法の series の名前は、選んだ先の指標の分母から作る (2026-11-26)。分母の型を持つ指標に label を書くと
  // 2 か所で管理することになる (手書きは 56 件中 30 件が分母と食い違っていた)。型を持たない指標だけ label を書く
  for (const r of rows) {
    const metric = r.key ? getMetricConfig(r.key) : undefined;
    for (const option of metric?.calculation?.normalizationOptions ?? []) {
      if (isAuthoredRatioOption(option)) continue;
      const target = getMetricConfig(option.metric);
      if (target && metricDenominatorSpec(target) && option.label !== undefined) {
        errors.push(`[series-label] ${r.file}: series ${option.metric} に label がある。名前は ${option.metric} の分母から作るので消す`);
      } else if (!seriesOptionLabel(option, target?.denominator)) {
        errors.push(`[series-label] ${r.file}: series ${option.metric} の名前が決まらない。${option.metric} に分母の型を書くか、label を書く`);
      }
    }
  }

  // ── 出力 ──
  console.log(
    `metric-config 検証: ${files.length} configs / error ${errors.length} / warn ${warns.length}`
  );

  if (warns.length > 0) {
    console.log('⚠️  warn 内訳:', tally(warns));
    for (const w of warns.slice(0, 30)) console.log('   ' + w);
    if (warns.length > 30) console.log(`   … 他 ${warns.length - 30} 件`);
  }

  if (errors.length > 0) {
    console.error(`\n❌ metric-config 検証: ${errors.length} 件の error`);
    console.error('   内訳:', tally(errors));
    for (const e of errors.slice(0, 50)) console.error('   ' + e);
    if (errors.length > 50) console.error(`   … 他 ${errors.length - 50} 件`);
    console.error('   規約: .claude/rules/metric-config-standards.md');
    process.exit(1);
  }

  if (STRICT && warns.length > 0) {
    console.error(`\n❌ --strict: warn ${warns.length} 件を error 扱い`);
    process.exit(1);
  }

  console.log('✅ metric-config 検証: error なし');
  process.exit(0);
}

main();
