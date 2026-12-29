/**
 * 県ごとの「全国1位〜3位の指標」を選ぶ純粋関数群 (AREA-PAGE-SPLIT-01)。R2 は読まない。
 *
 * 載せる指標の条件 (どの県も同じ):
 *  - 47 都道府県がそろい、最新年が MIN_HIGHLIGHT_YEAR 以降
 *  - 値が大きいほど順位が上で、その県の値が正 (「日本一多い・高い」と読めるものだけ。小さい順の 1 位は載せない)
 *  - 高いほど悪いと定まった指標 (METRIC_POLARITY) と、病気・事故・犯罪など 1 位を並べる題材に向かない指標を除く
 *  - 同じ順位を TIE_LIMIT を超える県で分け合うものを除く (多くの県が並ぶ 1 位は特徴を示さない)
 * 同じものを言い換えた指標は 1 件にする (家計調査の支出額と購入数量、年齢や従業者規模の刻み違い)。
 */
import {
  detectRankDirection,
  familyKeyOf,
  HIGHLIGHT_EXCLUDED_KEY_PATTERN,
  MIN_HIGHLIGHT_YEAR,
  parseHighlightYear,
  PREFECTURE_COUNT,
} from "../highlights/select-area-highlights";
import type { AreaTopRankItem } from "../types/top-ranks-snapshot";

export const TOP_RANK_LIMIT = 3;
/** 同じ順位を分け合ってよい県の数 (自県を含む) */
export const TIE_LIMIT = 3;
/** 1 ページに載せる件数。東京都は条件を満たす 1 位が数百件あるので、分野ごとの上限も置く */
export const FIRST_LIMIT = 40;
export const FIRST_PER_CATEGORY = 6;
export const RUNNER_UP_LIMIT = 24;
export const RUNNER_UP_PER_CATEGORY = 4;
/** 名前の先頭がこの字数だけ同じ指標は、LEADING_TITLE_LIMIT 件まで (「公民館〜実施件数」が 6 件並ぶのを防ぐ) */
const LEADING_TITLE_LENGTH = 3;
const LEADING_TITLE_LIMIT = 2;
/**
 * 「全国1位」の一覧に並べない題材。極性 (METRIC_POLARITY) が未確定のものにも、病気・死亡・事故・犯罪・財政の負担が残る
 * (乳児死亡率・売春事犯の検挙人員・将来負担比率。2026-12-29 の 47 県の出力で確認)
 */
const EXCLUDED_TITLE_PATTERN =
  /死亡|死産|中絶|自殺|検挙|犯罪|事犯|認知件数|有訴|受療|患者|疾病|疾患|入院|感染|被害|虐待|事故|火災|離婚|損失|争議|いじめ|不登校|負担比率|公債|負債|失業|離職|保護|扶助|要介護|既往|精神|腎|障害|欠席|欠食|相談|処分|無業|在院|搬送|暴力|保険金支払|滞納|苦情/;
/** 家計調査は県全体の値ではなく品目も多いので、件数を別に抑える */
export const KAKEI_PER_LIST = 8;

export interface TopRankMetricInput {
  rankingKey: string;
  label: string;
  /** 副題を付ける前の名前。刻み違いをまとめる単位 */
  baseTitle: string;
  unit: string;
  year: string;
  category: string;
  isKakei: boolean;
  polarity: "higher-is-better" | "higher-is-worse" | "neutral" | null;
  /** 掲載価値 (0〜1)。未収載は 0 */
  prominence: number;
  values: readonly { areaCode: string; value: number; rank: number }[];
}

export interface TopRankCandidate extends AreaTopRankItem {
  prominence: number;
  /** 47 都道府県の平均の何倍か */
  ratio: number;
  groupKeys: string[];
  leadingTitle: string;
}

/** 数字の刻み (「10歳人口」「従業者1～4人」) と家計調査の「支出」「購入数量」を落として、同じものをまとめる */
function titleGroupKey(metric: TopRankMetricInput): string {
  return metric.baseTitle
    .normalize("NFKC")
    .replace(/[（(].*?[）)]/g, "")
    .replace(/[0-9]+/g, "#")
    .replace(/(への)?支出額?$|消費支出額$|消費量$|購入数量$|の?購入量$/, "")
    .trim();
}

