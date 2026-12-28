'use client';

import { useEffect, useId, useState, type KeyboardEvent, type PointerEvent } from 'react';

import { resolveNumericDomain, type NumericDomainPolicy } from '@stats47/types';
import { formatNumber, formatValueWithPrecision } from '@stats47/utils';
import { useD3Tooltip, type TooltipSeriesItem } from '@stats47/visualization';
import { least } from 'd3-array';
import { scaleLinear } from 'd3-scale';
import { area, curveLinear, curveMonotoneX, line } from 'd3-shape';

export interface ChartPoint {
  year: number;
  /** 表示単位に変換済みの値 */
  value: number;
}

/**
 * 軸の出し方。
 * full: 縦軸の目盛りの文字・目盛り線・最初と最後の年。
 * years: 目盛り線と、最初と最後の年だけ (値はツールチップで読む)。
 * none: 線と、下へ向けて透明になる面だけ。余白を持たず、置き場 (StatTile の chart) の左右と下の端まで描く。
 *   点は暦年ではなく等間隔に並べる。年と値はツールチップで読む (2026-11-24 オーナー指示)。
 */
export type TrendChartAxis = 'full' | 'years' | 'none';

/** 基準の線 (referenceSeries) の色。主の線より目立たせない */
const REFERENCE_COLOR = 'hsl(var(--muted-foreground))';
/** 基準の線の種類。1 本目は破線、2 本目は点線 (凡例の dashed-line・dotted-line と同じ) */
const REFERENCE_DASHES = ['4 3', '1.5 3'] as const;

export interface TrendReferenceSeries {
  label: string;
  points: ChartPoint[];
}

/** 実幅を測る前 (SSR・初回描画) に使う幅。測ったあとは実幅に置き換える。 */
const FALLBACK_WIDTH = 400;
/** 既定の高さ (px)。fillHeight のときは最小の高さになる (h-32 と同じ)。 */
const DEFAULT_HEIGHT = 128;
/** y 軸の目盛り文字と、線の始点 (最初の年) の間に空ける幅 (px)。 */
const PLOT_START_GAP = 12;
/** y 軸の目盛りの数の目安。d3 の nice / ticks が切りのよい値 (1・2・5 の倍数) に丸める。 */
const Y_TICK_COUNT = 4;
/** axis="none" の高さ (px)・上の余白・幅を測る前の幅 */
const BARE_HEIGHT = 84;
const BARE_TOP = 8;
const BARE_FALLBACK_WIDTH = 320;
/** axis="none" の面の塗りの上端の濃さ。線が主役で、面は形を見やすくする補助 (縦軸が 0 から始まらないので量に見せない) */
const BARE_FILL_OPACITY = 0.2;
/** axis="none" で最小の値の下にとる余白 (値の幅に対する割合)。線が下端に付かないようにする */
const BARE_BOTTOM_HEADROOM = 0.15;
/** 線の太さと、ホバー中の縦線・点の見た目 */
const PLOT_LOOK = { lineWidth: 2, guideDash: '3 3', guideOpacity: undefined, dotStrokeWidth: 2 } as const;
const BARE_LOOK = { lineWidth: 1.8, guideDash: '3 2', guideOpacity: 0.5, dotStrokeWidth: 1.5 } as const;
const EXTENT_POLICY: NumericDomainPolicy = { mode: 'extent' };

/**
 * 描画先の実寸 (px) を ResizeObserver で測る。viewBox を実寸に合わせ、
 * 目盛りの文字が枠の大きさで拡大・縮小されないようにする。
 */
