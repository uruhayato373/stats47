import { useId, type ReactNode } from 'react';

import { cn } from '@stats47/components';
import { Check, LockKeyhole, Plus } from 'lucide-react';

import { RankBadge, rankToneByPosition } from '@/components/atoms/RankBadge';
import { SourcesSheet } from '@/components/charts/SourcesSheet';
import { StatTile } from '@/components/surface';

import { metricSourceGroups } from '../lib/metric-source-groups';

import { formatMetricValue, metricDisplayUnit, type MetricKpi } from './metric-kpi';


/**
 * テーマの指標 1 件の数値タイル (2026-10-29)。指標が 1 つのカード (SingleMetricCard) と、指標を切り替えるカード
 * (MetricSwitcherPanel) の値の行が同じ描き方になるよう、ここだけで StatTile に写す。
 *
 * - 県のページ: その県の値 + 順位バッジ + 年 + 全国の値
 * - 全国のページ: 全国の値 (e-Stat の全国行) + 年。全国行の無い指標は値を出さない (47 県の平均や 1 位の県で埋めない。2026-10-31)
 * - 右上に出典・指標の定義の Sheet を開く枠なしのアイコン (2026-10-30。旧: 下端の出典・ランキングのリンク行)。
 *   hideSources で外す (切り替えカードはチャートの下の Sheet に 1 か所でまとめる)。
 *   推移の小さなチャートは children で受け、出すかは呼び出し側が決める。StatTile の chart に渡し、タイルの端まで描く
 * - toggle を渡すと、タイル全体がグラフに系列を出し入れするボタンになる (見本の元の shadcn「Line Chart - Interactive」の
 *   数値のボタン。押している間は背景を muted にし、名前の左の色の印が凡例を兼ねる。2026-10-29)
 */
export interface MetricStatTileToggle {
  pressed: boolean;
  chartId: string;
  /** グラフの系列の色 (名前の左の印) */
  color: string;
  /** 押しても切り替わらない理由 (最後の 1 本・3 種類目の単位)。タイルに表示し、読み上げにも使う */
  disabledReason?: string;
  onToggle: () => void;
}

export function MetricStatTile({
  metric,
  label,
  sourcesLabel,
  selectedPrefectureCode,
  children,
  hideSources = false,
  toggle,
  notes,
}: {
  metric: MetricKpi;
  /** 指標の名前 (テーマの短い名前。グループ名を添えるときは呼び出し側で組み立てる) */
  label: ReactNode;
  /** 出典・指標の定義の Sheet に出す指標の名前 (タイルの名前と揃える。無ければ title) */
  sourcesLabel?: string;
  selectedPrefectureCode: string | null;
  children?: ReactNode;
  hideSources?: boolean;
  toggle?: MetricStatTileToggle;
  /** 読むときの注意 (同じ指標の章の図から引き継いだ注記)。出典の Sheet の先頭に出す */
  notes?: readonly string[];
}) {
  const reasonId = useId();
  const shown = metric.value;
  const unit = metricDisplayUnit(metric);
  const ToggleIcon = toggle?.pressed ? Check : toggle?.disabledReason ? LockKeyhole : Plus;
  const meta = [
    metric.yearName,
    !selectedPrefectureCode && shown === null ? '全国の値は未収録' : null,
    // 問いの型「全国平均との差」: 県の値の横に全国の値を置く (全国行が無い指標は出さない。2026-10-31)
    selectedPrefectureCode && metric.value !== null && metric.nationalValue !== undefined
      ? `全国 ${formatMetricValue(metric.nationalValue, metric.precision, metric.displayScale)}${unit}`
      : null,
  ]
    .filter(Boolean)
    .join('・');

  return (
    <StatTile
      className={cn('h-full', toggle && 'relative', toggle?.pressed && 'bg-muted/50!')}
      label={
        toggle ? (
          <span className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className={cn('inline-block h-[3px] w-4 shrink-0 rounded-full', !toggle.pressed && 'opacity-30')}
              style={{ backgroundColor: toggle.color }}
            />
            {label}
          </span>
        ) : (
          label
        )
      }
      value={shown !== null ? formatMetricValue(shown, metric.precision, metric.displayScale) : null}
      unit={unit || undefined}
      badge={
        selectedPrefectureCode && metric.rank !== null ? (
          <span className="inline-flex items-center gap-1">
            <RankBadge rank={metric.rank} tone={rankToneByPosition(metric.rank, metric.total)} />
            {metric.rankOrder && <span className="text-xs text-muted-foreground">{metric.rankOrder}</span>}
          </span>
        ) : undefined
      }
      meta={meta || undefined}
      action={
        hideSources || toggle ? undefined : (
          <SourcesSheet
            groups={metricSourceGroups([metric], { [metric.metricKey]: sourcesLabel ?? metric.title }).map((group) => ({
              ...group,
              notes,
            }))}
            trigger="icon"
          />
        )
      }
      footer={toggle && (
        <span
          id={toggle.disabledReason ? reasonId : undefined}
          className={cn(
            'flex items-center gap-1 text-xs font-medium',
            toggle.disabledReason && !toggle.pressed ? 'text-muted-foreground' : 'text-primary'
          )}
        >
          <ToggleIcon aria-hidden="true" className="size-3.5 shrink-0" />
          {toggle.disabledReason ?? (toggle.pressed ? 'グラフから外す' : 'グラフに追加')}
        </span>
      )}
      chart={children}
    >
      {toggle && (
        // タイルの中の文字は読めるまま、上に全面のボタンを重ねる (button の中に dl を入れない)。
        // ボタンはカードの内側に置く。外側の div で包むとカードが格子 (PanelGrid) の直下から外れ、
        // カード自身の枠が残って線が 2 重になる (2026-11-18 line_grid_issues の outside-grid)
        <button
          type="button"
          aria-pressed={toggle.pressed}
          aria-controls={toggle.chartId}
          aria-describedby={toggle.disabledReason ? reasonId : undefined}
          aria-disabled={toggle.disabledReason ? true : undefined}
          aria-label={`${typeof label === 'string' ? label : metric.title}をグラフに表示`}
          title={toggle.disabledReason}
          onClick={toggle.disabledReason ? undefined : toggle.onToggle}
          className={cn(
            'absolute inset-0 cursor-pointer focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset',
            !toggle.disabledReason && 'hover:bg-muted/30',
            toggle.disabledReason && 'cursor-not-allowed'
          )}
        />
      )}
    </StatTile>
  );
}
