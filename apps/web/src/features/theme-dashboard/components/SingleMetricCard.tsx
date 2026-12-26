'use client';

import { useEffect, useMemo, useState } from 'react';

import { NATIONAL_AREA_CODE } from '@stats47/area';

import { TrendChart } from '@/components/charts/TrendChart';

import { type MetricTimeseriesResult } from '../actions';
import { fetchMetricTimeseriesBatched } from '../lib/batched-metric-timeseries';
import { MIN_TREND_YEARS, resolveMetricTrend, shouldFetchMetricTrend, type MetricTrend } from '../lib/metric-trend';

import { useInitialMetricTimeseries } from './InitialThemeDataContext';
import { metricDisplayUnit, scaleMetricPoints, type MetricKpi } from './metric-kpi';
import { MetricStatTile } from './MetricStatTile';


interface SingleMetricCardProps {
  /** SSRとクライアントで同じ見出しIDを使うための固定キー */
  id?: string;
  /** グループ名 (ThemeCatalog.metricGroups[].title)。未指定なら指標ラベルを見出しにする */
  title?: string;
  /** 同じ章の詳細図が系列を描く場合は値だけを出し、推移を取りに行かない */
  summaryOnly?: boolean;
  /** 読むときの注意 (同じ指標を描いていた章の図から引き継いだ注記)。出典の Sheet に入れる */
  annotation?: string;
  /** このカードが表す唯一の指標 */
  metric: MetricKpi;
  /** rankingKey → 短ラベル (tabIndicators の tabLabel) */
  tabLabels: Record<string, string>;
  /** 選択中の都道府県コード (null = 47都道府県・未選択) */
  selectedPrefectureCode: string | null;
  /** 表示名 ("47都道府県" or 県名) */
  areaName: string;
}

/**
 * 有効指標が 1 件しかないグループのカード (2026-09-17。2026-10-29 に数値タイル StatTile へ移した)。
 *
 * 選択肢が 1 つしかないので選択 UI (チェックボックス・タブ・選択タイル) を出さない。
 * 部品は台帳 data/design/components.json の stat-tile: 名前 → 値 + 単位 + 順位バッジ → 年 (補足) の順に並べ、
 * 推移の小さなチャートは値の下、出典・指標の定義は右上の枠なしのアイコンから Sheet で開く (2026-10-30)。
 *
 * 推移を出すかは lib/metric-trend.ts が決める (同じ章に詳しい図が無い・異なる年が MIN_TREND_YEARS 以上)。県のページは
 * この指標 1 件分の県と全国の系列を取りに行き、全国のページは手元の全国の系列で描く。出さないときは何も置かない。
 * 47 都道府県の中の位置のような比較の図は置かない (比較はランキングのページ。2026-10-31 オーナー決定)。
 * 正典: docs/01_技術設計/04_デザインシステム.md「選択 UI と集合レイアウトの件数規則」
 */
