'use client';

import dynamic from 'next/dynamic';

import { BreakdownDonut } from '@/components/charts/BreakdownDonut';
import { ChartEmptyState, ChartLoading } from '@/components/charts/ChartState';

import {metricSeriesDomain} from '@/lib/metric-presentation';


import {
  partitionObservedSeries,
  SingleYearSeriesTable,
} from './SingleYearSeriesTable';


import type { ThemeChartResult } from '../lib/theme-chart-result';

type NonNullThemeChartResult = NonNullable<ThemeChartResult>;
type LineResult = Extract<NonNullThemeChartResult, { type: 'line' }>;
type MixedResult = Extract<NonNullThemeChartResult, { type: 'mixed' }>;
type DonutResult = Extract<NonNullThemeChartResult, { type: 'donut' }>;
type CpiProfileResult = Extract<
  NonNullThemeChartResult,
  { type: 'cpi-profile' }
>;
type CpiHeatmapResult = Extract<
  NonNullThemeChartResult,
  { type: 'cpi-heatmap' }
>;
type PyramidResult = Extract<NonNullThemeChartResult, { type: 'pyramid' }>;
type CompositionResult = Extract<
  NonNullThemeChartResult,
  { type: 'composition' }
>;

const MixedChartClient = dynamic(
  () =>
    import('@/components/stat-charts/components/charts/MixedChart/MixedChartClient').then(
      (mod) => mod.MixedChartClient
    ),
  { ssr: false, loading: () => <ChartLoading viewBox={[800, 310]} /> }
);

const HorizontalDivergingBarChartClient = dynamic(
  () =>
    import('@/components/stat-charts/components/charts/HorizontalDivergingBarChart').then(
      (mod) => mod.HorizontalDivergingBarChartClient
    ),
  { ssr: false, loading: () => <ChartLoading height={250} /> }
);

const CategoryHeatmapClient = dynamic(
  () =>
    import('@/components/stat-charts/components/charts/CategoryHeatmap').then(
      (mod) => mod.CategoryHeatmapClient
    ),
  { ssr: false, loading: () => <ChartLoading height={280} /> }
);

const LineChartClient = dynamic(
  () =>
    import('@/components/stat-charts/components/charts/LineChart/LineChartClient').then(
      (mod) => mod.LineChartClient
    ),
  { ssr: false, loading: () => <ChartLoading viewBox={[800, 280]} /> }
);

const CompositionChartClient = dynamic(
  () =>
    import('@/components/stat-charts/components/charts/CompositionChart/CompositionChartClient').then(
      (mod) => mod.CompositionChartClient
    ),
  { ssr: false, loading: () => <ChartLoading height={220} /> }
);

const PyramidChartClient = dynamic(
  () =>
    import('@/components/stat-charts/components/charts/PyramidChart/PyramidChartClient').then(
      (mod) => mod.PyramidChartClient
    ),
  { ssr: false, loading: () => <ChartLoading viewBox={[928, 400]} /> }
);

interface ThemeChartResultRendererProps {
  chartResult: ThemeChartResult;
}

export function ThemeChartResultRenderer({
  chartResult,
}: ThemeChartResultRendererProps) {
  switch (chartResult.type) {
    case 'line':
      return <LineResultChart result={chartResult} />;
    case 'mixed':
      return <MixedResultChart result={chartResult} />;
    case 'donut':
      return <DonutResultChart result={chartResult} />;
    case 'cpi-profile':
      return <CpiProfileResultChart result={chartResult} />;
    case 'cpi-heatmap':
      return <CpiHeatmapResultChart result={chartResult} />;
    case 'pyramid':
      return <PyramidResultChart result={chartResult} />;
    case 'composition':
      return <CompositionResultChart result={chartResult} />;
    default:
      return null;
  }
}

function LineResultChart({ result }: { result: LineResult }) {
  const { data } = result;
  const series = data.lines.map((line) => ({
    ...line,
    unit: line.yAxis === 'right' ? data.rightUnit : data.unit,
  }));
  const { history, single, commonYears } = partitionObservedSeries(
    data.data,
    series
  );
  if (history.length === 0 && single.length === 0)
    return <ChartEmptyState message="観測値がありません" height={80} />;
  return (
    <>
      {history.length > 0 && (
        <LineChartClient
          chartData={{ ...data, lines: history }}
          yDomain={metricSeriesDomain(data.data, history.filter(line=>line.yAxis !== 'right').map(line=>line.dataKey), result.axisPolicies.left)}
          rightYDomain={metricSeriesDomain(data.data, history.filter(line=>line.yAxis === 'right').map(line=>line.dataKey), result.axisPolicies.right)}
          showLatestValues={result.showLatestValues === true}
        />
      )}
      <SingleYearSeriesTable
        rows={data.data}
        series={single}
        yearKey={data.xAxisKey}
      />
      {series.length > 1 && commonYears === 0 && (
        <p className="mt-2 text-xs text-muted-foreground">
          調査年が一致しないため、同じ年の差や相関は比較できません。
        </p>
      )}
    </>
  );
}

