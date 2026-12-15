/**
 * 調査ごとの仕様の一覧と、欠けの一覧 (純粋関数)。SURVEY-SPEC-EXPAND-01 段 1。
 *
 * 既存の台帳 (指標の定義・調査マスタ・編集情報・公表暦・taxonomy・portfolio) を調査 ID で束ねるだけで、
 * 新しい事実は足さない。指標の定義から読めるのは「このサイトが取り込んでいる範囲」(単位・年の型・地域の粒度・
 * 年の範囲) であり、調査そのものの仕様 (対象・分母・実施周期・標本か全数か) ではない。後者は出典を確かめて
 * 編集情報へ書くもの (段 2) で、ここでは「書かれているか」だけを見る。
 */

export interface SpecMetricInput {
  key: string;
  /** resolveSurveyLinkage の結果。先頭が主出典 */
  surveyIds: readonly string[];
  isActive: boolean;
  unit: string;
  yearFormat: "fiscal" | "calendar" | "plain" | undefined;
  entities: readonly string[];
  years: "all" | { from: number; to: number } | { years: number[] };
}

export interface SpecMasterInput {
  id: string;
  name: string;
  organization: string | null;
  url: string | null;
}

export interface SpecEditorialInput {
  surveyId: string;
  readerQuestions?: readonly unknown[];
  caveats?: readonly unknown[];
  surveyCycle?: { intervalYears: number; anchorYear?: number };
  spec?: { method: string; frequency: string; period: string; referenceDate?: string };
}

export interface SpecCalendarInput {
  surveyId: string;
  lagYears: number;
  month: number;
}

export interface SpecTaxonomyInput {
  surveyId: string;
  themeKeys: readonly string[];
  blogSlugs: readonly string[];
}

export interface SpecPortfolioInput {
  surveyId: string;
  lifecycleStatus: string;
  liveItemCount: number | null;
  metrics?: { gsc?: { impressions?: number; clicks?: number; averagePosition?: number } };
}

export interface SurveySpecInputs {
  metrics: readonly SpecMetricInput[];
  master: readonly SpecMasterInput[];
  editorial: readonly SpecEditorialInput[];
  calendar: readonly SpecCalendarInput[];
  taxonomy: readonly SpecTaxonomyInput[];
  portfolio: readonly SpecPortfolioInput[];
  /** 同じ調査の別 ID → 表示するハブの ID (SURVEY_HUB_ALIASES)。編集情報はハブの ID に 1 件だけ書く */
  hubAliases?: Readonly<Record<string, string>>;
}

/** 欠けの種類。並びは埋める手間の小さい順ではなく、読者に見える影響の大きい順 */
export const GAP_KINDS = [
  "editorial", // 編集情報 (要約・読者の問い・注意点) が無い
  "spec", // 調査の仕様 (方法・頻度・期間・対象) が書かれていない
  "year-format-conflict", // 仕様の期間と、指標の年の型が食い違う (暦年・時点の調査なのに年度の指標がある、またはその逆)
  "release-calendar", // 公表暦が無い
  "theme", // テーマに使われていない
  "blog", // ブログに使われていない
  "year-format-mixed", // 同じ調査の指標に年度と暦年が混ざる (どちらかが誤りの可能性。原典で確かめる)
  "year-format-undeclared", // 年の型を宣言していない指標がある
] as const;
export type GapKind = (typeof GAP_KINDS)[number];

export interface SurveySpec {
  surveyId: string;
  name: string;
  organization: string | null;
  url: string | null;
  lifecycleStatus: string | null;
  metricCount: number;
  activeMetricCount: number;
  liveItemCount: number | null;
  /** 公開中の指標の単位と件数 (多い順) */
  units: Array<{ unit: string; count: number }>;
  yearFormats: { fiscal: number; calendar: number; plain: number; undeclared: number };
  entities: Array<{ entity: string; count: number }>;
  /** 指標の定義が取り込む年の範囲。years: "all" だけの調査は null */
  yearRange: { from: number; to: number } | null;
  /** 年を列挙した指標の、年の間隔の最頻値。取り込みの間隔であって調査の実施周期ではない */
  observedIntervalYears: number | null;
  editorial: {
    exists: boolean;
    readerQuestionCount: number;
    caveatCount: number;
    surveyCycle: { intervalYears: number; anchorYear?: number } | null;
    spec: { method: string; frequency: string; period: string } | null;
  };
  releaseCalendar: { month: number; lagYears: number } | null;
  themeCount: number;
  blogCount: number;
  gsc: { impressions: number; clicks: number; averagePosition: number | null };
  gaps: GapKind[];
}