function useMeasuredSize<T extends Element>(fallbackWidth: number) {
  // callback ref で要素を受け取る。データ不足で一度 null を返したあとに描画されても測り始められる。
  const [element, setElement] = useState<T | null>(null);
  const [size, setSize] = useState({ width: fallbackWidth, height: DEFAULT_HEIGHT });
  useEffect(() => {
    if (!element || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(([entry]) => {
      const width = Math.round(entry.contentRect.width);
      const height = Math.round(entry.contentRect.height);
      if (width > 0) setSize({ width, height: Math.max(DEFAULT_HEIGHT, height) });
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [element]);
  return [setElement, size, element !== null] as const;
}

/**
 * 年ごとの推移の線。数値タイル・パネルの中に置く小さな図はすべてこれで描き、軸の出し方を axis で選ぶ。
 * 年と完全な値はポインターとキーボード (左右・Home・End) のツールチップで読む。
 * (e-Stat の系列を見出し・凡例・両軸つきで描く大きな折れ線は @/components/stat-charts の LineChart)
 */
export function TrendChart({
  points,
  policy = EXTENT_POLICY,
  selectedYear,
  label,
  unit = '',
  formatValue = formatNumber,
  fillHeight = false,
  axis = 'full',
  areaSeries,
  referenceSeries,
  lineColor = 'hsl(var(--chart-1))',
  formatYear = (year) => `${year}年${projectedAfterYear !== undefined && year > projectedAfterYear ? '（推計）' : ''}`,
  tooltipItems,
  projectedAfterYear,
}: {
  points: ChartPoint[];
  /** 縦軸の範囲の決まり (既定は最小〜最大) */
  policy?: NumericDomainPolicy;
  selectedYear?: number;
  /** 系列の名前 (ツールチップと読み上げ) */
  label: string;
  unit?: string;
  formatValue?: (value: number) => string;
  /** 親 (flex の列) の残りの高さいっぱいに描く。カードの下に空白を残さないため */
  fillHeight?: boolean;
  axis?: TrendChartAxis;
  /** domainPolicy がある面は独立した縦軸を使う。欠測は NaN にして線をつながない。 */
  areaSeries?: { label: string; points: ChartPoint[]; color: string; domainPolicy?: NumericDomainPolicy };
  /** 比べる基準の線 (全国の中央値・同じ類型の平均など)。同じ縦軸に描き、ツールチップに並べる。2 本まで (1 本目は破線・2 本目は点線) */
  referenceSeries?: TrendReferenceSeries | readonly TrendReferenceSeries[];
  lineColor?: string;
  formatYear?: (year: number) => string;
  tooltipItems?: (point: ChartPoint) => TooltipSeriesItem[];
  /** この年より後の点は将来の推計。線を破線にし、ツールチップの年に「推計」と添える */
  projectedAfterYear?: number;
}) {
  const isBare = axis === 'none';
  const look = isBare ? BARE_LOOK : PLOT_LOOK;
  const clipId = useId().replaceAll(':', '');
  const fillId = `${clipId}-fill`;
  const [svgRef, measured, isMounted] = useMeasuredSize<SVGSVGElement>(isBare ? BARE_FALLBACK_WIDTH : FALLBACK_WIDTH);
  const [hoveredYear, setHoveredYear] = useState<number | null>(null);
  const { showStackedTooltip, hideTooltip } = useD3Tooltip();
  useEffect(() => { hideTooltip(); }, [points, areaSeries, referenceSeries, hideTooltip]);
  const width = measured.width;
  const data = points
    .filter(
      (point) => Number.isFinite(point.year)
    )
    .sort((a, b) => a.year - b.year);
  const areaValues = new Map(areaSeries?.points.map((point) => [point.year, point.value]));
  const hasIndependentArea = areaSeries?.domainPolicy !== undefined;
  const references = (Array.isArray(referenceSeries) ? referenceSeries : referenceSeries ? [referenceSeries] : [])
    .slice(0, REFERENCE_DASHES.length)
    .map((series: TrendReferenceSeries) => ({
      label: series.label,
      values: new Map(series.points.filter((point) => Number.isFinite(point.value)).map((point) => [point.year, point.value])),
    }));
  const domain = resolveNumericDomain(
    [...data.map((point) => point.value), ...references.flatMap((reference) => [...reference.values.values()]), ...(areaSeries && !hasIndependentArea ? [...areaValues.values(), 0] : [])],
    policy
  );
  if (isBare && !domain) {
    return (
      <div className="flex items-center text-xs text-muted-foreground" style={{ height: BARE_HEIGHT }}>
        データなし
      </div>
    );
  }
  if (!domain || (!isBare && data.length < 2)) return null;
  const areaDomain = areaSeries?.domainPolicy
    ? resolveNumericDomain([...areaValues.values()], areaSeries.domainPolicy) ?? domain
    : domain;
  const height = isBare ? BARE_HEIGHT : fillHeight ? measured.height : DEFAULT_HEIGHT;
  const right = isBare ? 0 : 16;
  const top = isBare ? BARE_TOP : 12;
  const bottom = isBare ? 0 : 28;
  const headroom = isBare && policy.mode === 'extent' ? (domain[1] - domain[0]) * BARE_BOTTOM_HEADROOM : 0;
  // 目盛りは切りのよい値にする。固定範囲 (fixed) は範囲そのものを意味として持つので広げない。
  const y = scaleLinear()
    .domain([domain[0] - headroom, domain[1]])
    .range([height - bottom, top]);
  if (!isBare && policy.mode !== 'fixed') y.nice(Y_TICK_COUNT);
  const areaY = hasIndependentArea
    ? scaleLinear().domain(areaDomain).range([height - bottom, top])
    : y;
  if (hasIndependentArea && areaSeries?.domainPolicy?.mode !== 'fixed') areaY.nice(Y_TICK_COUNT);
  const ticks = isBare ? [] : y.ticks(Y_TICK_COUNT);
  const formatted = ticks.map((value) => formatValue(value));
  const tickStep = ticks.length > 1 ? Math.abs(ticks[1] - ticks[0]) : domain[1] - domain[0];
  const axisPrecision = Math.max(
    0,
    Math.min(8, Math.ceil(-Math.log10(tickStep)))
  );
  const tickLabels =
    new Set(formatted).size === ticks.length
      ? formatted
      : ticks.map((value) => formatValueWithPrecision(value, axisPrecision));
  const left = axis === 'full' ? Math.max(
    60,
    Math.max(...tickLabels.map((label) => label.length)) * 7 + 12
  ) : 0;
  // 描画域 (目盛り線・線・最初の年) の始点を y 軸の目盛り文字から離す。left のままだと最初の点と年の文字が目盛りに接していた。
  const plotLeft = isBare ? 0 : left + PLOT_START_GAP;
  const x = scaleLinear()
    .domain(isBare ? [0, Math.max(data.length - 1, 1)] : [data[0].year, data[data.length - 1].year])
    .range([plotLeft, width - right]);
  const xAt = ({ year }: ChartPoint) => x(isBare ? data.findIndex((point) => point.year === year) : year);
  // axis="none" は点を越えない曲線 (年と年の間に実際より高い山・低い谷を描かない。2026-11-03)
  const curve = isBare ? curveMonotoneX : curveLinear;
  const drawLine = line<ChartPoint>()
    .defined((point) => typeof point.value === "number" && Number.isFinite(point.value))
    .x(xAt)
    .y((point) => y(point.value))
    .curve(curve);
  const isProjected = (point: ChartPoint) => projectedAfterYear !== undefined && point.year > projectedAfterYear;
  const path = drawLine(data.filter((point) => !isProjected(point)));
  // 破線は最後の実績の点から始める (実績と推計の間に切れ目を作らない)
  const projectedPath = data.some(isProjected)
    ? drawLine(data.filter((point, index) => isProjected(point) || (data[index + 1] !== undefined && isProjected(data[index + 1]!))))
    : null;
  const softFillPath = isBare
    ? area<ChartPoint>()
        .defined((point) => Number.isFinite(point.value))
        .x(xAt)
        .y0(height - bottom)
        .y1((point) => y(point.value))
        .curve(curve)(data)
    : null;
  const areaGenerator = area<ChartPoint>()
    .defined((point) => Number.isFinite(areaValues.get(point.year)))
    .x(xAt)
    .y0(areaY(0))
    .y1((point) => areaY(areaValues.get(point.year)!));
  const referencePaths = references.map((reference) =>
    line<ChartPoint>()
      .defined((point) => reference.values.has(point.year))
      .x(xAt)
      .y((point) => y(reference.values.get(point.year)!))
      .curve(curve)(data)
  );
  const areaPath = areaGenerator(data);
  const areaOutlinePath = areaGenerator.lineY1()(data);
  const selected = data.find((point) => point.year === selectedYear && typeof point.value === "number" && Number.isFinite(point.value));
  const outside = [
    ...data.map((point) => ({ ...point, label, color: lineColor, domain, scale: y })),
    ...(areaSeries?.points.map((point) => ({ ...point, label: areaSeries.label, color: areaSeries.color, domain: areaDomain, scale: areaY })) ?? []),
  ].filter((point) => Number.isFinite(point.value) && (point.value < point.domain[0] || point.value > point.domain[1]));
  const pointY = (value: number) =>
    y(Math.max(domain[0], Math.min(domain[1], value)));
  const areaPointY = (value: number) =>
    areaY(Math.max(areaDomain[0], Math.min(areaDomain[1], value)));
  const validData = data.filter((point) => Number.isFinite(point.value));
  const hovered = validData.find((point) => point.year === hoveredYear);
  const active = hovered ?? selected ?? validData[validData.length - 1];
  const itemsFor = (point: ChartPoint): TooltipSeriesItem[] => tooltipItems?.(point) ?? [
    ...(areaSeries && Number.isFinite(areaValues.get(point.year))
      ? [{ name: areaSeries.label, value: areaValues.get(point.year)!, color: areaSeries.color }]
      : []),
    { name: label, value: point.value, color: lineColor },
    ...references.flatMap((reference) =>
      reference.values.has(point.year) ? [{ name: reference.label, value: reference.values.get(point.year)!, color: REFERENCE_COLOR }] : []
    ),
  ];
  const showPoint = (point: ChartPoint, event: MouseEvent) => {
    setHoveredYear(point.year);
    showStackedTooltip(event, formatYear(point.year), itemsFor(point), { unit, formatter: formatValue });
  };
  const handlePointer = (event: PointerEvent<SVGSVGElement>) => {
    if (!validData.length) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    const localX = (event.clientX - bounds.left) * width / (bounds.width || width);
    const nearest = least(validData, (point) => Math.abs(xAt(point) - localX));
    if (nearest) showPoint(nearest, event.nativeEvent);
  };
  const showKeyboardPoint = (point: ChartPoint, target: SVGRectElement) => {
    const bounds = target.ownerSVGElement!.getBoundingClientRect();
    showPoint(point, new MouseEvent('mousemove', {
      clientX: bounds.left + xAt(point) * (bounds.width || width) / width,
      clientY: bounds.top + top,
    }));
  };
  const handleKey = (event: KeyboardEvent<SVGRectElement>) => {
    if (!active || !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    const index = validData.indexOf(active);
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? validData.length - 1
      : Math.max(0, Math.min(validData.length - 1, index + (event.key === 'ArrowRight' ? 1 : -1)));
    showKeyboardPoint(validData[next], event.currentTarget);
  };
  const dismiss = () => { setHoveredYear(null); hideTooltip(); };
  const frame = {
    ref: svgRef,
    viewBox: `0 0 ${width} ${height}`,
    className: isBare ? 'h-21 w-full cursor-crosshair' : fillHeight ? 'min-h-32 w-full flex-1' : 'h-32 w-full',
    // 中に操作できる slider を持つので img にしない (img の子は読み上げられず、axe の nested-interactive になる。UI-FOLLOWUP-02)
    role: 'group',
    'aria-label': `${label}の推移。${formatYear(data[0].year)}から${formatYear(data[data.length - 1].year)}${unit ? `。単位: ${unit}` : ''}${references.length ? `。${references.map((reference, index) => `${index === 0 ? '破線' : '点線'}は${reference.label}`).join('、')}` : ''}${hasIndependentArea ? `。${areaSeries?.label}と${label}は別の縦軸スケール` : ''}${outside.length ? `。表示範囲外: ${outside.length}点` : ''}`,
  };
  // 置き場の端まで描く図は、サーバーの HTML に仮の幅の線を入れず、ブラウザーで幅を測ってから描く
  if (isBare && !isMounted) return <svg {...frame} />;
  return (
    <svg
      {...frame}
      data-chart="trend"
      data-axis={axis}
      data-domain-min={domain[0]}
      data-domain-max={domain[1]}
      data-area-domain-min={areaSeries ? areaDomain[0] : undefined}
      data-area-domain-max={areaSeries ? areaDomain[1] : undefined}
      onPointerMove={handlePointer}
      onPointerDown={handlePointer}
      onPointerLeave={dismiss}
    >
      {!isBare && <title>{`${label}の推移 (${unit})`}</title>}
      <defs>
        {isBare && <linearGradient id={fillId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={lineColor} stopOpacity={BARE_FILL_OPACITY} />
          <stop offset="100%" stopColor={lineColor} stopOpacity={0} />
        </linearGradient>}
        <clipPath id={clipId}>
          <rect
            x={plotLeft}
            y={top - 5}
            width={width - right - plotLeft}
            height={height - bottom - top + 10}
          />
        </clipPath>
      </defs>
      {ticks.map((value, index) => (
        <g key={index}>
          <line
            x1={plotLeft}
            x2={width - right}
            y1={y(value)}
            y2={y(value)}
            className="stroke-border"
            strokeDasharray="3 3"
          />
          {axis === 'full' && <text
            x={left - 8}
            y={y(value) + 4}
            textAnchor="end"
            className="fill-muted-foreground"
            fontSize="12"
          >
            {tickLabels[index]}
          </text>}
        </g>
      ))}
      {areaSeries && <g clipPath={`url(#${clipId})`}>
        <path d={areaPath ?? undefined} fill={areaSeries.color} fillOpacity="0.14" data-series="total" />
        <path d={areaOutlinePath ?? undefined} fill="none" stroke={areaSeries.color}
          strokeWidth="1.5" strokeDasharray="2 3" data-series="total-outline" />
      </g>}
      {referencePaths.map((referencePath, index) => referencePath && (
        <path key={index} d={referencePath} fill="none" stroke={REFERENCE_COLOR} strokeWidth="1.5"
          strokeDasharray={REFERENCE_DASHES[index]} clipPath={`url(#${clipId})`} data-series="reference" />
      ))}
      {softFillPath && data.length > 1 && <path d={softFillPath} fill={`url(#${fillId})`} data-series="line-fill" />}
      <path
        d={path ?? undefined}
        fill="none"
        stroke={lineColor}
        strokeWidth={look.lineWidth}
        clipPath={`url(#${clipId})`}
        data-series="line"
      />
      {projectedPath && <path d={projectedPath} fill="none" stroke={lineColor} strokeWidth={look.lineWidth}
        strokeDasharray="5 4" clipPath={`url(#${clipId})`} data-series="line-projected" />}
      {outside.map((point) => (
        <text
          key={`${point.label}-${point.year}`}
          x={xAt(point)}
          y={point.scale(Math.max(point.domain[0], Math.min(point.domain[1], point.value))) + 4}
          textAnchor="middle"
          fill={point.color}
          fontSize="12"
        >
          <title>{`${formatYear(point.year)} ${point.label}: ${formatValue(point.value)}${unit}（表示範囲外）`}</title>
          {point.value < point.domain[0] ? '▼' : '▲'}
        </text>
      ))}
      {selected && (
        <g data-selected-year={selected.year}>
          <title>{`${selected.year}年: ${formatValue(selected.value)}${unit}`}</title>
          <line
            x1={xAt(selected)}
            x2={xAt(selected)}
            y1={top}
            y2={height - bottom}
            className="stroke-muted-foreground"
            strokeDasharray="3 3"
          />
          <circle
            cx={xAt(selected)}
            cy={pointY(selected.value)}
            r="4.5"
            fill={lineColor}
            className="stroke-background"
            strokeWidth="2"
          />
        </g>
      )}
      {hovered && <g data-hover-year={hovered.year} pointerEvents="none">
        <line x1={xAt(hovered)} x2={xAt(hovered)} y1={top} y2={height - bottom}
          className="stroke-muted-foreground" strokeDasharray={look.guideDash} opacity={look.guideOpacity} />
        <circle cx={xAt(hovered)} cy={pointY(hovered.value)} r="4" fill={lineColor}
          className="stroke-background" strokeWidth={look.dotStrokeWidth} />
        {areaSeries && Number.isFinite(areaValues.get(hovered.year)) && <circle
          cx={xAt(hovered)} cy={areaPointY(areaValues.get(hovered.year)!)} r="4"
          fill={areaSeries.color} className="stroke-background" strokeWidth="2" />}
      </g>}
      {active && <rect
        x={plotLeft} y={top} width={width - right - plotLeft} height={height - bottom - top}
        fill="transparent" role="slider" tabIndex={0}
            className="stroke-transparent focus-visible:stroke-ring" strokeWidth="1.5"
        aria-label="年度ごとの値"
        aria-valuemin={validData[0].year} aria-valuemax={validData[validData.length - 1].year}
        aria-valuenow={active.year}
        aria-valuetext={`${formatYear(active.year)}、${itemsFor(active).map((item) => `${item.name}: ${item.value === null ? '欠測' : formatValue(item.value)}${item.unit ?? unit}`).join('、')}`}
        onFocus={(event) => showKeyboardPoint(active, event.currentTarget)}
        onBlur={dismiss} onKeyDown={handleKey}
      />}
      {/* 最初の年は描画域の始点から右へ書く (中央揃えだと最下段の目盛りの文字の下へはみ出していた) */}
      {!isBare && <text
        x={plotLeft}
        y={height - 4}
        textAnchor="start"
        className="fill-muted-foreground"
        fontSize="12"
      >
        {data[0].year}
      </text>}
      {!isBare && <text
        x={width - right}
        y={height - 4}
        textAnchor="end"
        className="fill-muted-foreground"
        fontSize="12"
      >
        {data[data.length - 1].year}
      </text>}
    </svg>
  );
}