function MixedResultChart({ result }: { result: MixedResult }) {
  const { data } = result;
  const series = [
    ...data.columns.map((item) => ({
      ...item,
      unit: data.leftUnit,
      kind: 'column',
    })),
    ...data.lines.map((item) => ({
      ...item,
      unit: data.rightUnit,
      kind: 'line',
    })),
  ];
  const { history, single, commonYears } = partitionObservedSeries(
    data.data,
    series
  );
  if (history.length === 0 && single.length === 0)
    return <ChartEmptyState message="観測値がありません" height={80} />;
  return (
    <>
      {history.length > 0 && (
        <MixedChartClient
          chartData={{
            xAxisKey: data.xAxisKey,
            data: data.data,
            columns: history.filter((item) => item.kind === 'column'),
            lines: history.filter((item) => item.kind === 'line'),
            leftUnit: data.leftUnit ?? '',
            rightUnit: data.rightUnit ?? '',
          }}
          leftYDomain={metricSeriesDomain(data.data, history.filter(item=>item.kind==='column').map(item=>item.dataKey), result.axisPolicies.left, true)}
          rightYDomain={metricSeriesDomain(data.data, history.filter(item=>item.kind==='line').map(item=>item.dataKey), result.axisPolicies.right)}
          height={300}
        />
      )}
      <SingleYearSeriesTable
        rows={data.data}
        series={single}
        yearKey={data.xAxisKey}
      />
      {series.length > 1 && commonYears === 0 && (
        <p className="mt-2 text-xs text-muted-foreground">
          調査年が一致しないため、同じ年の差や相関は比較できません。
        </p>
      )}
    </>
  );
}

function DonutResultChart({ result }: { result: DonutResult }) {
  const { data } = result;
  if (data.length === 0) {
    return <ChartEmptyState message="構成データがありません" />;
  }

  // 構成比の図と同じ共通の内訳の図で描く (2026-11-01。旧: 中央に 1 位の割合、下に 10px の手書きの凡例)
  return (
    <BreakdownDonut
      items={data.map((d: { name: string; value: number; color: string }) => ({
        key: d.name,
        label: d.name,
        value: d.value,
        color: d.color,
      }))}
      unit={result.contract.unit}
    />
  );
}

function CpiProfileResultChart({ result }: { result: CpiProfileResult }) {
  const { data } = result;
  if (data.length === 0) {
    return <ChartEmptyState message="物価プロファイルデータがありません" />;
  }

  return (
    <>
      <HorizontalDivergingBarChartClient
        data={data.map((d: { label: string; value: number }) => ({
          label: d.label,
          value: d.value,
        }))}
        baseline={100}
        height={Math.max(250, data.length * 30 + 40)}
      />
      <p className="mt-1 text-[10px] text-muted-foreground">全国平均=100</p>
    </>
  );
}

function CpiHeatmapResultChart({ result }: { result: CpiHeatmapResult }) {
  const { data } = result;
  if (data.length === 0) {
    return <ChartEmptyState message="ヒートマップデータがありません" />;
  }

  return (
    <>
      <CategoryHeatmapClient data={data} baseline={100} height={300} />
      <p className="mt-1 text-[10px] text-muted-foreground">
        青=全国平均より高い / オレンジ=低い（全国平均=100）
      </p>
    </>
  );
}

function PyramidResultChart({ result }: { result: PyramidResult }) {
  const { data } = result;
  if (data.pyramidData.length === 0) {
    return <ChartEmptyState message="人口ピラミッドデータがありません" />;
  }

  return (
    <PyramidChartClient chartData={data.pyramidData} year={data.yearName} />
  );
}

function CompositionResultChart({ result }: { result: CompositionResult }) {
  const { data } = result;

  return (
    <CompositionChartClient chartData={data} defaultTab={result.defaultTab} />
  );
}