function countBy<T>(items: readonly T[], keyOf: (item: T) => string): Array<[string, number]> {
  const counts = new Map<string, number>();
  for (const item of items) counts.set(keyOf(item), (counts.get(keyOf(item)) ?? 0) + 1);
  return [...counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
}

/** 年を列挙した指標ごとに隣り合う年の差を取り、全体の最頻値を返す */
function modeInterval(metrics: readonly SpecMetricInput[]): number | null {
  const gaps: number[] = [];
  for (const m of metrics) {
    if (m.years === "all" || !("years" in m.years)) continue;
    const sorted = [...m.years.years].sort((a, b) => a - b);
    for (let i = 1; i < sorted.length; i++) gaps.push(sorted[i] - sorted[i - 1]);
  }
  if (gaps.length === 0) return null;
  return Number(countBy(gaps, String)[0][0]);
}

function yearRangeOf(metrics: readonly SpecMetricInput[]): { from: number; to: number } | null {
  const all: number[] = [];
  for (const m of metrics) {
    if (m.years === "all") continue;
    if ("years" in m.years) all.push(...m.years.years);
    else all.push(m.years.from, m.years.to);
  }
  if (all.length === 0) return null;
  return { from: Math.min(...all), to: Math.max(...all) };
}

/** 年度の境目の日付 */
const FISCAL_BOUNDARY_DATE = /(?<!\d)(?:3月31日|4月1日)/;

export function buildSurveySpecs(inputs: SurveySpecInputs): SurveySpec[] {
  const editorial = new Map(inputs.editorial.map((e) => [e.surveyId, e]));
  const calendar = new Map(inputs.calendar.map((e) => [e.surveyId, e]));
  const taxonomy = new Map(inputs.taxonomy.map((e) => [e.surveyId, e]));
  const portfolio = new Map(inputs.portfolio.map((e) => [e.surveyId, e]));

  return inputs.master.map((survey) => {
    // 調査ページに並ぶのと同じ結び方 (主出典だけでなく surveyIds に入る全調査) で数える
    const linked = inputs.metrics.filter((m) => m.surveyIds.includes(survey.id));
    const active = linked.filter((m) => m.isActive);
    const ed = editorial.get(inputs.hubAliases?.[survey.id] ?? survey.id);
    const cal = calendar.get(survey.id);
    const tax = taxonomy.get(survey.id);
    const pf = portfolio.get(survey.id);

    const yearFormats = { fiscal: 0, calendar: 0, plain: 0, undeclared: 0 };
    for (const m of active) yearFormats[m.yearFormat ?? "undeclared"] += 1;

    const themeCount = tax?.themeKeys.length ?? 0;
    const blogCount = tax?.blogSlugs.length ?? 0;
    const period = ed?.spec?.period;
    // 年度の調査は年度の指標、暦年・時点の調査は暦年の指標になる。other は判定しない。
    // 時点が3月31日か4月1日の調査は、年度で呼んでも正しい (2024年3月31日現在は2023年度末) ので食い違いにしない
    const isFiscalBoundary = period === "point-in-time" && FISCAL_BOUNDARY_DATE.test(ed?.spec?.referenceDate ?? "");
    const conflict =
      period === "fiscal-year"
        ? yearFormats.calendar > 0
        : (period === "calendar-year" || period === "point-in-time") && !isFiscalBoundary && yearFormats.fiscal > 0;

    const gaps: GapKind[] = [];
    // 公開中の指標が無い調査は読者に見えないので、欠けを数えない
    if (active.length > 0) {
      if (!ed) gaps.push("editorial");
      if (!ed?.spec) gaps.push("spec");
      if (conflict) gaps.push("year-format-conflict");
      if (!cal) gaps.push("release-calendar");
      if (themeCount === 0) gaps.push("theme");
      if (blogCount === 0) gaps.push("blog");
      if (yearFormats.fiscal > 0 && yearFormats.calendar > 0) gaps.push("year-format-mixed");
      if (yearFormats.undeclared > 0) gaps.push("year-format-undeclared");
    }

    const gsc = pf?.metrics?.gsc;
    return {
      surveyId: survey.id,
      name: survey.name,
      organization: survey.organization,
      url: survey.url,
      lifecycleStatus: pf?.lifecycleStatus ?? null,
      metricCount: linked.length,
      activeMetricCount: active.length,
      liveItemCount: pf?.liveItemCount ?? null,
      units: countBy(active, (m) => m.unit).map(([unit, count]) => ({ unit, count })),
      yearFormats,
      entities: countBy(active.flatMap((m) => [...m.entities]), (e) => e).map(([entity, count]) => ({ entity, count })),
      yearRange: yearRangeOf(active),
      observedIntervalYears: modeInterval(active),
      editorial: {
        exists: Boolean(ed),
        readerQuestionCount: ed?.readerQuestions?.length ?? 0,
        caveatCount: ed?.caveats?.length ?? 0,
        surveyCycle: ed?.surveyCycle ?? null,
        spec: ed?.spec ? { method: ed.spec.method, frequency: ed.spec.frequency, period: ed.spec.period } : null,
      },
      releaseCalendar: cal ? { month: cal.month, lagYears: cal.lagYears } : null,
      themeCount,
      blogCount,
      gsc: {
        impressions: gsc?.impressions ?? 0,
        clicks: gsc?.clicks ?? 0,
        averagePosition: gsc?.averagePosition ?? null,
      },
      gaps,
    };
  });
}

/** 段 2 で埋める順: 調査ページの表示回数、次に公開中の指標の数 */
export function sortByDemand(specs: readonly SurveySpec[]): SurveySpec[] {
  return [...specs].sort(
    (a, b) =>
      b.gsc.impressions - a.gsc.impressions ||
      b.activeMetricCount - a.activeMetricCount ||
      a.surveyId.localeCompare(b.surveyId),
  );
}

export function summarizeGaps(specs: readonly SurveySpec[]) {
  const live = specs.filter((s) => s.activeMetricCount > 0);
  const byKind = Object.fromEntries(GAP_KINDS.map((k) => [k, live.filter((s) => s.gaps.includes(k)).length])) as Record<
    GapKind,
    number
  >;
  return { surveys: specs.length, withActiveMetrics: live.length, byKind };
}

const GAP_LABELS: Record<GapKind, string> = {
  editorial: "編集情報なし",
  spec: "仕様なし",
  "year-format-conflict": "仕様の期間と年の型が食い違う",
  "release-calendar": "公表暦なし",
  theme: "テーマなし",
  blog: "ブログなし",
  "year-format-mixed": "年度と暦年が混在",
  "year-format-undeclared": "年の型が未宣言",
};

export function renderMarkdown(specs: readonly SurveySpec[], generatedAt: string): string {
  const summary = summarizeGaps(specs);
  const sorted = sortByDemand(specs).filter((s) => s.activeMetricCount > 0);
  const lines: string[] = [
    `# 調査ごとの仕様と欠けの一覧 (${generatedAt})`,
    "",
    `調査 ${summary.surveys} 件のうち、公開中の指標を持つのは ${summary.withActiveMetrics} 件です。欠けは公開中の指標を持つ調査だけで数えています。`,
    "年の範囲・年の間隔・単位は指標の定義から読んだ「このサイトが取り込んでいる範囲」で、調査そのものの仕様ではありません。",
    "",
    "## 欠けの件数",
    "",
    "| 欠け | 調査の数 |",
    "|---|---:|",
    ...GAP_KINDS.map((k) => `| ${GAP_LABELS[k]} | ${summary.byKind[k]} |`),
    "",
    "## 調査ごとの一覧 (調査ページの表示回数の多い順)",
    "",
    "| 調査 | 指標 | 年の型 (年度/暦年/未宣言) | 取り込む年 | 年の間隔 | 主な単位 | 仕様 (方法/頻度/期間) | 公表暦 | テーマ | ブログ | 表示 | 順位 | 欠け |",
    "|---|---:|---|---|---:|---|---|---|---:|---:|---:|---:|---|",
  ];
  for (const s of sorted) {
    const yf = `${s.yearFormats.fiscal}/${s.yearFormats.calendar}/${s.yearFormats.undeclared}`;
    const range = s.yearRange ? `${s.yearRange.from}〜${s.yearRange.to}` : "—";
    const units = s.units.slice(0, 3).map((u) => u.unit || "(なし)").join("・");
    const cycle = s.editorial.spec ? `${s.editorial.spec.method}/${s.editorial.spec.frequency}/${s.editorial.spec.period}` : "—";
    const cal = s.releaseCalendar ? `${s.releaseCalendar.month}月` : "—";
    const pos = s.gsc.averagePosition === null ? "—" : s.gsc.averagePosition.toFixed(1);
    lines.push(
      `| ${s.name} (\`${s.surveyId}\`) | ${s.activeMetricCount} | ${yf} | ${range} | ${s.observedIntervalYears ?? "—"} | ${units} | ${cycle} | ${cal} | ${s.themeCount} | ${s.blogCount} | ${s.gsc.impressions} | ${pos} | ${s.gaps.map((g) => GAP_LABELS[g]).join("・")} |`,
    );
  }
  return `${lines.join("\n")}\n`;
}