export function SingleMetricCard({
  id,
  title,
  summaryOnly = false,
  annotation,
  metric,
  tabLabels,
  selectedPrefectureCode,
  areaName,
}: SingleMetricCardProps) {
  const label = tabLabels[metric.metricKey] ?? metric.title;
  const heading = title ?? label;
  const areaCode = selectedPrefectureCode ?? NATIONAL_AREA_CODE;
  const wantsTrend = shouldFetchMetricTrend({
    selectedPrefectureCode,
    coveredByChapterChart: summaryOnly,
  });

  const initialTimeseries = useInitialMetricTimeseries();
  // サーバーが初回描画で渡した分 (表示中の県と全国) から始める。無い地域だけ下の effect が取りに行く
  const [series, setSeries] = useState<
    Record<string, MetricTimeseriesResult>
  >(() => {
    const seeded: Record<string, MetricTimeseriesResult> = {};
    for (const code of [areaCode, NATIONAL_AREA_CODE]) {
      const result = initialTimeseries(metric.metricKey, code);
      if (result) seeded[code] = result;
    }
    return seeded;
  });

  // 県選択時だけ、この指標の自地域 + 全国を未取得なら取る (取得済みは再取得しない)。
  useEffect(() => {
    if (!wantsTrend) return;
    const missing = [areaCode, NATIONAL_AREA_CODE].filter((code) => !(code in series));
    if (missing.length === 0) return;
    let cancelled = false;
    void Promise.all(
      missing.map(async (code) => {
        const result = await fetchMetricTimeseriesBatched(
          metric.metricKey,
          code
        ).catch(() => null);
        return [code, result ?? { points: [], source: 'none' }] as const;
      })
    ).then((entries) => {
      if (cancelled) return;
      setSeries((prev) => {
        const next = { ...prev };
        for (const [code, result] of entries) next[code] = result;
        return next;
      });
    });
    return () => {
      cancelled = true;
    };
  }, [wantsTrend, areaCode, metric.metricKey, series]);

  const trend = useMemo(
    () =>
      // 全国のページは手元の公式の全国の系列で描く。取りに行かない (47 県の平均は全国と呼ばないので使わない)
      !selectedPrefectureCode && !summaryOnly
        ? nationalTrend(metric.officialNationalSeries ?? [])
        : wantsTrend
        ? resolveMetricTrend({
            areaName,
            areaResult: series[areaCode],
            nationalResult: series[NATIONAL_AREA_CODE],
            fallbackSeries: metric.series,
          })
        : ({ kind: 'none' } as const),
    [wantsTrend, series, areaCode, areaName, metric.series, metric.officialNationalSeries, selectedPrefectureCode, summaryOnly]
  );

  const isReady = metric.value !== null || metric.series.length > 0;
  return (
    <div
      id={id}
      data-theme-component-type="kpi-card"
      data-data-state={isReady ? 'ready' : 'no-data'}
      data-unit={metric.unit}
      data-year={metric.yearName ?? ''}
      data-series-count={isReady ? 1 : 0}
      // ランキングのページから hash で着いたとき、見出しがヘッダーと章の帯に隠れない余白 (章の scroll-mt と同じ)
      className="h-full scroll-mt-32"
    >
      <MetricStatTile
        metric={metric}
        selectedPrefectureCode={selectedPrefectureCode}
        sourcesLabel={label}
        notes={annotation ? [annotation] : undefined}
        label={
          <>
            {heading}
            {/* 見出しと同じ文言を繰り返さない。グループ名が別にあるときだけ指標名を添える */}
            {label !== heading && (
              <span className="block text-xs leading-4 text-muted-foreground">{label}</span>
            )}
          </>
        }
      >
        {trend.kind === 'chart' ? (
          // 推移も数値タイルと同じ表示単位で書く (旧: タイルは「1,130億円」、推移のツールチップは「113,039,852千円」)
          <>
            {/* 線には年の目盛りを描かない (2026-11-24) ので、期間を 1 行で添える (2026-12-12) */}
            <p className="px-4 pb-1 text-xs text-muted-foreground">{trend.seriesName}の推移（{trendPeriodLabel(trend.points)}）</p>
            <TrendChart
              axis="none"
              points={scaleMetricPoints(trend.points, metric.displayScale)}
              label={trend.seriesName}
              unit={metricDisplayUnit(metric)}
              formatYear={String}
            />
          </>
        ) : null}
      </MetricStatTile>
    </div>
  );
}

/** 推移の期間 (例: 「2005〜2025年」) */
function trendPeriodLabel(points: readonly { year: number }[]): string {
  const years = points.map((p) => p.year);
  return `${Math.min(...years)}〜${Math.max(...years)}年`;
}

/** 全国の系列が MIN_TREND_YEARS 年以上あれば、その推移を描く (全国のページ用) */
function nationalTrend(points: readonly { year: number; value: number }[]): MetricTrend {
  if (new Set(points.map((p) => p.year)).size < MIN_TREND_YEARS) return { kind: 'none' };
  return { kind: 'chart', seriesName: '全国', points: [...points] };
}