/** 1 指標から、条件を満たす県の候補を作る */
export function candidatesOfMetric(metric: TopRankMetricInput): Map<string, TopRankCandidate> {
  const result = new Map<string, TopRankCandidate>();
  if (HIGHLIGHT_EXCLUDED_KEY_PATTERN.test(metric.rankingKey) || metric.polarity === "higher-is-worse") return result;
  if (EXCLUDED_TITLE_PATTERN.test(metric.baseTitle)) return result;
  const year = parseHighlightYear(metric.year);
  if (year === null || year < MIN_HIGHLIGHT_YEAR) return result;
  if (metric.values.length !== PREFECTURE_COUNT || !metric.category || !metric.label) return result;
  if (detectRankDirection([...metric.values]) !== "desc") return result;
  const mean = metric.values.reduce((sum, v) => sum + v.value, 0) / metric.values.length;
  for (const v of metric.values) {
    if (v.rank < 1 || v.rank > TOP_RANK_LIMIT || v.value <= 0) continue;
    const ties = metric.values.filter((other) => other.rank === v.rank).length;
    if (ties > TIE_LIMIT) continue;
    result.set(v.areaCode, {
      rankingKey: metric.rankingKey,
      label: metric.label,
      value: v.value,
      unit: metric.unit,
      year: metric.year,
      rank: v.rank,
      ties,
      category: metric.category,
      isKakei: metric.isKakei,
      prominence: metric.prominence,
      ratio: mean > 0 ? v.value / mean : 0,
      groupKeys: [`f:${familyKeyOf(metric.rankingKey)}`, `t:${titleGroupKey(metric)}`],
      leadingTitle: metric.baseTitle.slice(0, LEADING_TITLE_LENGTH),
    });
  }
  return result;
}

/** 順位 → 掲載価値 → 平均の何倍か → 指標キー */
function compare(a: TopRankCandidate, b: TopRankCandidate): number {
  return (
    a.rank - b.rank || b.prominence - a.prominence || b.ratio - a.ratio || a.rankingKey.localeCompare(b.rankingKey)
  );
}

function pick(
  sorted: readonly TopRankCandidate[],
  used: Set<string>,
  limits: { total: number; perCategory: number },
): AreaTopRankItem[] {
  const perCategory = new Map<string, number>();
  const perLeadingTitle = new Map<string, number>();
  const picked: AreaTopRankItem[] = [];
  let kakei = 0;
  for (const c of sorted) {
    if (picked.length >= limits.total) break;
    if (c.groupKeys.some((key) => used.has(key))) continue;
    const leadingCount = perLeadingTitle.get(c.leadingTitle) ?? 0;
    if (leadingCount >= LEADING_TITLE_LIMIT) continue;
    if (c.isKakei) {
      if (kakei >= KAKEI_PER_LIST) continue;
      kakei += 1;
    } else {
      const count = perCategory.get(c.category) ?? 0;
      if (count >= limits.perCategory) continue;
      perCategory.set(c.category, count + 1);
    }
    for (const key of c.groupKeys) used.add(key);
    perLeadingTitle.set(c.leadingTitle, leadingCount + 1);
    const { prominence: _p, ratio: _r, groupKeys: _g, leadingTitle: _l, ...item } = c;
    picked.push(item);
  }
  return picked;
}

/** 1 県ぶんの候補から、1 位と 2〜3 位の一覧を選ぶ。1 位に載せた指標と同じものは 2〜3 位に出さない */
export function selectAreaTopRanks(candidates: readonly TopRankCandidate[]): {
  firstCount: number;
  first: AreaTopRankItem[];
  runnerUp: AreaTopRankItem[];
} {
  const sorted = [...candidates].sort(compare);
  const firsts = sorted.filter((c) => c.rank === 1);
  const used = new Set<string>();
  return {
    firstCount: firsts.length,
    first: pick(firsts, used, { total: FIRST_LIMIT, perCategory: FIRST_PER_CATEGORY }),
    runnerUp: pick(sorted.filter((c) => c.rank > 1), used, {
      total: RUNNER_UP_LIMIT,
      perCategory: RUNNER_UP_PER_CATEGORY,
    }),
  };
}
